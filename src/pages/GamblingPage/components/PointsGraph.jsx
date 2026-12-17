import { useId } from "react";
import ui from "../GamblingUi.module.css";
import { fmtShort } from "../logic/look.js";

const W = 1000;
const H = 200;

const PointsGraph = ({ history, goal, compact = false, tone = "live" }) => {
    const id = useId().replace(/:/g, "");
    const points = Array.isArray(history) && history.length ? history : [0];
    const top = Math.max(goal || 0, ...points, 1);
    const low = Math.max(Math.min(...points.filter((p) => p > 0), top), 1);
    const useLog = top / low > 60;
    const scale = (p) => {
        const v = Math.max(p, 0);
        const r = useLog ? Math.log10(v + 1) / Math.log10(top * 1.08 + 1) : v / (top * 1.08);
        return H - r * H;
    };
    const n = points.length;
    const xs = points.map((_, i) => (n === 1 ? 0 : (i / (n - 1)) * W));
    const ys = points.map(scale);
    const line = n === 1 ? `M0 ${ys[0]} L${W} ${ys[0]}` : xs.map((x, i) => `${i ? "L" : "M"}${x.toFixed(1)} ${ys[i].toFixed(1)}`).join(" ");
    const area = `${line} L${n === 1 ? W : xs[n - 1].toFixed(1)} ${H} L0 ${H} Z`;
    const goalY = goal ? scale(goal) : null;
    const lastY = (ys[n - 1] / H) * 100;

    return (
        <div className={ui.graph} data-compact={compact || undefined} data-tone={tone}>
            <svg className={ui.graph_svg} viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden="true">
                <defs>
                    <linearGradient id={`fill${id}`} x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" className={ui.graph_stop_top} />
                        <stop offset="100%" className={ui.graph_stop_bottom} />
                    </linearGradient>
                </defs>
                {goalY !== null ? (
                    <line x1="0" x2={W} y1={goalY} y2={goalY} className={ui.graph_goal} vectorEffect="non-scaling-stroke" />
                ) : null}
                <path d={area} fill={`url(#fill${id})`} />
                <path d={line} className={ui.graph_line} vectorEffect="non-scaling-stroke" />
            </svg>
            {!compact && goalY !== null ? (
                <span className={ui.graph_goal_label} data-below={goalY / H < 0.22 || undefined} style={{ top: `${(goalY / H) * 100}%` }}>
                    Goal {fmtShort(goal)}
                </span>
            ) : null}
            {!compact && useLog ? <span className={ui.graph_scale}>Log scale</span> : null}
            <span className={ui.graph_dot} style={{ top: `${lastY}%` }} />
        </div>
    );
};

export default PointsGraph;
