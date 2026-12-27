import { SAVE_FORMAT, hashOf, splitText, zip } from "./codec.js";
import { KINDS, collectSave } from "./collect.js";
import { addRecent } from "./recent.js";
import { fillSlot, openItem, packItem } from "./vault.js";

const FILE_TYPE = "you-like-gambling-save";
const BATCH_ITEMS = 40;
const BATCH_CHARS = 12e6;
const AT_ONCE = 4;
const RETRY_AFTER = [700, 2500, 6000];
const SETTINGS_KEY = "specialMode_settings_v1";

const problem = (code, extra) => Object.assign(new Error(code), { code, extra });

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const report = (step, progress) => self.postMessage({ type: "progress", step, progress });

const request = async (method, path, body) => {
    const raw = body instanceof Uint8Array;
    for (let attempt = 0; ; attempt += 1) {
        let response = null;
        let data = null;
        try {
            response = await fetch(`/api/cloud/${path}`, {
                method,
                credentials: "same-origin",
                cache: "no-store",
                headers: { "x-cloud-save": "1", ...(body && !raw ? { "Content-Type": "application/json" } : {}) },
                body: body ? (raw ? body : JSON.stringify(body)) : undefined,
                signal: AbortSignal.timeout(90000),
            });
            const isJson = response.headers.get("Content-Type")?.includes("json");
            data = isJson ? await response.json() : new Uint8Array(await response.arrayBuffer());
            if (response.ok) return data;
        } catch {
            response = null;
        }
        const again = !response || response.status === 429 || (response.status >= 500 && !["not-set-up", "database-full"].includes(data?.error));
        if (!again) throw problem(data?.error ?? "server", data);
        if (attempt >= RETRY_AFTER.length) throw problem(response ? "server" : "offline");
        await sleep(RETRY_AFTER[attempt]);
    }
};

const inParallel = async (list, action) => {
    const queue = [...list.entries()];
    let failed = false;
    await Promise.all(
        Array.from({ length: Math.min(AT_ONCE, queue.length) }, async () => {
            while (queue.length && !failed) {
                const [index, entry] = queue.shift();
                try {
                    await action(entry, index);
                } catch (error) {
                    failed = true;
                    throw error;
                }
            }
        }),
    );
};

const upload = async ({ local, page, keys, base, summary, auto, mark }) => {
    const items = [];
    let batch = new Map();
    let batchItems = 0;
    let batchChars = 0;
    let first = true;
    let recent = [];

    const send = async () => {
        if (!batch.size) return;
        const { missing } = await request("POST", "missing", { hashes: [...batch.keys()], first });
        first = false;
        await inParallel(missing, async (hash) => request("PUT", `piece/${hash}`, await zip(batch.get(hash))));
        batch = new Map();
        batchItems = 0;
        batchChars = 0;
    };

    await collectSave({ local, page, keys }, async ({ kind, key, text, value }, i, total) => {
        if (kind === "hall") recent = addRecent(recent, value);
        const pieces = splitText(text);
        const hashes = await Promise.all(pieces.map(hashOf));
        items.push({ kind, key, pieces: hashes });
        hashes.forEach((hash, n) => batch.set(hash, pieces[n]));
        batchItems += 1;
        batchChars += text.length;
        if (batchItems >= BATCH_ITEMS || batchChars >= BATCH_CHARS || batch.size > 900) await send();
        report("upload", ((i + 1) / total) * 0.95);
    });
    await send();
    report("commit", 0.97);
    const saved = await request("POST", "commit", { format: SAVE_FORMAT, base, summary, auto, mark, items });
    report("commit", 1);
    return { ...saved, recent };
};

const download = async ({ revision, slot }) => {
    const manifest = await request("GET", `manifest/${revision}`);
    if (!(manifest.format <= SAVE_FORMAT) || manifest.items.some(({ kind }) => !KINDS.includes(kind))) throw problem("newer");
    const total = manifest.items.length;
    await fillSlot(slot, { at: Date.parse(manifest.at), summary: manifest.summary, reason: "cloud" }, async (put) => {
        let done = 0;
        await inParallel(manifest.items, async ({ kind, key, pieces }, index) => {
            const parts = [];
            for (const hash of pieces) parts.push(await request("GET", `piece/${hash}`));
            const packed = { kind, key, hashes: pieces, parts };
            await openItem(packed);
            await put(index, packed);
            done += 1;
            report("download", done / total);
        });
    });
    return true;
};

const withoutSecret = (local) => {
    try {
        const settings = JSON.parse(local[SETTINGS_KEY]);
        delete settings.secretUnlock;
        return { ...local, [SETTINGS_KEY]: JSON.stringify(settings) };
    } catch {
        return local;
    }
};

const exportFile = async ({ local, page, keys, summary }) => {
    const encoder = new TextEncoder();
    const { readable, writable } = new CompressionStream("gzip");
    const file = new Response(readable).blob();
    file.catch(() => null);
    const writer = writable.getWriter();
    const line = async (value) => {
        await writer.ready;
        await writer.write(encoder.encode(`${JSON.stringify(value)}\n`));
    };
    try {
        await line({ type: FILE_TYPE, format: SAVE_FORMAT, at: Date.now(), summary });
        const count = await collectSave({ local: withoutSecret(local), page, keys }, async ({ kind, key, text }, i, total) => {
            await line({ kind, key, hash: await hashOf(encoder.encode(text)), text });
            report("export", (i + 1) / total);
        });
        await line({ end: true, count });
        await writer.close();
    } catch (error) {
        await writer.abort(error).catch(() => null);
        throw error;
    }
    return file;
};

const readLines = async (file, onLine) => {
    const reader = file.stream().pipeThrough(new DecompressionStream("gzip")).pipeThrough(new TextDecoderStream("utf-8", { fatal: true })).getReader();
    let parts = [];
    for (;;) {
        const { value, done } = await reader.read().catch(() => Promise.reject(problem("damaged")));
        if (done) break;
        const chunks = value.split("\n");
        for (const [i, chunk] of chunks.entries()) {
            parts.push(chunk);
            if (i === chunks.length - 1) break;
            await onLine(parts.join(""));
            parts = [];
        }
    }
    if (parts.join("").trim()) throw problem("damaged");
};

const parseLine = (text) => {
    try {
        return JSON.parse(text);
    } catch {
        throw problem("damaged");
    }
};

const importFile = async ({ file, slot }) => {
    const encoder = new TextEncoder();
    const start = new Uint8Array(await file.slice(0, 2).arrayBuffer());
    if (start[0] !== 0x1f || start[1] !== 0x8b) throw problem("not-a-save");
    let header = null;
    let end = null;
    let index = 0;
    let read = 0;
    await fillSlot(slot, { reason: "file" }, async (put) => {
        await readLines(file, async (text) => {
            const line = parseLine(text);
            if (!header) {
                if (line?.type !== FILE_TYPE) throw problem("not-a-save");
                if (!(line.format <= SAVE_FORMAT)) throw problem("newer");
                header = line;
                return;
            }
            if (end) throw problem("damaged");
            if (line.end) {
                end = line;
                return;
            }
            if (!KINDS.includes(line.kind)) throw problem("newer");
            if (typeof line.text !== "string" || (await hashOf(encoder.encode(line.text))) !== line.hash) throw problem("damaged");
            const packed = await packItem(line);
            await openItem(packed);
            await put(index, packed);
            index += 1;
            read += packed.parts.reduce((sum, part) => sum + part.length, 0);
            report("import", Math.min(0.99, read / file.size));
        }).catch((error) => {
            if (!header) throw problem("not-a-save");
            throw error;
        });
        if (!end || end.count !== index) throw problem("damaged");
        return { at: header.at, summary: header.summary };
    });
    return { at: header.at, summary: header.summary };
};

const JOBS = { upload, download, export: exportFile, import: importFile };

self.onmessage = async ({ data }) => {
    try {
        self.postMessage({ type: "done", result: await JOBS[data.type](data) });
    } catch (error) {
        const full = error?.name === "QuotaExceededError";
        if (!error?.code || typeof error.code !== "string") console.error("Save job failed:", error);
        const code = full ? "storage-full" : typeof error?.code === "string" ? error.code : "storage";
        self.postMessage({ type: "error", code, extra: error?.extra ?? null });
    }
};
