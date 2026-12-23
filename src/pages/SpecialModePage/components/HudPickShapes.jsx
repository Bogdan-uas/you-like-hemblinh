const turns = (count) => Array.from({ length: count }, (_, i) => (i * 360) / count);

const starPoints = (count, outer, inner) =>
    Array.from({ length: count * 2 }, (_, i) => {
        const angle = (Math.PI * i) / count - Math.PI / 2;
        const reach = i % 2 ? inner : outer;
        return `${(16 + Math.cos(angle) * reach).toFixed(2)},${(16 + Math.sin(angle) * reach).toFixed(2)}`;
    }).join(" ");

const shade = (id, from, to, slant = false) => (
    <defs>
        <linearGradient id={id} x1="0" y1="0" x2={slant ? "1" : "0"} y2="1">
            <stop offset="0" stopColor={from} />
            <stop offset="1" stopColor={to} />
        </linearGradient>
    </defs>
);

const classic = (id) => (
    <>
        {shade(id, "#7b82ff", "#343cee")}
        <circle cx="16" cy="16" r="15.5" fill="#646cff" />
        <circle cx="16" cy="16" r="14" fill="#ffffff" />
        <circle cx="16" cy="16" r="11.6" fill={`url(#${id})`} />
    </>
);

const skylines = (id) => (
    <>
        {shade(id, "#ffe58a", "#f5a915")}
        <rect x="1" y="1" width="30" height="30" rx="7" fill="#5d6573" />
        <rect x="2.4" y="2.4" width="27.2" height="27.2" rx="5.8" fill="#e6e9ee" />
        <circle cx="16" cy="16" r="11.8" fill="#5d6573" />
        <circle cx="16" cy="16" r="10.4" fill={`url(#${id})`} />
    </>
);

const pem = (id) => (
    <>
        {shade(id, "#ffffff", "#d5deff")}
        <rect x="1" y="1" width="30" height="30" rx="7" fill="#0f1d72" />
        <rect x="3.2" y="3.2" width="25.6" height="25.6" rx="5" fill={`url(#${id})`} />
        <rect x="8" y="25.4" width="16" height="2.2" rx="1.1" fill="#ffb02e" />
    </>
);

const pemOfficial = (id) => (
    <>
        {shade(id, "#ffffff", "#cdd6ff", true)}
        <polygon points="17,0 30,8 32,22 18,32 3,27 0,11" fill="#0d1566" />
        <polygon points="17,2.6 28,9.4 29.6,21 17.6,29.4 4.8,25.2 2.4,12" fill={`url(#${id})`} />
        <polygon points="17,2.6 28,9.4 29.6,21 24,12" fill="#8fa0ff" />
        <polygon points="17.6,29.4 4.8,25.2 2.4,12 8,21" fill="#a9b6ff" />
    </>
);

const gpl = () => (
    <>
        <polygon points="4,3 11,1 17,3 24,0 31,5 29,12 32,20 28,29 20,28 13,32 5,29 1,22 3,14 0,8" fill="#54e208" />
        <polygon points="5,6 10,4 15,5 21,3 27,6 26,12 28,18 26,26 20,25 14,28 7,26 4,20 6,14 4,10" fill="#eaedef" stroke="#0d0d0e" strokeWidth="1.2" strokeLinejoin="round" />
    </>
);

const gcc = (id) => (
    <>
        {shade(id, "#7dff7a", "#1fc42b")}
        <rect x="0" y="0" width="32" height="32" fill="#0b0b0c" />
        <rect x="2" y="2" width="28" height="28" fill={`url(#${id})`} />
        <path d="M11 5H5v6M21 5h6v6M11 27H5v-6M21 27h6v-6" fill="none" stroke="#0b0b0c" strokeWidth="1.8" />
    </>
);

const pbs = (id) => (
    <>
        {shade(id, "#a4fff7", "#17cfc4")}
        <polygon points="9,0 32,0 32,23 23,32 0,32 0,9" fill="#141c23" />
        <polygon points="10,2.6 29.4,2.6 29.4,22 22,29.4 2.6,29.4 2.6,10" fill={`url(#${id})`} />
    </>
);

const pgx = (id) => (
    <>
        {shade(id, "#5dbcff", "#1479dc")}
        <rect x="0.5" y="0.5" width="31" height="31" rx="11" fill="#0f1721" />
        <rect x="2.4" y="2.4" width="27.2" height="27.2" rx="9.4" fill="#ffffff" />
        <rect x="4.6" y="4.6" width="22.8" height="22.8" rx="7.4" fill={`url(#${id})`} />
    </>
);

const pgxOfficial = (id) => (
    <>
        {shade(id, "#ff3850", "#a30a1f")}
        <defs>
            <linearGradient id={`${id}c`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#f7f8fa" />
                <stop offset="0.45" stopColor="#a4a8b1" />
                <stop offset="0.55" stopColor="#5b5e67" />
                <stop offset="1" stopColor="#d5d8de" />
            </linearGradient>
        </defs>
        <polygon points="9.5,0.5 22.5,0.5 31.5,9.5 31.5,22.5 22.5,31.5 9.5,31.5 0.5,22.5 0.5,9.5" fill="#0b0c10" />
        <polygon points="10.2,2 21.8,2 30,10.2 30,21.8 21.8,30 10.2,30 2,21.8 2,10.2" fill={`url(#${id}c)`} />
        <polygon points="11.4,5 20.6,5 27,11.4 27,20.6 20.6,27 11.4,27 5,20.6 5,11.4" fill={`url(#${id})`} />
    </>
);

const cst = (id) => (
    <>
        {shade(id, "#46c0f5", "#1688c0")}
        <polygon points="7,1 33,1 25,31 -1,31" fill="#101216" />
        <polygon points="8.8,3.2 30.2,3.2 23.4,28.8 1.8,28.8" fill={`url(#${id})`} />
        <polygon points="26.4,3.2 30.2,3.2 23.4,28.8 19.6,28.8" fill="#ffffff" />
    </>
);

const ess = () => (
    <>
        <rect x="0" y="0" width="32" height="32" fill="#17181c" />
        <rect x="2.4" y="2.4" width="27.2" height="27.2" fill="#ffffff" />
        <rect x="2.4" y="2.4" width="4" height="27.2" fill="#3fb6c9" />
    </>
);

const BOLT_TOP = "M25 -2 17 9h5l-2 7 11-12h-6z";
const BOLT_LOW = "M7 34 15 23h-5l2-7L1 28h6z";

const storm = (ring, core, bolt) => (id) => (
    <>
        {shade(id, core[0], core[1])}
        <path d={`${BOLT_TOP}${BOLT_LOW}`} fill={bolt} stroke="#08090c" strokeWidth="2.4" strokeLinejoin="round" paintOrder="stroke" />
        <circle cx="16" cy="16" r="13.6" fill="#08090c" />
        <circle cx="16" cy="16" r="12.2" fill={ring} />
        <circle cx="16" cy="16" r="10" fill={`url(#${id})`} />
    </>
);

const ewc = () => (
    <>
        <polygon points="1,1 25,1 32,31 1,31" fill="#121214" />
        <polygon points="3,3 23.4,3 29.4,29 3,29" fill="#ffffff" />
        <polygon points="19.8,3 23.4,3 29.4,29 25.8,29" fill="#ff7a1a" />
    </>
);

const faceoff = () => (
    <>
        <circle cx="16" cy="16" r="15.5" fill="#0d0d0f" />
        <circle cx="16" cy="16" r="12.6" fill="none" stroke="#ff5500" strokeWidth="3" strokeDasharray="22.4 4" strokeDashoffset="-2" />
        <circle cx="16" cy="16" r="9.8" fill="#26262b" />
    </>
);

const faceoffOfficial = (id) => (
    <>
        {shade(id, "#ffa24a", "#f04a00")}
        <polygon points="16,-0.5 30.5,7.8 30.5,24.2 16,32.5 1.5,24.2 1.5,7.8" fill="#0d0d0f" />
        <polygon points="16,2.2 28.2,9.2 28.2,22.8 16,29.8 3.8,22.8 3.8,9.2" fill="#ffffff" />
        <polygon points="16,4.4 26.3,10.3 26.3,21.7 16,27.6 5.7,21.7 5.7,10.3" fill={`url(#${id})`} />
    </>
);

const lotus = (id) => (
    <>
        {shade(id, "#dc463d", "#a8251f")}
        <g transform="rotate(-7 16 16)">
            <rect x="1.4" y="1.4" width="29.2" height="29.2" rx="4.4" fill="#fff8ec" />
            <rect x="3" y="3" width="26" height="26" rx="3.2" fill={`url(#${id})`} />
            <rect x="5.4" y="5.4" width="21.2" height="21.2" rx="1.8" fill="none" stroke="#fff8ec" strokeOpacity="0.75" strokeWidth="1.2" />
        </g>
    </>
);

const bloom = (id) => (
    <>
        {shade(id, "#ffb0d0", "#f0418a")}
        {turns(8).map((turn) => (
            <path key={turn} d="M16 -1.5C20.8 2.6 20.8 8 16 12.5 11.2 8 11.2 2.6 16 -1.5Z" fill={`url(#${id})`} stroke="#fbe9bd" strokeWidth="1" transform={`rotate(${turn} 16 16)`} />
        ))}
        <circle cx="16" cy="16" r="10" fill="#e6c27a" />
        <circle cx="16" cy="16" r="8.8" fill="#15101f" />
    </>
);

const nightfall = (id) => (
    <>
        {shade(id, "#3a3194", "#0d1233")}
        <circle cx="16" cy="16" r="15" fill="#070a1c" />
        <circle cx="16" cy="16" r="13.6" fill={`url(#${id})`} />
        <path d="M23 4.2A13.6 13.6 0 1 0 28.6 20.8 12 12 0 1 1 23 4.2Z" fill="#e4eaff" />
        <path d="M27 0.6 28.3 4.7 32.4 6 28.3 7.3 27 11.4 25.7 7.3 21.6 6 25.7 4.7Z" fill="#ffffff" stroke="#070a1c" strokeWidth="1.4" paintOrder="stroke" />
    </>
);

const northlight = (id) => (
    <>
        {shade(id, "#ffffff", "#c4f7ea")}
        <polygon points="16,-1.5 30,7 30,25 16,33.5 2,25 2,7" fill="#0b2a3a" />
        <polygon points="16,1 28,8.2 28,23.8 16,31 4,23.8 4,8.2" fill="#21c7b5" />
        <polygon points="16,1 28,8.2 16,8 4,8.2" fill="#d8fff4" />
        <polygon points="4,8.2 7.4,10.6 7.4,21.4 4,23.8" fill="#7dffcf" />
        <polygon points="28,8.2 24.6,10.6 24.6,21.4 28,23.8" fill="#138a83" />
        <polygon points="16,5.4 24.6,10.6 24.6,21.4 16,26.6 7.4,21.4 7.4,10.6" fill={`url(#${id})`} />
    </>
);

const fortune = (id) => (
    <>
        {shade(id, "#dd4a3f", "#a82018")}
        <circle cx="16" cy="16" r="15.6" fill="#a9741a" />
        <circle cx="16" cy="16" r="14.4" fill="#c9342b" />
        <circle cx="16" cy="16" r="12.2" fill="none" stroke="#fff6df" strokeWidth="4.4" strokeDasharray="6.39 6.39" />
        <circle cx="16" cy="16" r="10" fill="#f2c75a" />
        <circle cx="16" cy="16" r="8.9" fill={`url(#${id})`} />
    </>
);

const compass = (id) => (
    <>
        {shade(id, "#fff0cb", "#c98a35")}
        <polygon points={starPoints(8, 13.5, 9)} fill="#9a6420" stroke="#071f2c" strokeWidth="1.6" strokeLinejoin="round" transform="rotate(22.5 16 16)" />
        <polygon points={starPoints(4, 17.6, 9.4)} fill={`url(#${id})`} stroke="#071f2c" strokeWidth="1.4" strokeLinejoin="round" />
        <circle cx="16" cy="16" r="10" fill="#e9bd72" />
        <circle cx="16" cy="16" r="8.8" fill="#0f3d52" />
    </>
);

const island = (id) => (
    <>
        {shade(id, "#ffe07a", "#ffb52e")}
        <polygon points={starPoints(12, 17, 11.4)} fill="#ff6f52" stroke="#ffffff" strokeWidth="2" strokeLinejoin="round" paintOrder="stroke" />
        <circle cx="16" cy="16" r="10.8" fill="#ffffff" />
        <circle cx="16" cy="16" r="9.6" fill={`url(#${id})`} />
    </>
);

export const HUD_PICK_SHAPES = {
    classic,
    skylines,
    pem,
    pem_official: pemOfficial,
    gpl,
    gcc,
    pbs,
    pgx,
    pgx_official: pgxOfficial,
    cst,
    ess,
    swc: storm("#9fe0ff", ["#35bff8", "#0f7fb4"], "#1fb0ef"),
    swc_official: storm("#f3c34a", ["#234a77", "#0f2039"], "#f3c34a"),
    ewc,
    faceoff,
    faceoff_official: faceoffOfficial,
    lotus,
    bloom,
    nightfall,
    northlight,
    fortune,
    compass,
    island,
};
