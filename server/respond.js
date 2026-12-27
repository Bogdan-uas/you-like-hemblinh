export class ApiError extends Error {
    constructor(status, code, extra = {}) {
        super(code);
        this.status = status;
        this.code = code;
        this.extra = extra;
    }
}

export const json = (body, status = 200) =>
    new Response(JSON.stringify(body), {
        status,
        headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
    });

export const picture = (data, cache) =>
    new Response(data, {
        headers: {
            "Content-Type": "image/webp",
            "Cache-Control": cache,
            "X-Content-Type-Options": "nosniff",
            "Content-Security-Policy": "default-src 'none'",
        },
    });

export const failure = (error) => {
    if (error instanceof ApiError) return json({ error: error.code, ...error.extra }, error.status);
    const full = error?.code === 8000 || /space quota|over your .*quota/i.test(error?.message ?? "");
    if (full) return json({ error: "database-full" }, 507);
    console.error("Cloud request failed:", error);
    return json({ error: "server" }, 500);
};
