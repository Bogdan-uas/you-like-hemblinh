const MOST = 5;
const MOST_TEXT = 400;

const notes = [];

const textOf = (error) => {
    const message = error?.message ? `${error.name ?? "Error"}: ${error.message}` : String(error ?? "");
    const places = (typeof error?.stack === "string" ? error.stack : "").split("\n").map((line) => line.trim()).filter((line) => /:\d+:\d+\)?$/.test(line)).slice(0, 3);
    return [message, ...places].join(" | ").replaceAll(window.location.origin, "").slice(0, MOST_TEXT);
};

const note = (error) => {
    const text = textOf(error);
    if (!text || text.includes("-extension://") || notes.at(-1) === text) return;
    notes.push(text);
    if (notes.length > MOST) notes.shift();
};

export const noteErrors = () => {
    window.addEventListener("error", (event) => note(event.error ?? event.message));
    window.addEventListener("unhandledrejection", (event) => note(event.reason));
};

export const readErrors = () => [...notes];
