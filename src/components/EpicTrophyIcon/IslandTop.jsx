import { band, lathe } from "./trophyShapes.js";
import { Edge, Glint, Metal, Stud } from "./TrophyParts.jsx";

const RIM = lathe([0.6, 0], [[25, 25], [44, 72], [44, 122]], [[44, 166], [34, 200], [24, 222]]);
const BOARD = lathe([0.6, 13], [[20, 36], [36, 76], [36, 122]], [[36, 163], [27, 197], [19, 222]]);
const BOARD_LEFT = "M119.4 13C100 36 84 76 84 122C84 163 93 197 101 222H120V13Z";
const BOARD_EDGE = "M119 22C103 45 91 80 90 120C90 160 97 193 104 216C94 192 86 160 86 122C86 80 101 42 119 22Z";
const HORIZON = "M84 148C90 143 96 143 102 148C108 153 114 153 120 148C126 143 132 143 138 148C144 153 150 153 156 148V224H84Z";
const SWELL_1 = "M84 164C90 159 96 159 102 164C108 169 114 169 120 164C126 159 132 159 138 164C144 169 150 169 156 164";
const SWELL_2 = "M84 181C90 176 96 176 102 181C108 186 114 186 120 181C126 176 132 176 138 181C144 186 150 186 156 181";
const SWELL_3 = "M90 198C95 193 99 193 103 198C109 203 114 203 120 198C126 193 131 193 137 198C141 203 145 203 150 198";
const HORIZON_LINE = "M84 148C90 143 96 143 102 148C108 153 114 153 120 148C126 143 132 143 138 148C144 153 150 153 156 148";

const DUNE = "M92 160C96 143 107 133 120 133C133 133 144 143 148 160Z";
const DUNE_LIT = "M96 156C100 143 109 136 119 135C110 139 104 146 102 156Z";
const TRUNK = "M114 137C117 122 116 106 121 90L127 92C123 107 124 122 124 137Z";
const FRONDS = [
    "M124 92C115 79 101 76 89 84C102 84 113 87 124 92Z",
    "M124 92C111 86 97 92 92 105C104 97 113 94 124 92Z",
    "M124 92C122 76 113 64 99 61C109 70 117 81 124 92Z",
    "M124 92C124 76 132 65 145 61C137 71 130 81 124 92Z",
    "M124 92C133 79 146 77 155 86C143 85 134 87 124 92Z",
    "M124 92C136 86 147 92 151 105C141 97 134 94 124 92Z",
];

const BIG = "M102 240C64 230 50 198 56 160C61 130 70 106 60 80C54 63 36 56 20 67C8 76 4 92 8 110C14 95 25 91 33 98C45 109 38 130 30 152C20 184 34 222 78 240Z";
const BIG_LIT = "M102 240C64 230 50 198 56 160C61 130 70 106 60 80C62 108 52 130 46 156C38 190 50 222 90 240Z";
const BIG_FLOW = "M45 92C58 112 46 138 40 160C34 190 46 216 76 232";
const BIG_FOAM = "M62 86C56 62 36 55 20 67C8 76 4 92 8 110C12 101 16 97 21 95C20 102 22 108 26 113C28 106 31 102 34 100C35 107 38 112 42 115C45 103 41 91 33 85C39 76 51 76 62 86Z";
const BIG_CURL = "M14 92C18 78 29 70 42 71M24 91C27 85 32 82 37 83";
const SMALL = "M98 246C62 244 42 226 37 200C34 183 36 170 26 161C16 153 3 158 -2 170C-5 178 -5 187 -2 195C3 186 10 185 15 190C22 198 16 208 20 218C28 238 60 252 98 252Z";
const SMALL_INLAY = "M86 245C62 241 42 228 32 208C28 199 30 188 24 180C32 186 32 198 36 207C44 225 62 238 86 245Z";
const SMALL_FOAM = "M35 176C32 161 13 152 -2 170C-5 178 -5 187 -2 195C0 190 4 187 8 186C7 191 9 195 12 198C14 193 16 190 19 188C20 192 22 195 26 196C27 188 25 181 19 177C24 171 30 171 35 176Z";
const SMALL_CURL = "M3 181C6 172 14 167 22 168";

const STEM = lathe([17, 238], [[17, 244], [12, 247], [12, 250]]);
const FOOT = lathe([12, 275], [[14, 286], [30, 291], [51, 297]], [[51, 302]]);

const Waves = ({ p, dark = false }) => (
    <>
        <path d={BIG} fill={p.sea} stroke="#3d2a08" strokeWidth="6.4" strokeLinejoin="round" />
        <path d={BIG} fill={p.sea} stroke={p.leaf} strokeWidth="4.4" strokeLinejoin="round" />
        <path d={BIG_LIT} fill={dark ? "#02303f" : "#fff"} fillOpacity={dark ? 0.42 : 0.36} />
        <Edge d={BIG_FLOW} color="#e8fffb" width={2} opacity={dark ? 0.5 : 0.85} />
        <path d={BIG_FOAM} fill={p.foam} stroke="#1f6f7e" strokeWidth="1.2" strokeLinejoin="round" />
        <Edge d={BIG_CURL} color="#3aa7b4" width={1.5} opacity={0.75} />

        <Metal d={SMALL} fill={p.leaf} width={1.4} />
        {dark ? <path d={SMALL} fill="#000" fillOpacity="0.16" /> : null}
        <path d={SMALL_INLAY} fill={p.sea} stroke="#06404f" strokeWidth="1" strokeLinejoin="round" />
        <path d={SMALL_FOAM} fill={p.foam} stroke="#1f6f7e" strokeWidth="1.1" strokeLinejoin="round" />
        <Edge d={SMALL_CURL} color="#3aa7b4" width={1.3} opacity={0.75} />
    </>
);

export const IslandTop = ({ p }) => (
    <>
        <defs>
            <clipPath id={p.clip}>
                <path d={BOARD} />
            </clipPath>
        </defs>

        <Metal d={band(324, 66, 8, 2)} fill={p.gold} />
        <Metal d={band(309, 60, 16, 3)} fill={p.stone} line="#02161f" />
        <Edge d="M62 313H146" color="#b5f5ff" opacity={0.45} width={2} />
        <Metal d={band(301, 55, 9, 3)} fill={p.gold} />
        <Metal d={FOOT} fill={p.gold} />
        <Edge d="M110 279C108 289 98 294 84 299M120 278V299M130 279C132 289 142 294 156 299" color="#4a3208" opacity={0.55} width={1.4} />
        <Metal d={band(271, 18, 8, 4)} fill={p.gold} />
        <circle cx="120" cy="261" r="14" fill={p.pearl} stroke="#7c6a8c" strokeWidth="1.1" />
        <Glint d="M109.5 258C110.5 251.5 116 249 120.5 249.6C115 252 112.6 255 112.4 259Z" opacity={0.95} />

        <Waves p={p} />
        <g transform="translate(240 0) scale(-1 1)">
            <Waves p={p} dark />
        </g>

        <Metal d={RIM} fill={p.gold} width={1.4} />
        <path d={BOARD} fill={p.sunset} stroke="#5b1f12" strokeWidth="1.3" strokeLinejoin="round" />
        <g clipPath={`url(#${p.clip})`}>
            <path d={BOARD_LEFT} fill="#fff" fillOpacity="0.12" />
            <circle cx="120" cy="104" r="32" fill={p.disc} />
            <path d={DUNE} fill={p.leaf} stroke="#4a3208" strokeWidth="1.1" strokeLinejoin="round" />
            <Glint d={DUNE_LIT} opacity={0.45} />
            <path d={TRUNK} fill={p.leaf} stroke="#4a3208" strokeWidth="1.1" strokeLinejoin="round" />
            {FRONDS.map((d) => (
                <path key={d} d={d} fill={p.leaf} stroke="#4a3208" strokeWidth="1.1" strokeLinejoin="round" />
            ))}
            <Stud x={123} y={95} r={3.4} fill={p.leaf} />
            <path d={HORIZON} fill={p.sea} />
            <path d="M120 148C126 143 132 143 138 148C144 153 150 153 156 148V226H120Z" fill="#02303f" fillOpacity="0.22" />
            <Edge d={SWELL_1} color="#e8fffb" width={1.8} opacity={0.8} />
            <Edge d={SWELL_2} color="#e8fffb" width={1.6} opacity={0.6} />
            <Edge d={SWELL_3} color="#e8fffb" width={1.4} opacity={0.45} />
            <path d={HORIZON_LINE} fill="none" stroke="#3d2a08" strokeWidth="4.4" />
            <path d={HORIZON_LINE} fill="none" stroke="#ffdc7a" strokeWidth="2.8" />
        </g>
        <Glint d={BOARD_EDGE} opacity={0.6} />
        <Edge d="M113 9C96 32 81 76 80 118" width={2.4} opacity={0.9} />

        <Metal d={STEM} fill={p.gold} />
        <Metal d={band(244, 20, 8, 4)} fill={p.gold} />
        <Metal d="M86 216H154L149 232C140 240 100 240 91 232Z" fill={p.gold} width={1.2} />
        <path d="M120 219L128 226.5L120 234L112 226.5Z" fill={p.sunset} stroke="#5b1f12" strokeWidth="1" strokeLinejoin="round" />
        <path d="M120 219V234L112 226.5Z" fill="#fff" fillOpacity="0.4" />
        <Metal d={band(211, 35, 8, 4)} fill={p.gold} />
        <Edge d="M89 213.6H144" width={1.6} />
    </>
);
