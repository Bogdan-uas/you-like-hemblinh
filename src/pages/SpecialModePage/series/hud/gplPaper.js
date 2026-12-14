import cutCrowd from "./gpl/cutCrowd.webp";
import cutCrowdGreen from "./gpl/cutCrowdGreen.webp";
import cutGlobe from "./gpl/cutGlobe.webp";
import cutGlobeGreen from "./gpl/cutGlobeGreen.webp";
import cutTrophy from "./gpl/cutTrophy.webp";
import cutType from "./gpl/cutType.webp";
import panelLeft from "./gpl/panelLeft.webp";
import panelLeftMask from "./gpl/panelLeftMask.webp";
import panelRight from "./gpl/panelRight.webp";
import panelRightMask from "./gpl/panelRightMask.webp";
import stripWhite from "./gpl/stripWhite.webp";
import stripBlack from "./gpl/stripBlack.webp";
import boxGreen from "./gpl/boxGreen.webp";
import dark from "./gpl/dark.webp";

export const GPL_INTRO_IMAGES = { cutCrowd, cutCrowdGreen, cutGlobe, cutGlobeGreen, cutTrophy, cutType, panelLeft, panelLeftMask, panelRight, panelRightMask, stripWhite, stripBlack, boxGreen, dark };

const LOAD_LIMIT_MS = 1500;

let images = null;
let loading = null;

export const loadGplIntro = () => {
    if (!loading) {
        images = Object.values(GPL_INTRO_IMAGES).map((src) => {
            const image = new Image();
            image.src = src;
            return image;
        });
        loading = Promise.all(images.map((image) => image.decode().catch(() => null)));
    }
    return Promise.race([loading, new Promise((resolve) => setTimeout(resolve, LOAD_LIMIT_MS))]);
};
