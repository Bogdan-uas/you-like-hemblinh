import { askServer, postAuth, problem, refreshAccount, showRecovery } from "./account.js";
import { deviceName } from "./summary.js";
import { homeLanguage } from "../i18n/language.js";

export const hasPasskeys = () => typeof window.PublicKeyCredential === "function";

const PASSKEY_ERRORS = { NotAllowedError: "cancelled", AbortError: "cancelled", InvalidStateError: "passkey-exists" };

const withDevice = async (action) => {
    const library = await import("@simplewebauthn/browser").catch(() => {
        throw problem("offline");
    });
    try {
        return await action(library);
    } catch (error) {
        throw problem(PASSKEY_ERRORS[error.name] ?? "passkey-failed");
    }
};

export const register = async ({ username, password }) => {
    const recovery = await postAuth("password/register", { username, password });
    showRecovery(recovery);
    await refreshAccount();
};

export const logIn = async ({ username, password }) => {
    await postAuth("password/sign-in", { username, password });
    await refreshAccount();
};

export const logInWithPasskey = async () => {
    const optionsJSON = await askServer("auth/passkey/generate-authenticate-options");
    const response = await withDevice(({ startAuthentication }) => startAuthentication({ optionsJSON }));
    await postAuth("passkey/verify-authentication", { response });
    await refreshAccount();
};

export const resetPath = (token) => `/reset-password#${token}`;

export const getResetLink = async ({ username, code }) => {
    const { token } = await postAuth("password/forgot", { username, code });
    return resetPath(token);
};

export const askMailCode = (email) => postAuth("password/mail", { email, language: homeLanguage });

export const getMailLink = async ({ email, code }) => {
    const { token } = await postAuth("password/mail-code", { email, code });
    return resetPath(token);
};

export const readResetLink = (token) => postAuth("password/link", { token });

export const resetPassword = async ({ token, password }) => {
    const recovery = await postAuth("password/reset", { token, password });
    showRecovery(recovery);
    await refreshAccount();
};

export const readWays = () => postAuth("ways");

export const confirmPassword = (password) => postAuth("password/confirm", { password });

export const isOwnPassword = async (password) => (await postAuth("password/check", { password })).right;

export const addPassword = async ({ username, password }) => showRecovery(await postAuth("password/add", { username, password }));

export const changePassword = ({ current, password }) => postAuth("password/change", { current, password });

export const askEmailCode = (email) => postAuth("password/email", { email, language: homeLanguage });

export const confirmEmail = ({ code }) => postAuth("password/email-confirm", { code });

export const removeEmail = () => postAuth("password/email-remove");

export const newRecoveryCode = async () => showRecovery(await postAuth("password/code"));

export const removeWay = ({ way, id }) => postAuth("ways/remove", { way, ...(id ? { id } : {}) });

export const logOutOthers = () => postAuth("ways/others");

export const addPasskey = async (name) => {
    const options = await askServer("auth/passkey/generate-register-options");
    const optionsJSON = { ...options, user: { ...options.user, name, displayName: name } };
    const response = await withDevice(({ startRegistration }) => startRegistration({ optionsJSON }));
    await postAuth("passkey/verify-registration", { response, name: deviceName() });
};
