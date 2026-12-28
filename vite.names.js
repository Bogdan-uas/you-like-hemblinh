const HASH_LENGTH = 5;

const hashOf = (text) => {
    let hash = 5381;
    let i = text.length;
    while (i) hash = (hash * 33) ^ text.charCodeAt(--i);
    return (hash >>> 0).toString(36).slice(0, HASH_LENGTH);
};

const lineBreaksOf = (css) => {
    const breaks = [];
    for (let i = 0; i < css.length; i++) {
        const code = css.charCodeAt(i);
        if (code === 10 || code === 13) breaks.push(i);
    }
    return breaks;
};

const lineAt = (breaks, index) => {
    let low = 0;
    let high = breaks.length;
    while (low < high) {
        const middle = (low + high) >> 1;
        if (breaks[middle] < index) low = middle + 1;
        else high = middle;
    }
    return low + 1;
};

const KEPT_FILES = 8;

export const scopedNames = () => {
    const files = new Map();
    const fileOf = (filename, css) => {
        const known = files.get(filename);
        if (known?.css === css) {
            known.css = css;
            return known;
        }
        const file = { css, hash: hashOf(css), breaks: lineBreaksOf(css), names: new Map() };
        files.delete(filename);
        files.set(filename, file);
        if (files.size > KEPT_FILES) files.delete(files.keys().next().value);
        return file;
    };
    return (name, filename, css) => {
        const file = fileOf(filename, css);
        let scoped = file.names.get(name);
        if (!scoped) {
            scoped = `_${name}_${file.hash}_${lineAt(file.breaks, css.indexOf(`.${name}`))}`;
            file.names.set(name, scoped);
        }
        return scoped;
    };
};
