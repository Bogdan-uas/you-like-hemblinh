export const SAVE_FORMAT = 1;
export const MAX_PIECE_BYTES = 4 * 1024 * 1024;

const TAG = "$save";

const isPlain = (value) => {
    const proto = Object.getPrototypeOf(value);
    return proto === Object.prototype || proto === null;
};

const pack = (value) => {
    if (value === null || typeof value === "string" || typeof value === "boolean") return value;
    if (value === undefined) return { [TAG]: "undefined" };
    if (typeof value === "number") {
        if (Number.isFinite(value) && !Object.is(value, -0)) return value;
        return { [TAG]: "number", value: Object.is(value, -0) ? "-0" : String(value) };
    }
    if (typeof value === "bigint") return { [TAG]: "bigint", value: String(value) };
    if (Array.isArray(value)) return Array.from(value, pack);
    if (value instanceof Date) return { [TAG]: "date", value: Number.isNaN(value.getTime()) ? null : value.getTime() };
    if (value instanceof Map) return { [TAG]: "map", value: [...value].map(([key, entry]) => [pack(key), pack(entry)]) };
    if (value instanceof Set) return { [TAG]: "set", value: [...value].map(pack) };
    if (typeof value !== "object" || !isPlain(value)) throw new Error(`Can't save a value of the type ${Object.prototype.toString.call(value)}`);
    const entries = Object.keys(value).map((key) => [key, pack(value[key])]);
    return TAG in value ? { [TAG]: "object", value: entries } : Object.fromEntries(entries);
};

const unpack = (value) => {
    if (value === null || typeof value !== "object") return value;
    if (Array.isArray(value)) return value.map(unpack);
    if (!Object.hasOwn(value, TAG)) return Object.fromEntries(Object.keys(value).map((key) => [key, unpack(value[key])]));
    switch (value[TAG]) {
        case "undefined":
            return undefined;
        case "number":
            return Number(value.value);
        case "bigint":
            return BigInt(value.value);
        case "date":
            return new Date(value.value ?? NaN);
        case "map":
            return new Map(value.value.map(([key, entry]) => [unpack(key), unpack(entry)]));
        case "set":
            return new Set(value.value.map(unpack));
        case "object":
            return Object.fromEntries(value.value.map(([key, entry]) => [key, unpack(entry)]));
        default:
            throw new Error("Unknown value in the save");
    }
};

export const toText = (value) => JSON.stringify(pack(value));

export const fromText = (text) => unpack(JSON.parse(text));

const encoder = new TextEncoder();
const decoder = new TextDecoder("utf-8", { fatal: true, ignoreBOM: true });

const through = async (bytes, stream) => new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(stream)).arrayBuffer());

export const zip = (bytes) => through(bytes, new CompressionStream("gzip"));

export const unzip = (bytes) => through(bytes, new DecompressionStream("gzip"));

export const hashOf = async (bytes) =>
    [...new Uint8Array(await crypto.subtle.digest("SHA-256", bytes))].map((byte) => byte.toString(16).padStart(2, "0")).join("");

export const splitText = (text) => {
    const bytes = encoder.encode(text);
    const pieces = [];
    for (let from = 0; from === 0 || from < bytes.length; from += MAX_PIECE_BYTES) pieces.push(bytes.subarray(from, from + MAX_PIECE_BYTES));
    return pieces;
};

export const joinText = (pieces) => {
    const bytes = new Uint8Array(pieces.reduce((sum, piece) => sum + piece.length, 0));
    let at = 0;
    pieces.forEach((piece) => {
        bytes.set(piece, at);
        at += piece.length;
    });
    return decoder.decode(bytes);
};

export const canPack = () => typeof CompressionStream !== "undefined" && typeof DecompressionStream !== "undefined" && !!globalThis.crypto?.subtle;
