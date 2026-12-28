const LETTERS = /\p{L}{2}/u;

export const hasWords = (text) => LETTERS.test(text);

export const tidy = (text) => text.replace(/\s+/g, " ").trim();

export const planOf = (kinds, textAt) => {
    let from = 0;
    let to = kinds.length;
    const isEdge = (i) => kinds[i] === "e" || (kinds[i] === "s" && !textAt(i).trim());
    while (from < to && isEdge(from)) from += 1;
    while (to > from && isEdge(to - 1)) to -= 1;
    const slots = [];
    let key = "";
    for (let i = from; i < to; i += 1) {
        if (kinds[i] === "s") key += textAt(i);
        else {
            key += kinds[i] === "e" ? `<${slots.length}>` : `{${slots.length}}`;
            slots.push(i);
        }
    }
    const lead = from < to && kinds[from] === "s" ? textAt(from).match(/^\s*/)[0] : "";
    const tail = from < to && kinds[to - 1] === "s" ? textAt(to - 1).match(/\s*$/)[0] : "";
    return { from, to, slots, lead, tail, key: tidy(key) };
};

export const templateKey = (strings) => tidy(strings.reduce((key, part, i) => key + (i ? `{${i - 1}}` : "") + part, ""));
