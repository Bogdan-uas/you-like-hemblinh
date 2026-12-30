import page from "./page.webp";
import water from "./water.webp";
import end from "./end.webp";
import leaf from "./leaf.webp";
import flower from "./flower.webp";
import dawn from "./dawn.webp";
import dawnLeft from "./dawnLeft.webp";
import dawnRight from "./dawnRight.webp";

let pictures = null;

export const fetchLotusPictures = () => {
    if (pictures) return;
    pictures = [dawn, dawnLeft, dawnRight, page, water, end, leaf, flower].map((src) => {
        const picture = new Image();
        picture.src = src;
        picture.decode().catch(() => {});
        return picture;
    });
};
