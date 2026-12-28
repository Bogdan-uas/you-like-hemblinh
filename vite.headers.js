import fs from "node:fs";

const readHeaders = () => {
    const { headers } = JSON.parse(fs.readFileSync(new URL("./vercel.json", import.meta.url), "utf8"));
    return Object.fromEntries(headers.flatMap((rule) => rule.headers).map(({ key, value }) => [key, value]));
};

const forDevServer = ({ "Content-Security-Policy": policy, ...others }) => ({
    ...others,
    "Content-Security-Policy": policy.replace("script-src 'self'", "script-src 'self' 'unsafe-inline'").replace("connect-src 'self'", "connect-src 'self' ws:"),
});

export const securityHeaders = () => ({
    name: "security-headers",
    config() {
        const headers = readHeaders();
        return { server: { headers: forDevServer(headers) }, preview: { headers } };
    },
});
