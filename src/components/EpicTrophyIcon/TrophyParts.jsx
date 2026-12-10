export const Metal = ({ d, fill, line = "#3d2a08", width = 1 }) => <path d={d} fill={fill} stroke={line} strokeOpacity="0.75" strokeWidth={width} strokeLinejoin="round" />;

export const Facets = ({ facets }) => facets.map(({ d, tint, opacity }) => <path key={d} d={d} fill={tint} fillOpacity={opacity} />);

export const Glint = ({ d, opacity = 0.6 }) => <path d={d} fill="#fff" fillOpacity={opacity} />;

export const Shadow = ({ d, opacity = 0.28 }) => <path d={d} fill="#000" fillOpacity={opacity} />;

export const Edge = ({ d, width = 1.6, opacity = 0.85, color = "#fff" }) => <path d={d} fill="none" stroke={color} strokeOpacity={opacity} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" />;

export const Tube = ({ d, fill, width, line = "#4a3208", glint = 0.75 }) => (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path d={d} stroke={line} strokeWidth={width + 2} />
        <path d={d} stroke={fill} strokeWidth={width} />
        <path d={d} stroke="#000" strokeOpacity="0.2" strokeWidth={width * 0.38} transform={`translate(${width * 0.16} ${width * 0.2})`} />
        <path d={d} stroke="#fff" strokeOpacity={glint} strokeWidth={width * 0.2} transform={`translate(${width * -0.14} ${width * -0.2})`} />
    </g>
);

export const Stud = ({ x, y, r, fill, line = "#3d2a08" }) => (
    <>
        <circle cx={x} cy={y} r={r} fill={fill} stroke={line} strokeOpacity="0.8" strokeWidth="0.9" />
        <circle cx={x - r * 0.3} cy={y - r * 0.34} r={r * 0.3} fill="#fff" fillOpacity="0.9" />
    </>
);
