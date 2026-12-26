import { mixHex } from "./medalGeometry.js";

const shapesOf = (d, children) => (d ? [].concat(d).map((path, i) => <path key={i} d={path} />) : children);

export const Mirror = ({ children }) => <g transform="translate(100 0) scale(-1 1)">{children}</g>;

export const Twin = ({ children }) => (
    <>
        {children}
        <Mirror>{children}</Mirror>
    </>
);

export const Cast = ({ d, fill = "rim", children }) => (
    <>
        <g fill="url(#edge)" stroke="url(#edge)" strokeWidth="2.2" strokeLinejoin="round" transform="translate(0.7 1.4)">
            {shapesOf(d, children)}
        </g>
        <g fill={`url(#${fill})`} filter="url(#cast)">
            {shapesOf(d, children)}
        </g>
    </>
);

export const Raise = ({ d, fill = "face", children }) => (
    <g fill={`url(#${fill})`} filter="url(#raise)">
        {shapesOf(d, children)}
    </g>
);

export const Enamel = ({ d, fill = "enamel", children }) => (
    <g fill={`url(#${fill})`} filter="url(#glass)">
        {shapesOf(d, children)}
    </g>
);

export const Rim = ({ d, w = 4.5, join = "miter", children }) => (
    <g fill="none" stroke="url(#rim)" strokeWidth={w} strokeLinejoin={join} strokeMiterlimit="8" filter="url(#raise)">
        {shapesOf(d, children)}
    </g>
);

export const Cut = ({ d, w = 1.5, children }) => (
    <>
        <g fill="none" stroke="url(#shine)" strokeOpacity="0.55" strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" transform="translate(0.7 0.8)">
            {shapesOf(d, children)}
        </g>
        <g fill="none" stroke="url(#edge)" strokeWidth={w} strokeLinecap="round" strokeLinejoin="round">
            {shapesOf(d, children)}
        </g>
    </>
);

const Grad = ({ id, line = [6, 0, 94, 100], stops }) => (
    <linearGradient id={id} gradientUnits="userSpaceOnUse" x1={line[0]} y1={line[1]} x2={line[2]} y2={line[3]}>
        {stops.map(([offset, color]) => (
            <stop key={offset} offset={offset} stopColor={color} />
        ))}
    </linearGradient>
);

const Light = ({ blur, depth, gloss, shade, sharp }) => (
    <>
        <feGaussianBlur in="SourceAlpha" stdDeviation={blur} result="height" />
        <feDiffuseLighting in="height" surfaceScale={depth} diffuseConstant={shade} lightingColor="#ffffff" result="diffuse">
            <feDistantLight azimuth="236" elevation="52" />
        </feDiffuseLighting>
        <feSpecularLighting in="height" surfaceScale={depth} specularConstant={gloss} specularExponent={sharp} lightingColor="#ffffff" result="gloss">
            <feDistantLight azimuth="236" elevation="46" />
        </feSpecularLighting>
        <feComposite in="SourceGraphic" in2="diffuse" operator="arithmetic" k1="0.74" k2="0.3" k3="0" k4="0" result="lit" />
        <feComposite in="lit" in2="gloss" operator="arithmetic" k1="0" k2="1" k3="1" k4="0" result="shiny" />
        <feComposite in="shiny" in2="SourceAlpha" operator="in" result="metal" />
    </>
);

const Drop = ({ dx, dy, blur, opacity }) => (
    <>
        <feOffset in="SourceAlpha" dx={dx} dy={dy} result="moved" />
        <feGaussianBlur in="moved" stdDeviation={blur} result="soft" />
        <feComponentTransfer in="soft" result="shadow">
            <feFuncR type="linear" slope="0" />
            <feFuncG type="linear" slope="0" />
            <feFuncB type="linear" slope="0" />
            <feFuncA type="linear" slope={opacity} />
        </feComponentTransfer>
        <feMerge>
            <feMergeNode in="shadow" />
            <feMergeNode in="metal" />
        </feMerge>
    </>
);

const FILTER_BOX = { filterUnits: "userSpaceOnUse", x: -12, y: -12, width: 124, height: 124, colorInterpolationFilters: "sRGB" };

export const ForgeDefs = ({ metal, ribbon, inlay }) => {
    const [deep, low, mid, high, shine] = metal;
    const [base, dark, glow] = inlay ?? ribbon;
    return (
        <>
            <Grad id="rim" stops={[[0, shine], [0.22, high], [0.42, mid], [0.56, high], [0.8, mid], [1, low]]} />
            <Grad id="face" stops={[[0, shine], [0.4, high], [1, mid]]} />
            <Grad id="coin" line={[26, 28, 74, 80]} stops={[[0, high], [0.55, mid], [1, mixHex(mid, low, 0.55)]]} />
            <Grad id="field" stops={[[0, mid], [0.5, mixHex(mid, low, 0.6)], [1, low]]} />
            <Grad id="dim" stops={[[0, mixHex(mid, low, 0.35)], [1, mixHex(low, deep, 0.35)]]} />
            <Grad id="ink" stops={[[0, mixHex(deep, low, 0.12)], [1, mixHex(deep, "#000000", 0.25)]]} />
            <Grad id="edge" stops={[[0, mixHex(low, deep, 0.45)], [1, deep]]} />
            <Grad id="shine" stops={[[0, shine], [1, high]]} />
            <Grad id="enamel" line={[20, 0, 80, 100]} stops={[[0, mixHex(base, glow, 0.45)], [0.45, base], [1, mixHex(base, dark, 0.7)]]} />
            <Grad id="night" line={[20, 0, 80, 100]} stops={[[0, mixHex(dark, base, 0.55)], [1, dark]]} />
            <Grad id="glow" line={[20, 0, 80, 100]} stops={[[0, mixHex(glow, "#ffffff", 0.45)], [0.6, glow], [1, mixHex(glow, base, 0.5)]]} />
            <filter id="cast" {...FILTER_BOX}>
                <Light blur="1.5" depth="3.4" gloss="0.55" shade="1.2" sharp="16" />
            </filter>
            <filter id="raise" {...FILTER_BOX}>
                <Light blur="0.8" depth="2.2" gloss="0.5" shade="1.22" sharp="14" />
                <Drop dx="0.9" dy="1.3" blur="0.7" opacity="0.6" />
            </filter>
            <filter id="glass" {...FILTER_BOX}>
                <Light blur="0.9" depth="-1.5" gloss="0.35" shade="1.24" sharp="22" />
                <Drop dx="0" dy="0" blur="0.5" opacity="0.8" />
            </filter>
            <linearGradient id="strap" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor={ribbon[0]} />
                <stop offset="1" stopColor={ribbon[1]} />
            </linearGradient>
        </>
    );
};

const WEAVES = {
    line: ({ glow }) => <path d="M6.5 0H9.5V30H6.5Z" fill={glow} fillOpacity="0.8" />,
    twin: ({ glow }) => <path d="M4 0H6V30H4ZM10 0H12V30H10Z" fill={glow} fillOpacity="0.8" />,
    edges: ({ glow }) => <path d="M0.8 0H3.4V30H0.8ZM12.6 0H15.2V30H12.6Z" fill={glow} fillOpacity="0.85" />,
    half: ({ glow }) => <path d="M8 0H16V30H8Z" fill={glow} fillOpacity="0.72" />,
    trio: ({ glow }) => <path d="M2.4 0H3.8V30H2.4ZM6.6 0H9.4V30H6.6ZM12.2 0H13.6V30H12.2Z" fill={glow} fillOpacity="0.8" />,
    arrows: ({ glow }) => <path d={[1, 8.4, 15.8].map((y) => `M0 ${y}L8 ${y + 5}L16 ${y}V${y + 2.6}L8 ${y + 7.6}L0 ${y + 2.6}Z`).join("")} fill={glow} fillOpacity="0.72" />,
    slashes: ({ glow }) => <path d={[-4, 3.4, 10.8, 18.2].map((y) => `M0 ${y + 6}L16 ${y}V${y + 2.8}L0 ${y + 8.8}Z`).join("")} fill={glow} fillOpacity="0.68" />,
    gems: ({ glow }) => <path d={[4, 12, 20, 28].map((y) => `M8 ${y - 3}L11 ${y}L8 ${y + 3}L5 ${y}Z`).join("")} fill={glow} fillOpacity="0.85" />,
};

export const Strap = ({ ribbon, weave = "line", metal }) => {
    const Weave = WEAVES[weave];
    const [deep] = metal;
    return (
        <>
            {["matrix(1 0 0.2667 1 14 0)", "matrix(-1 0 -0.2667 1 50 0)"].map((transform, i) => (
                <g key={transform} transform={transform}>
                    <path d="M0 0H16V30H0Z" fill="url(#strap)" />
                    <Weave glow={ribbon[2]} />
                    <path d="M0 0H16V30H0Z" fill="none" stroke="#000" strokeOpacity="0.25" strokeWidth="0.5" />
                    {i ? <path d="M0 0H8V30H4Z" fill="#000" fillOpacity="0.16" /> : null}
                </g>
            ))}
            <rect x="24" y="25" width="16" height="6" rx="2" fill={metal[3]} stroke={deep} strokeOpacity="0.7" strokeWidth="0.7" />
            <rect x="25" y="25.8" width="14" height="1.7" rx="0.85" fill={metal[4]} />
            <rect x="25" y="28.8" width="14" height="1.5" rx="0.75" fill={metal[1]} fillOpacity="0.6" />
        </>
    );
};

export const Loop = ({ metal }) => (
    <>
        <circle cx="32" cy="33.8" r="2.5" fill="none" stroke={metal[0]} strokeWidth="2.3" />
        <circle cx="32" cy="33.8" r="2.5" fill="none" stroke={metal[3]} strokeWidth="1.4" />
        <path d="M29.9 32.6A2.5 2.5 0 0 1 32 31.3" fill="none" stroke={metal[4]} strokeWidth="0.8" strokeLinecap="round" />
    </>
);
