import { randomBytes } from "node:crypto";
import { ApiError } from "./respond.js";

const USERNAME = /^[a-z0-9]+(?:[._-][a-z0-9]+)*$/i;
const EMAIL = /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]{1,64}@[a-z0-9-]+(?:\.[a-z0-9-]+)*\.[a-z0-9-]{2,}$/;
const NO_EMAIL = "no-email.invalid";

let strength = null;

const loadStrength = () => (strength ??= import("../shared/passwordStrength.js"));

export const newPlaceholderEmail = () => `${randomBytes(12).toString("hex")}@${NO_EMAIL}`;

export const realEmail = (email) => (email && !email.endsWith(`@${NO_EMAIL}`) ? email : null);

export const usernameKey = (value) => (typeof value === "string" ? value.trim().toLowerCase().slice(0, 40) : "");

export const cleanEmail = (value) => {
    const email = typeof value === "string" ? value.trim().toLowerCase() : "";
    if (email.length > 254 || !EMAIL.test(email) || !realEmail(email)) throw new ApiError(400, "bad-email");
    return email;
};

export const cleanUsername = (value) => {
    const name = typeof value === "string" ? value.trim() : "";
    if (name.length < 3 || name.length > 20 || !USERNAME.test(name)) throw new ApiError(400, "bad-username");
    return name;
};

export const cleanPassword = async (value, username) => {
    const { MAX_LENGTH, MIN_LENGTH, ratePassword } = await loadStrength();
    const password = typeof value === "string" ? value.normalize("NFKC") : "";
    const length = [...password].length;
    if (length < MIN_LENGTH) throw new ApiError(400, "short-password");
    if (length > MAX_LENGTH) throw new ApiError(400, "long-password");
    if (!ratePassword(password, username).isEnough) throw new ApiError(400, "easy-password");
    return password;
};
