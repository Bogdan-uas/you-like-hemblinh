import { useContext, useId } from "react";
import IconImage from "../EpicTrophyIcon/IconImage.jsx";
import { IconInk, isSmallIcon } from "../EpicTrophyIcon/trophyImages.js";
import { PEM_MONOGRAM } from "../EpicTrophyIcon/pemMonogram.js";
import { EPIC_HOSTS } from "../EpicTrophyIcon/hostLooks.js";
import { Paints } from "../EpicTrophyIcon/TrophySolids.jsx";

const BOUNDS = { x: 18, y: 2, w: 204, h: 358 };

const round1 = (value) => Math.round(value * 10) / 10;
const pathOf = (points) => `M${points.map(([x, y]) => `${round1(x)} ${round1(y)}`).join(" L")} Z`;
const widthFor = (size, ratio) => (typeof size === "number" ? size * ratio : `calc(${size} * ${ratio.toFixed(4)})`);

const starPoints = (cx, cy, outer, inner, count = 5) =>
    Array.from({ length: count * 2 }, (_, i) => {
        const angle = -Math.PI / 2 + (i * Math.PI) / count;
        const r = i % 2 ? inner : outer;
        return [cx + r * Math.cos(angle), cy + r * Math.sin(angle)];
    });

const LIGHT_2D = [-0.68, -0.73];

const PARAGON = (() => {
    const tier = (y, half) => `M${120 - half} ${y} H${120 + half} C${124.5 + half} ${y} ${125.5 + half} ${y + 12.5} ${121 + half} ${y + 12.5} H${119 - half} C${114.5 - half} ${y + 12.5} ${115.5 - half} ${y} ${120 - half} ${y} Z`;
    const step = (y, h, top, bottom) => `M${120 - top} ${y} H${120 + top} L${120 + bottom} ${y + h} H${120 - bottom} Z`;
    const flip = (points) => points.map(([x, y]) => [240 - x, y]);
    const cut = (points, table) => {
        const cx = points.reduce((sum, [x]) => sum + x, 0) / points.length;
        const cy = points.reduce((sum, [, y]) => sum + y, 0) / points.length;
        const inner = points.map(([x, y]) => [cx + (x - cx) * table, cy + (y - cy) * table]);
        return {
            d: pathOf(points),
            table: pathOf(inner),
            facets: points.map((point, i) => {
                const k = (i + 1) % points.length;
                const mx = (point[0] + points[k][0]) / 2 - cx;
                const my = (point[1] + points[k][1]) / 2 - cy;
                const lit = (mx * LIGHT_2D[0] + my * LIGHT_2D[1]) / (Math.hypot(mx, my) || 1);
                return [pathOf([point, points[k], inner[k], inner[i]]), lit > 0 ? "#d3ecff" : "#0a2a94", round1((0.14 + Math.abs(lit) * 0.46) * 100) / 100];
            }),
        };
    };
    const outer = [[70.6, 80], [82, 80], [79.8, 113], [90.5, 134], [72.8, 134]];
    const inner = [[86.8, 80], [100, 80], [98, 107.5], [112.6, 134], [95.6, 134], [84.6, 112]];
    const heart = [[104.8, 80], [135.2, 80], [137.6, 106.5], [120, 135], [102.4, 106.5]];
    const panes = [
        { ...cut(outer, 0.45), tint: "#2560ee" },
        { ...cut(inner, 0.55), tint: "#45a0ff" },
        { ...cut(heart, 0.56), tint: "#7cc9ff" },
        { ...cut(flip(inner), 0.55), tint: "#3d8dfb" },
        { ...cut(flip(outer), 0.45), tint: "#5a55ea" },
    ];
    return {
        rim: "M65 25 H175 C180 25 180 41 175 41 H65 C60 41 60 25 65 25 Z",
        core: "M68 38 H172 L170 154 H70 Z",
        tiers: [tier(44, 52.5), tier(59.5, 51.5)],
        drum: "M67 75 H173 C172 98 170.5 118 170 139 H70 C69.5 118 68 98 67 75 Z",
        panes,
        glass: panes.map((pane) => pane.d).join(" "),
        belt: "M68 138 H172 C178 138 178 155 172 155 H68 C62 155 62 138 68 138 Z",
        studs: [73, 88.5, 104, 120, 136, 151.5, 167],
        bowl: "M66 153 H174 C176 184 155 208 131 214 H109 C85 208 64 184 66 153 Z",
        bowlGlint: "M73 157 C75 182 90 201 108 209 C95 198 84 180 82 157 Z",
        bowlShade: "M166 157 C165 182 150 203 132 212 C154 205 173 183 173 157 Z",
        monogram: "translate(120 178) scale(0.39) translate(-256 -135)",
        neck: "M111 211 H129 L132 222 H108 Z",
        knop: "M101 221 H139 L146 229 L139 237 H101 L94 229 Z",
        gem: "M120 222.5 L128 229 L120 235.5 L112 229 Z",
        steps: [step(237, 11, 13, 17), step(248, 12, 20, 25), step(260, 12, 28, 33), step(272, 14, 35, 38)],
        arm: "M100 208 C60 208 31 180 28 138 L23 72 L47 72 L48 134 C50 160 64 184 92 190 Z",
        armLight: "M23 72 L29 72 L34 138 C37 174 60 200 90 206.5 C56 202 31 178 28 138 Z",
        armDark: "M41 72 L47 72 L48 134 C50 160 64 184 92 190 L92 194 C60 190 43 164 42 136 Z",
        inlay: "M31 82 L38.5 81 L41.5 127 L38.5 135 L34.5 127.5 Z",
        inlayLight: "M31 82 L34.8 81.5 L38.5 135 L34.5 127.5 Z",
        brace: "M46 112 L70 92 L70 103 L47 128 Z",
        collar: "M19 64 L49 58 L54 65 L50 73 L22 76 L18 70 Z",
        collarLight: "M19 64 L49 58 L54 65 L18 70 Z",
        blade: "M21 66 L18.5 38 L21 3 L41 34 L48 60 Z",
        bladeFacets: [
            ["M21 3 L18.5 38 L28 40 Z", "#e2f3ff", 0.85],
            ["M18.5 38 L21 66 L34 63.4 L28 40 Z", "#8fd0ff", 0.75],
            ["M21 3 L28 40 L41 34 Z", "#4c9dff", 0.55],
            ["M41 34 L48 60 L34 63.4 L28 40 Z", "#0b2f9e", 0.6],
        ],
        chip: "M44 61 L43.5 42 L56 24 L56.5 44 L51 59.6 Z",
        chipFacets: [
            ["M56 24 L43.5 42 L50 45 Z", "#c6e7ff", 0.8],
            ["M43.5 42 L44 61 L49 60 L50 45 Z", "#5fb0ff", 0.65],
            ["M56 24 L50 45 L49 60 L51 59.6 L56.5 44 Z", "#0d2f9c", 0.55],
        ],
    };
})();

const COMMON = {
    collar: "M82 286 H158 L170 298 H70 Z",
    block: "M54 298 H186 V338 L178 346 H62 L54 338 Z",
    foot: "M46 346 H194 L200 356 H40 Z",
    gems: ["M64 313 L71 322 L64 331 L57 322 Z", "M176 313 L183 322 L176 331 L169 322 Z"],
};

const STOPS = {
    gold: [["0", "#ffe98c"], ["0.42", "#f4bd1c"], ["1", "#9c6a00"]],
    silver: [["0", "#ffffff"], ["0.45", "#cdd2da"], ["1", "#747b87"]],
    plinth: [["0", "#4a4c60"], ["0.45", "#2e2f42"], ["1", "#13141c"]],
    plaque: [["0", "#fff1a8"], ["0.55", "#e0b232"], ["1", "#a87b1c"]],
};

const HOST_LOOKS = {
    pem: {
        name: "PEM",
        gem: [["0", "#b9dcff"], ["0.5", "#2f7bff"], ["1", "#0b2a86"]],
        main: [["0", "#7fc0ff"], ["0.5", "#1f5fe0"], ["1", "#0a2478"]],
        silver: [["0", "#e3e8f1"], ["0.45", "#a3adbe"], ["1", "#667084"]],
        chrome: [["0", "#7c879b"], ["0.1", "#c4ccd9"], ["0.24", "#ffffff"], ["0.36", "#dfe5ee"], ["0.5", "#a9b3c4"], ["0.62", "#cdd5e1"], ["0.74", "#f1f5fb"], ["0.86", "#8a95a9"], ["1", "#566073"]],
        plinth: [["0", "#a8703a"], ["0.45", "#6f4421"], ["1", "#38210d"]],
    },
    pgx: {
        name: "PGX",
        gem: [["0", "#ffc2b8"], ["0.5", "#f0283c"], ["1", "#7a0618"]],
        main: [["0", "#5e82ad"], ["0.48", "#1c3553"], ["1", "#0a1522"]],
    },
    premier: {
        name: "PREMIER",
        gem: [["0", "#d6fffb"], ["0.5", "#00e5ff"], ["1", "#0a6fd6"]],
        main: [["0", "#6d63d8"], ["0.45", "#2a2470"], ["1", "#0b0a22"]],
    },
    elite: {
        name: "ELITE",
        gem: [["0", "#ff9aa4"], ["0.5", "#e0182f"], ["1", "#6e0614"]],
        main: [["0", "#8b94a3"], ["0.42", "#39404c"], ["1", "#11141a"]],
    },
    stormdraft: {
        name: "STORMDRAFT",
        gem: [["0", "#f2fbff"], ["0.45", "#6cc4ff"], ["1", "#1650d6"]],
        main: [["0", "#a4b6ca"], ["0.45", "#3c495c"], ["1", "#121822"]],
    },
    lotus: {
        name: "LOTUS",
        gem: [["0", "#ffd3e6"], ["0.48", "#ff4f9a"], ["1", "#8f0b4a"]],
        main: [["0", "#f4f8ff"], ["0.38", "#a9b8d2"], ["0.7", "#55657f"], ["1", "#1a2232"]],
    },
    faceoff: {
        name: "FACEOFF",
        gem: [["0", "#ffc0a8"], ["0.48", "#ff4a1f"], ["1", "#9c1500"]],
        main: [["0", "#666a76"], ["0.42", "#25272f"], ["1", "#0a0b0f"]],
    },
};
const Stops = ({ stops }) => stops.map(([offset, color]) => <stop key={offset} offset={offset} stopColor={color} />);

const Metal = ({ d, fill, shade, evenOdd = false }) => (
    <>
        <path d={d} fill={fill} fillRule={evenOdd ? "evenodd" : undefined} />
        <path d={d} fill={shade} fillRule={evenOdd ? "evenodd" : undefined} />
    </>
);

const Facets = ({ facets }) => facets.map(([d, tint, opacity]) => <path key={d} d={d} fill={tint} fillOpacity={opacity} />);

const ParagonMetal = ({ d, fill }) => <path d={d} fill={fill} stroke="#3b4457" strokeOpacity="0.7" strokeWidth="1" strokeLinejoin="round" />;

const ParagonCrystal = ({ d, facets, fill }) => (
    <>
        <path d={d} fill={fill} />
        <Facets facets={facets} />
        <path d={d} fill="none" stroke="#0a2270" strokeOpacity="0.85" strokeWidth="1.1" strokeLinejoin="round" />
    </>
);

const ParagonWing = ({ p, dark = false }) => (
    <>
        <ParagonMetal d={PARAGON.brace} fill={p.silver} />
        <ParagonMetal d={PARAGON.arm} fill={p.silver} />
        <path d={PARAGON.armLight} fill="#fff" fillOpacity={dark ? 0.16 : 0.6} />
        <path d={PARAGON.armDark} fill="#141c30" fillOpacity="0.3" />
        <path d={PARAGON.inlay} fill={p.main} stroke={p.gold} strokeWidth="1.3" strokeLinejoin="round" />
        <path d={PARAGON.inlayLight} fill="#fff" fillOpacity="0.28" />
        <ParagonCrystal d={PARAGON.chip} facets={PARAGON.chipFacets} fill={p.main} />
        <ParagonCrystal d={PARAGON.blade} facets={PARAGON.bladeFacets} fill={p.main} />
        <path d={PARAGON.collar} fill={p.gold} stroke="#6e4f00" strokeOpacity="0.7" strokeWidth="0.8" strokeLinejoin="round" />
        <path d={PARAGON.collarLight} fill="#fff" fillOpacity={dark ? 0.12 : 0.34} />
    </>
);

const ParagonTop = ({ p }) => (
    <>
        <ParagonWing p={p} />
        <g transform="translate(240 0) scale(-1 1)">
            <ParagonWing p={p} dark />
        </g>

        {PARAGON.steps.map((d, i) => (
            <g key={d}>
                <ParagonMetal d={d} fill={p.chrome} />
                <path d={`M${121 - [13, 20, 28, 35][i]} ${[238.2, 249.2, 261.2, 273.2][i]} H${119 + [13, 20, 28, 35][i]}`} stroke="#fff" strokeOpacity="0.85" strokeWidth="1.4" />
            </g>
        ))}
        <ParagonMetal d={PARAGON.neck} fill={p.chrome} />
        <path d={PARAGON.knop} fill={p.gold} stroke="#6e4f00" strokeOpacity="0.7" strokeWidth="0.9" strokeLinejoin="round" />
        <path d="M101 221 H139 L146 229 H94 Z" fill="#fff" fillOpacity="0.28" />
        <path d={PARAGON.gem} fill={p.gem} stroke="#0a1f66" strokeOpacity="0.6" strokeWidth="0.8" />

        <path d={PARAGON.core} fill="#0a1440" />
        {PARAGON.tiers.map((d) => (
            <ParagonMetal key={d} d={d} fill={p.chrome} />
        ))}
        <path d="M69 45.6 H171 M70 61.1 H170" stroke="#fff" strokeOpacity="0.8" strokeWidth="1.5" strokeLinecap="round" />
        <path d="M69 55.2 H171 M70 70.7 H170" stroke="#141c30" strokeOpacity="0.28" strokeWidth="1.6" strokeLinecap="round" />
        <ParagonMetal d={PARAGON.drum} fill={p.chrome} />
        {PARAGON.panes.map(({ d, table, facets, tint }) => (
            <g key={d} strokeLinejoin="round">
                <path d={d} fill={tint} />
                <Facets facets={facets} />
                <path d={table} fill="#fff" fillOpacity="0.2" />
                <path d={d} fill="none" stroke="#4d3a08" strokeOpacity="0.8" strokeWidth="2.4" />
                <path d={d} fill="none" stroke={p.gold} strokeWidth="1.5" />
            </g>
        ))}
        <g clipPath={`url(#${p.clip})`}>
            <path d="M98 78 L108 78 L84 136 L74 136 Z M112 78 L115 78 L91 136 L88 136 Z" fill="#fff" fillOpacity="0.26" />
        </g>

        <ParagonMetal d={PARAGON.bowl} fill={p.chrome} />
        <path d={PARAGON.bowlGlint} fill="#fff" fillOpacity="0.55" />
        <path d={PARAGON.bowlShade} fill="#141c30" fillOpacity="0.26" />
        <g fill="none" strokeWidth="13" strokeLinejoin="miter">
            <path d={PEM_MONOGRAM} transform={`translate(0.5 1) ${PARAGON.monogram}`} stroke="#fff" strokeOpacity="0.9" />
            <path d={PEM_MONOGRAM} transform={PARAGON.monogram} stroke="#16338f" />
        </g>

        <ParagonMetal d={PARAGON.belt} fill={p.chrome} />
        <path d="M69 139.8 H171" stroke="#fff" strokeOpacity="0.85" strokeWidth="1.5" strokeLinecap="round" />
        {PARAGON.studs.map((x) => (
            <g key={x}>
                <circle cx={x} cy="147" r="4.7" fill="#1a2552" fillOpacity="0.7" />
                <circle cx={x} cy="146.6" r="3.9" fill={p.gold} />
                <circle cx={x - 1.1} cy="145.3" r="1.3" fill="#fff" fillOpacity="0.9" />
            </g>
        ))}
        <ParagonMetal d={PARAGON.rim} fill={p.chrome} />
        <path d="M66 27.4 H174" stroke="#fff" strokeOpacity="0.95" strokeWidth="2.4" strokeLinecap="round" />
        <path d="M66 38.8 H174" stroke="#141c30" strokeOpacity="0.28" strokeWidth="1.8" strokeLinecap="round" />
    </>
);

const OfficialHostTrophySvg = ({ uid, host = "pem", size = "1em", title, style, ...props }) => {
    const look = HOST_LOOKS[host] ?? HOST_LOOKS.pem;
    const epic = EPIC_HOSTS[host];
    const Top = epic?.Top ?? ParagonTop;
    const bounds = epic?.bounds ?? BOUNDS;
    const id = (name) => `of-host-${name}-${uid}`;
    const epicId = (name) => `of-epic-${name}-${uid}`;
    const url = (name) => `url(#${id(name)})`;
    const paint = { gold: url("gold"), silver: url("silver"), main: url("main"), gem: url("gem"), shade: url("shade"), etch2: url("etch2"), clip: id("clip"), chrome: url("chrome") };
    const nameLength = Math.min(80, look.name.length * 10.5);

    return (
        <svg
            viewBox={`${bounds.x} ${bounds.y} ${bounds.w} ${bounds.h}`}
            role={title ? "img" : undefined}
            aria-hidden={title ? undefined : true}
            style={{ display: "inline-block", verticalAlign: "middle", width: widthFor(size, bounds.w / bounds.h), height: size, flexShrink: 0, overflow: "visible", transition: "none", ...style }}
            {...props}
        >
            {title && <title>{title}</title>}
            <defs>
                <linearGradient id={id("gold")} gradientUnits="userSpaceOnUse" x1="60" y1="0" x2="180" y2="350">
                    <Stops stops={STOPS.gold} />
                </linearGradient>
                <linearGradient id={id("silver")} gradientUnits="userSpaceOnUse" x1="60" y1="0" x2="180" y2="300">
                    <Stops stops={look.silver ?? STOPS.silver} />
                </linearGradient>
                <linearGradient id={id("plinth")} x1="0" y1="0" x2="0" y2="1">
                    <Stops stops={look.plinth ?? STOPS.plinth} />
                </linearGradient>
                <linearGradient id={id("plaque")} x1="0" y1="0" x2="0" y2="1">
                    <Stops stops={STOPS.plaque} />
                </linearGradient>
                <linearGradient id={id("main")} gradientUnits="userSpaceOnUse" x1="70" y1="10" x2="170" y2="240">
                    <Stops stops={look.main} />
                </linearGradient>
                <linearGradient id={id("gem")} x1="0" y1="0" x2="1" y2="1">
                    <Stops stops={look.gem} />
                </linearGradient>
                {look.chrome ? (
                    <linearGradient id={id("chrome")} x1="0" y1="0" x2="1" y2="0">
                        <Stops stops={look.chrome} />
                    </linearGradient>
                ) : null}
                <linearGradient id={id("shade")} gradientUnits="userSpaceOnUse" x1="28" y1="0" x2="212" y2="0">
                    <stop offset="0" stopColor="#fff" stopOpacity="0.3" />
                    <stop offset="0.42" stopColor="#fff" stopOpacity="0.03" />
                    <stop offset="0.58" stopColor="#000" stopOpacity="0.04" />
                    <stop offset="1" stopColor="#000" stopOpacity="0.42" />
                </linearGradient>
                <clipPath id={id("clip")}>
                    <path d={PARAGON.glass} />
                </clipPath>
                <pattern id={id("etch2")} width="58" height="52" patternUnits="userSpaceOnUse" patternTransform="rotate(-8) scale(0.7)">
                    <g fill="#dfe6ff" fillOpacity="0.28" stroke="#eef2ff" strokeOpacity="0.85" strokeWidth="1.6">
                        <circle cx="13" cy="13" r="9" fill="none" />
                        <path d={pathOf(starPoints(13, 13, 5.5, 2.4))} />
                        <path d="M34 6 H50 V16 L42 24 L34 16 Z" />
                        <path d="M38 12 L42 17 L46 12" fill="none" />
                        <path d="M6 34 L14 28 L22 34 L22 46 H6 Z" />
                        <path d="M30 32 H42 L48 40 L42 48 H30 L36 40 Z" />
                        <path d={pathOf(starPoints(52, 40, 6, 2.6))} />
                    </g>
                </pattern>
            </defs>

            {epic ? <defs><Paints paints={epic.paints} id={epicId} /></defs> : null}
            <Top p={epic ? { clip: epicId("clip"), etch2: url("etch2"), ...Object.fromEntries(Object.keys(epic.paints).map((name) => [name, `url(#${epicId(name)})`])) } : paint} />

            <Metal d={COMMON.collar} fill={url("plinth")} shade={paint.shade} />
            <path d="M82 286 H158 L160 289 H80 Z" fill={paint.gold} />
            <Metal d={COMMON.block} fill={url("plinth")} shade={paint.shade} />
            <rect x="54" y="298" width="132" height="3" fill={paint.gold} />
            <Metal d={COMMON.foot} fill={url("plinth")} shade={paint.shade} />
            <path d="M46 346 H194 L195 348.4 H45 Z" fill={paint.gold} />
            {COMMON.gems.map((d) => (
                <path key={d} d={d} fill={paint.gem} stroke="#000" strokeOpacity="0.4" strokeWidth="0.6" />
            ))}
            <rect x="77" y="306" width="86" height="34" rx="2" fill={url("plaque")} stroke="#7a5a10" strokeOpacity="0.55" strokeWidth="0.8" />
            <rect x="77" y="306" width="86" height="2" rx="1" fill="#fff" fillOpacity="0.55" />
            <text translate="no" x="120" y="321" textAnchor="middle" fontSize="12.5" fontWeight="700" textLength={nameLength} lengthAdjust="spacingAndGlyphs" fill="#3a2a08" fontFamily="Oswald, 'Arial Narrow', Arial, sans-serif">
                {look.name}
            </text>
            <text translate="no" x="120" y="334.5" textAnchor="middle" fontSize="10" fontWeight="600" textLength="58" lengthAdjust="spacing" fill="#4a3410" fontFamily="Oswald, 'Arial Narrow', Arial, sans-serif">
                OFFICIAL
            </text>
        </svg>
    );
};

const OfficialHostTrophyIcon = ({ host = "pem", ...props }) => {
    const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
    const ink = useContext(IconInk);
    if (!ink && !isSmallIcon(props.size)) return <OfficialHostTrophySvg uid={uid} host={host} {...props} />;
    const bounds = EPIC_HOSTS[host]?.bounds ?? BOUNDS;
    return <IconImage icon={[`host|${host}`, () => OfficialHostTrophySvg({ uid: "i", host })]} ratio={bounds.w / bounds.h} {...props} />;
};

export default OfficialHostTrophyIcon;
