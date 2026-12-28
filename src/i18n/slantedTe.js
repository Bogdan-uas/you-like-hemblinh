const LETTER = "т";
const FAMILY = "Slanted Te";
const MOST_OVERHANG = 0.22;

const isBroken = () => {
    const pen = document.createElement("canvas").getContext("2d");
    pen.font = "italic 700 100px cursive";
    const { width, actualBoundingBoxRight } = pen.measureText(LETTER);
    return actualBoundingBoxRight - width > MOST_OVERHANG * 100;
};

export const mendSlantedTe = async () => {
    try {
        if (!isBroken()) return;
        const face = new FontFace(FAMILY, 'local("Comic Sans MS Bold"), local("ComicSansMS-Bold")', { weight: "700", unicodeRange: "U+0442" });
        document.fonts.add(await face.load());
        document.documentElement.style.setProperty("--slanted-te", "style");
    } catch {
        return;
    }
};
