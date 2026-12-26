import { Facets } from "./TrophyParts.jsx";

export const Mirror = ({ children }) => <g transform="translate(240 0) scale(-1 1)">{children}</g>;

export const Plate = ({ shape, fill, face, line = "#3d2a08", width = 1.2 }) => (
    <>
        <path d={shape.d} fill={fill} />
        <Facets facets={shape.faces} />
        <path d={shape.d} fill="none" stroke={line} strokeOpacity="0.8" strokeWidth={width * 0.9} strokeLinejoin="round" />
        {face ? <path d={shape.inner} fill={face} stroke={line} strokeOpacity="0.6" strokeWidth="0.8" strokeLinejoin="round" /> : null}
    </>
);

export const Gem = ({ shape, fill, line = "#111827", width = 1, table = 0.22 }) => (
    <>
        <path d={shape.d} fill={fill} />
        <Facets facets={shape.faces} />
        <path d={shape.d} fill="none" stroke={line} strokeOpacity="0.9" strokeWidth={width * 0.9} strokeLinejoin="round" />
        <path d={shape.table} fill="#fff" fillOpacity={table} stroke="#fff" strokeOpacity="0.45" strokeWidth="0.6" strokeLinejoin="round" />
    </>
);

export const Blade = ({ shape, fill, line = "#1d2432", width = 1.2, ridge = "#fff", ridgeWidth = 1.2, ridgeOpacity = 0.7 }) => (
    <>
        <path d={shape.d} fill={fill} />
        <Facets facets={shape.faces} />
        <path d={shape.d} fill="none" stroke={line} strokeOpacity="0.8" strokeWidth={width * 0.9} strokeLinejoin="round" />
        {ridgeWidth ? <path d={shape.ridge} fill="none" stroke={ridge} strokeOpacity={ridgeOpacity} strokeWidth={ridgeWidth} strokeLinecap="round" strokeLinejoin="round" /> : null}
    </>
);

export const Shell = ({ d, clip, fill, line = "#1d2432", width = 1.5, depth = 3 }) => (
    <>
        <defs>
            <clipPath id={clip}>
                <path d={d} clipRule="evenodd" />
            </clipPath>
        </defs>
        <path d={d} fill="#0a0f1c" fillOpacity="0.55" fillRule="evenodd" transform="translate(1.6 2.2)" />
        <path d={d} fill={fill} fillRule="evenodd" />
        <g clipPath={`url(#${clip})`} fill="none" strokeLinejoin="round">
            <path d={d} stroke="#000" strokeOpacity="0.4" strokeWidth={depth * 2} transform={`translate(${-depth * 0.5} ${-depth * 0.6})`} />
            <path d={d} stroke="#fff" strokeOpacity="0.85" strokeWidth={depth * 1.3} transform={`translate(${depth * 0.4} ${depth * 0.5})`} />
        </g>
        <path d={d} fill="none" stroke={line} strokeWidth={width} strokeLinejoin="round" />
    </>
);

const Stops = ({ stops }) => stops.map(([offset, color, opacity = 1]) => <stop key={offset} offset={offset} stopColor={color} stopOpacity={opacity} />);

export const Paints = ({ paints, id }) =>
    Object.entries(paints).map(([name, { dir, radial, span, stops }]) =>
        radial ? (
            <radialGradient key={name} id={id(name)} cx={radial[0]} cy={radial[1]} r={radial[2]}>
                <Stops stops={stops} />
            </radialGradient>
        ) : (
            <linearGradient key={name} id={id(name)} gradientUnits={span ? "userSpaceOnUse" : undefined} x1={(span ?? dir)[0]} y1={(span ?? dir)[1]} x2={(span ?? dir)[2]} y2={(span ?? dir)[3]}>
                <Stops stops={stops} />
            </linearGradient>
        ),
    );
