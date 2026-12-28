import { ApiError } from "./respond.js";
import { mailFor } from "./mailTexts.js";

const NAME = "You like gambling?";

const connect = async (env) => {
    const { default: nodemailer } = await import("nodemailer");
    return nodemailer.createTransport({
        host: "smtp.gmail.com",
        port: 465,
        secure: true,
        auth: { user: env.MAIL_USER.trim(), pass: env.MAIL_PASSWORD.replace(/\s+/g, "") },
        connectionTimeout: 8000,
        greetingTimeout: 8000,
        socketTimeout: 10000,
        disableFileAccess: true,
        disableUrlAccess: true,
    });
};

export const createMail = ({ env, site, open = connect }) => {
    let transport = null;

    const send = async ({ to, ...parts }) => {
        try {
            transport ??= open(env);
            await (await transport).sendMail({ from: { name: NAME, address: env.MAIL_USER.trim() }, to: { name: "", address: to }, ...mailFor({ ...parts, site }), headers: { "Auto-Submitted": "auto-generated" } });
        } catch (error) {
            transport = null;
            console.error("Couldn't send an email:", error.code ?? "", error.responseCode ?? "", error.command ?? "");
            throw new ApiError(502, "mail-failed");
        }
    };

    return { send };
};
