import { createHash, createHmac, randomBytes, randomInt, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";

const COST = { N: 2 ** 16, r: 8, p: 2 };
const KEY_BYTES = 64;
const MOST_MEMORY = 192 * 1024 * 1024;
const LETTERS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const CODE_LENGTH = 20;

const derive = promisify(scrypt);

const keyOf = (password, salt, { N, r, p }) => derive(password.normalize("NFKC"), salt, KEY_BYTES, { N, r, p, maxmem: MOST_MEMORY });

export const hashPassword = async (password) => {
    const salt = randomBytes(16);
    const key = await keyOf(password, salt, COST);
    return ["scrypt", COST.N, COST.r, COST.p, salt.toString("base64url"), key.toString("base64url")].join("$");
};

export const checkPassword = async (password, stored) => {
    if (typeof password !== "string" || !password || password.length > 1000) return false;
    const [, N, r, p, salt, wanted] = (stored ?? `scrypt$${COST.N}$${COST.r}$${COST.p}$AAAAAAAAAAAAAAAAAAAAAA$`).split("$");
    const key = await keyOf(password, Buffer.from(salt, "base64url"), { N: Number(N), r: Number(r), p: Number(p) });
    const expected = Buffer.from(wanted, "base64url");
    return !!stored && expected.length === key.length && timingSafeEqual(expected, key);
};

export const newToken = () => randomBytes(32).toString("base64url");

export const hashToken = (token) => createHash("sha256").update(`link:${token}`).digest("base64url");

export const newCode = () => {
    const text = [...randomBytes(CODE_LENGTH)].map((byte) => LETTERS[byte % LETTERS.length]).join("");
    return text.match(/.{5}/g).join("-");
};

export const hashCode = (code) => createHash("sha256").update(`code:${code.toUpperCase().replace(/[^A-Z0-9]/g, "")}`).digest("base64url");

export const newMailCode = () => String(randomInt(10 ** 8)).padStart(8, "0");

export const signCode = (secret, id, code) => createHmac("sha256", secret).update(`mail-code:${id}:${code}`).digest("base64url");

export const isSame = (first, second) => {
    const [one, two] = [first, second].map((text) => createHash("sha256").update(text ?? "").digest());
    return !!first && !!second && timingSafeEqual(one, two);
};
