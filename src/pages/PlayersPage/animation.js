const PNG = 0x89504e47;
const FAST_MS = 10;
const SLOW_MS = 100;

const textAt = (view, at, length) => String.fromCharCode(...new Uint8Array(view.buffer, at, length));

const add = (found, ms) => {
    found.frames += 1;
    found.ms += ms > FAST_MS ? ms : SLOW_MS;
};

const readGif = (view) => {
    const found = { frames: 0, ms: 0 };
    const tableOf = (flags) => (flags & 0x80 ? 3 * 2 ** ((flags & 7) + 1) : 0);
    const afterBlocks = (from) => {
        let at = from;
        while (view.getUint8(at)) at += view.getUint8(at) + 1;
        return at + 1;
    };
    let at = 13 + tableOf(view.getUint8(10));
    let delay = 0;
    while (at < view.byteLength) {
        const kind = view.getUint8(at);
        if (kind === 0x21) {
            if (view.getUint8(at + 1) === 0xf9) delay = view.getUint16(at + 4, true) * 10;
            at = afterBlocks(at + 2);
        } else if (kind === 0x2c) {
            add(found, delay);
            delay = 0;
            at = afterBlocks(at + 11 + tableOf(view.getUint8(at + 9)));
        } else break;
    }
    return found;
};

const readWebp = (view) => {
    const found = { frames: 0, ms: 0 };
    let at = 12;
    while (at + 8 <= view.byteLength) {
        const size = view.getUint32(at + 4, true);
        if (textAt(view, at, 4) === "ANMF") add(found, view.getUint32(at + 20, true) & 0xffffff);
        at += 8 + size + (size % 2);
    }
    return found;
};

const isMovingPng = (view) => {
    let at = 8;
    while (at + 8 <= view.byteLength) {
        const kind = textAt(view, at + 4, 4);
        if (kind === "acTL") return true;
        if (kind === "IDAT") return false;
        at += 12 + view.getUint32(at);
    }
    return false;
};

const read = (view) => {
    if (textAt(view, 0, 4) === "GIF8") return readGif(view);
    if (textAt(view, 0, 4) === "RIFF" && textAt(view, 8, 4) === "WEBP") return readWebp(view);
    if (view.getUint32(0) === PNG) return { other: isMovingPng(view) };
    return { other: textAt(view, 4, 8) === "ftypavis" };
};

export const readAnimation = async (file) => {
    const view = new DataView(await file.arrayBuffer());
    try {
        const { frames = 0, ms = 0, other = false } = read(view);
        return { moves: frames > 1, frames, ms, other };
    } catch {
        return { moves: false, frames: 0, ms: 0, other: false };
    }
};
