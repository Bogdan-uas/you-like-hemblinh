import { lathe, poly } from "./trophyShapes.js";
import { blade, both } from "./trophySolids.js";

const WHITE = "#ffffff";

const SMALL_CUP = lathe(
    [82, 6],
    [[86, 6], [86, 10], [86, 14]],
    [[86, 24], [76, 26], [75, 36]],
    [[72, 104], [46, 146], [17, 164]],
    [[11, 170], [10, 178], [10, 186]],
    [[10, 190], [22, 190], [22, 198]],
    [[22, 206], [10, 206], [11, 212]],
    [[14, 228], [34, 236], [58, 240]],
    [[62, 241], [64, 244], [64, 248]],
    [[66, 276]],
);
const SMALL_HANDLES = both((curve) => blade(curve, (t) => 4.6 + 2.8 * Math.sin(Math.PI * t)).d, [[54, 46], [34, 26], [4, 34], [8, 70], [12, 104], [48, 128], [94, 148]]);

export const PemSmallMini = () => (
    <g fill={WHITE}>
        {SMALL_HANDLES.map((d) => (
            <path key={d} d={d} />
        ))}
        <path d={SMALL_CUP} />
    </g>
);

const BIG_CUP = lathe(
    [66, 8],
    [[71, 8], [72, 12], [72, 16]],
    [[66, 176]],
    [[67, 222], [50, 242], [16, 251]],
    [[11, 253], [10, 258], [10, 264]],
    [[10, 267], [25, 267], [25, 275]],
    [[25, 283], [10, 283], [11, 287]],
    [[14, 306], [32, 322], [54, 331]],
    [[62, 334], [64, 338], [64, 344]],
    [[64, 388]],
);
const BIG_CUTS = [38, 70, 102, 134, 166].map((y) => blade([[40, y], [84, y + 11], [156, y + 11], [200, y]], () => 4.4, { steps: 12 }).d).join("");

export const PemBigMini = ({ id }) => (
    <>
        <defs>
            <mask id={`${id}-cup`} maskUnits="userSpaceOnUse" x="40" y="0" width="160" height="400">
                <path d={BIG_CUP} fill="#fff" />
                <path d={BIG_CUTS} fill="#000" />
            </mask>
        </defs>
        <path d={BIG_CUP} fill={WHITE} mask={`url(#${id}-cup)`} />
    </>
);

const COLUMN = "M184 222L328 214C333 254 318 286 300 314C286 336 284 350 288 368C296 402 316 430 326 470L346 534H166L186 474C194 450 212 416 222 388C230 366 228 344 212 314C194 282 180 256 184 222Z";
const COLUMN_CUTS = [
    blade([[250, 208], [247, 246], [226, 276], [190, 296]], () => 5, { steps: 14 }).d,
    blade([[342, 246], [308, 288], [272, 312], [258, 352], [244, 392], [234, 440], [212, 544]], () => 5.4, { steps: 14 }).d,
    blade([[304, 384], [290, 424], [284, 480], [278, 544]], () => 5, { steps: 14 }).d,
].join("");
const GLOBE = "M194 207A62 62 0 1 1 318 199Z";
const GLOBE_CUTS = [
    blade([[190, 176], [232, 190], [280, 188], [322, 172]], () => 4.8, { steps: 14 }).d,
    blade([[254, 130], [222, 152], [216, 182], [226, 216]], () => 4.8, { steps: 14 }).d,
    blade([[258, 130], [290, 152], [296, 180], [286, 216]], () => 4.8, { steps: 14 }).d,
].join("");

export const GplMini = ({ id }) => (
    <>
        <defs>
            <mask id={`${id}-gpl`} maskUnits="userSpaceOnUse" x="150" y="120" width="212" height="430">
                <path d={GLOBE + COLUMN} fill="#fff" />
                <path d={GLOBE_CUTS + COLUMN_CUTS} fill="#000" />
            </mask>
        </defs>
        <path d={GLOBE + COLUMN} fill={WHITE} mask={`url(#${id}-gpl)`} />
    </>
);

const PARAGON_CUP = lathe(
    [52, 24],
    [[58, 24], [59, 28], [59, 34]],
    [[59, 46], [53, 50], [53, 58]],
    [[50, 150]],
    [[49, 186], [34, 204], [15, 212]],
    [[10, 215], [10, 219], [10, 224]],
    [[10, 226], [24, 226], [24, 233]],
    [[24, 240], [10, 240], [11, 246]],
    [[14, 270], [28, 284], [52, 291]],
    [[60, 294], [62, 298], [62, 304]],
    [[62, 354]],
);
const PARAGON_GEM = "M120 78L148 106L120 148L92 106Z";
const PARAGON_ARMS = both((curve) => blade(curve, (t) => 11.5 - 5.5 * t, { steps: 24 }).d, [[34, 76], [32, 138], [44, 186], [104, 200]]);
const PARAGON_BLADES = both(poly, [[17, 64], [13, 34], [22, 0], [44, 32], [48, 58]]);

export const ParagonMini = ({ id }) => (
    <>
        <defs>
            <mask id={`${id}-gap`} maskUnits="userSpaceOnUse" x="0" y="0" width="240" height="360">
                <rect width="240" height="360" fill="#fff" />
                <path d="M62 20H178V150C178 170 164 186 146 190H94C76 186 62 170 62 150Z" fill="#000" />
            </mask>
        </defs>
        <g fill={WHITE}>
            {PARAGON_ARMS.map((d) => (
                <path key={d} d={d} mask={`url(#${id}-gap)`} />
            ))}
            {PARAGON_BLADES.map((d) => (
                <path key={d} d={d} />
            ))}
            <path d={PARAGON_CUP + PARAGON_GEM} fillRule="evenodd" />
        </g>
    </>
);
