import { askServer } from "./account.js";

const put = (path, body) =>
    askServer(`cloud/${path}`, { method: "PUT", headers: { "Content-Type": "application/json", "x-cloud-save": "1" }, body: JSON.stringify(body), signal: AbortSignal.timeout(25000) });

export const readMyProfile = () => askServer("cloud/profile");

export const changeMyProfile = (patch) => put("profile", patch);

const send = (path, method, body, headers = {}, patience = 30000) =>
    askServer(`cloud/${path}`, { method, headers: { ...headers, "x-cloud-save": "1" }, body, signal: AbortSignal.timeout(patience) });

const MOVING_PATIENCE = 90000;
const UPLOADS = { picture: "photo", banner: "cover" };

const shareText = (share) => Math.min(1, Math.max(0, share)).toFixed(5);

export const sendPhoto = (kind, { body, box }) =>
    box
        ? send(`${UPLOADS[kind]}?${new URLSearchParams({ box: box.map(shareText).join(",") })}`, "PUT", body, { "Content-Type": body.type || "application/octet-stream" }, MOVING_PATIENCE)
        : send(UPLOADS[kind], "PUT", body, { "Content-Type": body.type });

export const dropPhoto = (kind) => send(UPLOADS[kind], "DELETE");

export const reportPlayer = (report) => send("report", "POST", JSON.stringify(report), { "Content-Type": "application/json" });

export const readPlayers = ({ sort, page, search }) => askServer(`players?${new URLSearchParams({ sort, page, search })}`);

export const readPlayer = (slug) => askServer(`players/${encodeURIComponent(slug)}`);

export const sendFacts = async (save, recent) => {
    try {
        const { factsOfSave } = await import("./facts.js");
        await put("facts", factsOfSave(save, recent));
    } catch (error) {
        if (!error.code) console.error("The profile couldn't be updated:", error);
    }
};
