import { FaArrowTrendDown, FaArrowTrendUp, FaGaugeHigh, FaGhost, FaHandFist, FaHouse, FaPuzzlePiece, FaShoePrints } from "react-icons/fa6";
import condition from "./ConditionBadges.module.css";
import css from "./PrematchBadges.module.css";

const FACTORS = {
    rhythm: {
        Icon: FaGaugeHigh,
        steps: 3,
        stages: [
            { label: "Rusty", title: "Rusty: this team has hardly played in this tournament yet, so it starts weaker and has to play itself in. Early Form speeds that up" },
            { label: "Warmed up", title: "Warmed up: this team has a few sets of this tournament behind it. Against a rusty team, that's an edge early in the series" },
            { label: "In rhythm", title: "In rhythm: this team has played a lot in this tournament. Against a team that hasn't, that's an edge early in the series" },
            { label: "In full flow", title: "In full flow: this team has played itself in completely. Against a team that hasn't, that's a big edge early in the series" },
        ],
    },
    legs: {
        Icon: FaShoePrints,
        steps: 3,
        stages: [
            null,
            { label: "A little heavy", title: "A little heavy: the last matches of this tournament took some energy, so this team starts a bit tired. Endurance and Marathon Grit help" },
            { label: "On heavy legs", title: "On heavy legs: the last matches of this tournament were long, so this team starts tired. Endurance and Marathon Grit help" },
            { label: "On its last legs", title: "On its last legs: this team has played a lot in a short time, so it starts very tired. Endurance and Marathon Grit help" },
        ],
    },
    home: {
        Icon: FaHouse,
        steps: 2,
        stages: [
            null,
            { label: "On home soil", title: "On home soil: the tournament is in this team's country, so the crowd carries it. Big-Stage Pedigree makes more of it, and the opponent's Composure takes some of it away" },
            { label: "At home", title: "At home: the tournament is in this team's own city, so the crowd carries it even more. Big-Stage Pedigree makes more of it, and the opponent's Composure takes some of it away" },
        ],
    },
    hot: {
        Icon: FaArrowTrendUp,
        steps: 3,
        stages: [
            null,
            { label: "In form", title: "In form: this team did better than expected in its last matches, so it's a bit stronger. Unbeaten Nerve makes more of it" },
            { label: "In great form", title: "In great form: this team did much better than expected in its last matches, so it plays stronger. Unbeaten Nerve makes more of it" },
            { label: "Unstoppable", title: "Unstoppable: nobody expected such results from this team, so it plays much stronger. Unbeaten Nerve makes more of it" },
        ],
    },
    cold: {
        Icon: FaArrowTrendDown,
        steps: 3,
        stages: [
            null,
            { label: "Off form", title: "Off form: this team did worse than expected in its last matches, so it's a bit weaker. Anti-Tilt softens it" },
            { label: "Out of form", title: "Out of form: this team did much worse than expected in its last matches, so it plays weaker. Anti-Tilt softens it" },
            { label: "In a slump", title: "In a slump: hardly anything works for this team lately, so it plays much weaker. Anti-Tilt softens it" },
        ],
    },
    revenge: {
        Icon: FaHandFist,
        steps: 2,
        stages: [
            null,
            { label: "Out for revenge", title: "Out for revenge: this team lost the last match against this opponent, so it's a bit stronger. Bounce-Back makes more of it" },
            { label: "Burning for revenge", title: "Burning for revenge: the last loss against this opponent hurt a lot, so this team plays stronger. Bounce-Back makes more of it" },
        ],
    },
    fear: {
        Icon: FaGhost,
        steps: 3,
        stages: [
            null,
            { label: "Wary", title: "Wary: this team lost its last four matches against this opponent, so it's a bit weaker. Clutch Factor softens it" },
            { label: "Afraid", title: "Afraid: this team lost its last five matches against this opponent, so it plays weaker. Clutch Factor softens it" },
            { label: "Haunted", title: "Haunted: this team can't remember its last win against this opponent, so it plays much weaker. Clutch Factor softens it" },
        ],
    },
    roster: {
        Icon: FaPuzzlePiece,
        steps: 2,
        stages: [
            null,
            { label: "Still gelling", title: "Still gelling: this team changed players in the off-season, so it's weaker until the new roster clicks. Composure speeds that up" },
            { label: "Newly built", title: "Newly built: this team was rebuilt in the off-season, so it's a lot weaker until the new roster clicks. Composure speeds that up" },
        ],
    },
};

const Chip = ({ factor: [key, stage], small = false }) => {
    const { Icon, steps, stages } = FACTORS[key];
    const { label, title } = stages[stage];
    return (
        <span className={`${condition.badge} ${css.chip} ${small ? css.small : ""}`} data-factor={key} data-stage={stage} title={title} role={small ? "img" : undefined} aria-label={small ? label : undefined}>
            <Icon className={condition.icon} aria-hidden="true" />
            <span className={condition.steps} aria-hidden="true">
                {Array.from({ length: steps }, (_, i) => (
                    <span key={i} className={condition.step} data-lit={steps - i <= stage || undefined} />
                ))}
            </span>
            {small ? null : <span className={condition.label}>{label}</span>}
        </span>
    );
};

const shownOf = (factors) => (factors ?? []).filter(([key, stage]) => FACTORS[key]?.stages[stage]);

export default function PrematchBadges({ left, right, played = false, children }) {
    const sides = [shownOf(left), shownOf(right)];
    const most = Math.max(sides[0].length, sides[1].length);
    if (!most) return children;
    const [first, second] = sides.map((list, i) => (
        <div key={i} className={css.side} data-side={i ? "right" : "left"} style={{ "--pm-count": most }}>
            {list.map((factor) => (
                <Chip key={factor[0]} factor={factor} small />
            ))}
        </div>
    ));
    return (
        <div className={`${condition.sample} ${css.row}`} data-played={played || undefined}>
            {first}
            <div className={css.middle}>{children}</div>
            {second}
        </div>
    );
}

export function PrematchSample({ factor }) {
    return (
        <span className={condition.sample}>
            <Chip factor={factor} />
        </span>
    );
}
