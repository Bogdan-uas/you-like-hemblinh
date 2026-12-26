import IconImage from "./IconImage.jsx";
import { prepareIcons } from "./trophyImages.js";
import { MEDAL_ART, MEDAL_LOOKS, MEDAL_METALS } from "./medalLooks.js";
import { ForgeDefs, Loop, Strap } from "./medalForge.jsx";

const drawMedal = (variant, place) => {
    const { ribbon, inlay, weave } = MEDAL_LOOKS[variant];
    const metal = MEDAL_METALS[place] ?? MEDAL_METALS[2];
    const Art = MEDAL_ART[variant];

    return (
        <svg viewBox="0 0 64 96">
            <defs>
                <ForgeDefs metal={metal} ribbon={ribbon} inlay={inlay} />
            </defs>
            <Strap ribbon={ribbon} weave={weave} metal={metal} />
            <g transform="translate(3.7 34.9) scale(0.566)">
                <Art place={place} />
            </g>
            <Loop metal={metal} />
        </svg>
    );
};

const iconOf = (variant, place) => [`medal|${variant}|${place}`, () => drawMedal(variant, place)];

const MEDAL_SHADOW = "drop-shadow(0 1px 1.5px rgba(0, 0, 0, 0.4))";

const TrophyMedal = ({ variant, place = 2, size = "1em", title, style }) => (
    <IconImage
        icon={iconOf(variant, place)}
        ratio={64 / 96}
        size={size}
        title={title}
        style={{ filter: MEDAL_SHADOW, ...style }}
    />
);

prepareIcons([iconOf("place", 4), ...[3, 2, 1].flatMap((place) => Object.keys(MEDAL_LOOKS).map((variant) => iconOf(variant, place)))], MEDAL_SHADOW, 20);

export default TrophyMedal;
