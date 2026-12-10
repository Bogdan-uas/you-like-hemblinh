const SIGNS = {
    left: "M15.5 5 L8.5 12 L15.5 19",
    right: "M8.5 5 L15.5 12 L8.5 19",
    tie: "M5.5 9 H18.5 M5.5 15 H18.5",
};

export const DuelSign = ({ winner, size = 20, className = "" }) => (
    <svg className={className} viewBox="0 0 24 24" width={size} height={size} style={{ display: "block", flex: "0 0 auto", overflow: "visible" }} aria-hidden="true">
        <path d={SIGNS[winner] ?? SIGNS.tie} fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
);
