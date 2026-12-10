import { poly } from "./trophyShapes.js";
import { blade, both, spike } from "./trophySolids.js";

const INK = "#171b26";
const GOLD = "#f0bf45";
const ink = { stroke: INK, strokeWidth: 7, strokeLinejoin: "round" };
const thin = { stroke: INK, strokeWidth: 4, strokeLinejoin: "round" };

const Triangle = ({ light, dark, base, trim, children }) => (
    <>
        <path d="M120 -4L222 262H18Z" fill={light} {...ink} />
        <path d="M120 2L218 260H120Z" fill={dark} />
        <path d="M91 72H149M62 142H178" stroke={INK} strokeWidth="6" />
        {children}
        <path d="M12 260H228L212 276H182L170 290L188 334H52L70 290L58 276H28Z" fill={base} {...ink} />
        <path d="M16 263H224L214 273H26Z" fill={trim} />
        <path d="M58 322H182L185 331H55Z" fill={trim} />
    </>
);

const Heart = ({ fill, shine }) => (
    <>
        <path d={poly([[120, 78], [162, 140], [120, 200], [78, 140]])} fill={INK} />
        <path d={poly([[120, 90], [152, 136], [120, 188], [88, 136]])} fill={fill} />
        <path d={poly([[120, 90], [88, 136], [110, 130]])} fill={shine} />
    </>
);

const SEASON_FINS = [
    ...both((points) => spike(points[0], points[1], 19, { shoulder: 0.42, foot: 0.8 }).d, [[92, 226], [18, 40]]),
    ...both((points) => spike(points[0], points[1], 19, { shoulder: 0.42, foot: 0.8 }).d, [[72, 252], [-4, 130]]),
];

export const SeasonMini = () => (
    <>
        {SEASON_FINS.map((d) => (
            <path key={d} d={d} fill="#2fc9c4" {...ink} />
        ))}
        <Triangle light="#f2f5f9" dark="#a7b0bf" base="#2b3446" trim="#dfe5ee">
            <path d="M62 250L92 172M88 250L106 204M152 250L134 204M178 250L148 172" stroke="#6f7b8f" strokeWidth="6" strokeLinecap="round" />
            <Heart fill="#1fc2bf" shine="#c4fffa" />
        </Triangle>
    </>
);

const BRANCH = [[104, 270], [34, 262], [-4, 196], [10, 120], [14, 96], [22, 76], [38, 54]];
const LEAVES = both((curve) => blade(curve, (t) => 11 * Math.sin(Math.PI * t), { steps: 8 }).d, [[24, 224], [4, 214], [-6, 196], [-8, 176]]).concat(
    both((curve) => blade(curve, (t) => 11 * Math.sin(Math.PI * t), { steps: 8 }).d, [[10, 172], [-6, 158], [-10, 140], [-4, 120]]),
    both((curve) => blade(curve, (t) => 11 * Math.sin(Math.PI * t), { steps: 8 }).d, [[10, 124], [2, 106], [4, 90], [14, 74]]),
    both((curve) => blade(curve, (t) => 10 * Math.sin(Math.PI * t), { steps: 8 }).d, [[16, 86], [20, 66], [32, 52], [52, 40]]),
    both((curve) => blade(curve, (t) => 10 * Math.sin(Math.PI * t), { steps: 8 }).d, [[12, 140], [30, 132], [40, 118], [44, 100]]),
    both((curve) => blade(curve, (t) => 10 * Math.sin(Math.PI * t), { steps: 8 }).d, [[14, 196], [34, 188], [44, 174], [46, 156]]),
);

export const WorldMini = () => (
    <>
        {both((curve) => blade(curve, () => 5).d, BRANCH).map((d) => (
            <path key={d} d={d} fill={GOLD} {...ink} />
        ))}
        {LEAVES.map((d) => (
            <path key={d} d={d} fill="#ffd863" {...thin} />
        ))}
        <Triangle light="#ffe07a" dark="#cf942a" base="#262a42" trim={GOLD}>
            <circle cx="120" cy="140" r="40" fill={INK} />
            <circle cx="120" cy="140" r="33" fill="#2f95e6" />
            <path d="M96 128C102 114 114 110 120 116C122 124 112 130 108 138C100 138 96 134 96 128ZM124 138C134 132 146 136 146 144C142 156 134 162 130 168C122 158 118 146 124 138Z" fill="#ffe07a" />
        </Triangle>
    </>
);

const SCYTHES = [
    ...both((curve) => blade(curve, (t) => 18 * Math.sin(Math.PI * t ** 0.7) + 0.6).d, [[84, 252], [28, 214], [12, 130], [50, 34]]),
    ...both((curve) => blade(curve, (t) => 15 * Math.sin(Math.PI * t ** 0.7) + 0.6).d, [[66, 262], [12, 240], [-8, 186], [6, 112]]),
];

export const BountyMini = () => (
    <>
        {SCYTHES.map((d, i) => (
            <path key={d} d={d} fill={i % 2 ? "#b06af0" : "#7f8cff"} {...ink} />
        ))}
        <Triangle light="#8f6bff" dark="#5a31c2" base="#251c5c" trim="#cfd2f2">
            <Heart fill="#1fc878" shine="#c8ffe2" />
        </Triangle>
    </>
);
