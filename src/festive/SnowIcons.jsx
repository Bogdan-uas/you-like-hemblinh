const ARMS = [0, 60, 120, 180, 240, 300];
const COS = Math.cos(Math.PI / 3);
const SIN = Math.sin(Math.PI / 3);

const twigs = (list) =>
    list
        .map(([at, length]) => {
            const y = 12 - at;
            const dx = (length * SIN).toFixed(2);
            const dy = (y - length * COS).toFixed(2);
            return `M12 ${y} L${(12 - dx).toFixed(2)} ${dy} M12 ${y} L${(12 + Number(dx)).toFixed(2)} ${dy}`;
        })
        .join(" ");

const hexagon = (r) =>
    ARMS.map((turn, i) => {
        const angle = ((turn - 90) * Math.PI) / 180;
        return `${i ? "L" : "M"}${(12 + r * Math.cos(angle)).toFixed(2)} ${(12 + r * Math.sin(angle)).toFixed(2)}`;
    }).join(" ") + " Z";

const CRYSTALS = [
    { arm: `M12 12 V1.2 ${twigs([[3.6, 2.2], [6, 3.2], [8.6, 2]])}`, core: 2.1 },
    { arm: `M12 12 V1.4 ${twigs([[7.4, 2.8]])}`, core: 4.7, rim: 3.1 },
    { arm: `M12 12 V1 ${twigs([[3.2, 1.7], [4.9, 2.6], [6.6, 2.9], [8.3, 2.1], [9.6, 1.1]])}`, core: 1.3 },
    { arm: `M12 12 V2.4 ${twigs([[4.4, 2.5]])}`, core: 1.8, blade: "M12 0.9 L13.7 4.4 L12 7.4 L10.3 4.4 Z" },
    { arm: `M12 12 V3 ${twigs([[4.2, 1.8], [6.9, 2.5]])}`, core: 2.6, dot: 2.1 },
];

const crystal = ({ arm, core, rim, blade, dot }) =>
    function SnowCrystal(props) {
        return (
            <svg viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
                {ARMS.map((turn) => (
                    <g key={turn} transform={`rotate(${turn} 12 12)`}>
                        <path d={arm} strokeWidth="1.35" />
                        {blade ? <path d={blade} fill="currentColor" strokeWidth="0.5" /> : null}
                        {dot ? <circle cx="12" cy={dot} r="1.15" fill="currentColor" stroke="none" /> : null}
                    </g>
                ))}
                <path d={hexagon(core)} fill="currentColor" fillOpacity="0.55" strokeWidth="0.9" />
                {rim ? <path d={hexagon(rim)} stroke="#ffffff" strokeOpacity="0.85" strokeWidth="0.8" /> : null}
                <g stroke="#ffffff" strokeOpacity="0.75" strokeWidth="0.45">
                    {ARMS.map((turn) => (
                        <path key={turn} d="M12 11 V3.4" transform={`rotate(${turn} 12 12)`} />
                    ))}
                </g>
            </svg>
        );
    };

export const SNOW_CRYSTALS = CRYSTALS.map(crystal);
