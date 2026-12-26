import { useEffect, useState } from "react";
// eslint-disable-next-line no-unused-vars
import { motion } from "framer-motion";
import ui from "../GamblingUi.module.css";
import { lockPageScroll } from "../../../components/PageScrollbar/scrollLock.js";
import { fmtShort } from "../logic/look.js";
import {
    BOOSTERS,
    twistOf,
    riskOf,
    RISK_KEYS,
    nextTwistIn,
    twistChoicesOf,
    twistEveryOf,
    twistMaxOf,
} from "../logic/mechanics.js";

export const KitBar = ({ g }) => {
    const {
        risk,
        setRisk,
        armedBooster,
        boosterCooldown,
        buyBooster,
        modifiers,
        modifierOffer,
        runBets,
        currentPoints,
        isSeriesActive,
        isButtonLocked,
        isGameWon,
        runPerks,
        rules,
        boosterSlots,
        boosterPriceOf,
        boosterBlock,
        outOfBets,
    } = g;
    const [hint, setHint] = useState(null);
    const slots = twistMaxOf(runPerks);
    const off = isSeriesActive || isGameWon || g.outOfBets;
    const locked = off || isButtonLocked || !!modifierOffer;
    const twistIn = nextTwistIn(runBets, modifiers.length, runPerks);
    const idleHint = armedBooster
        ? `${BOOSTERS[armedBooster].label} is armed: ${BOOSTERS[armedBooster].text}`
        : `${riskOf(risk, rules).label} risk: ${riskOf(risk, rules).text}`;
    const hover = (text) => ({ onMouseEnter: () => setHint(text), onMouseLeave: () => setHint(null) });
    return (
        <div className={ui.kit_bar} data-dim={off || undefined} data-four={slots > 3 || undefined}>
            <div className={ui.kit_group}>
                <span className={ui.section_label}>Risk</span>
                <div className={ui.risk_dial} style={{ "--risk-i": RISK_KEYS.indexOf(risk) }} data-risk={risk}>
                    <span className={ui.risk_thumb} />
                    {RISK_KEYS.map((k) => (
                        <button
                            key={k}
                            type="button"
                            className={ui.risk_option}
                            data-on={risk === k || undefined}
                            disabled={locked || (!!armedBooster && risk !== k)}
                            onClick={() => setRisk(k)}
                            {...hover(armedBooster && risk !== k ? `The risk stays ${riskOf(risk, rules).label} while ${BOOSTERS[armedBooster].label} is armed.` : `${riskOf(k, rules).label} risk: ${riskOf(k, rules).text}`)}
                        >
                            {riskOf(k, rules).label}
                        </button>
                    ))}
                </div>
            </div>
            <div className={ui.kit_group}>
                <span className={ui.section_label}>Boosters</span>
                <div className={ui.booster_row}>
                    {boosterSlots.map((k) => {
                        const b = BOOSTERS[k];
                        const price = boosterPriceOf(k);
                        const armed = armedBooster === k;
                        const poor = price >= currentPoints;
                        const cooling = boosterCooldown > 0 && !armedBooster;
                        const block = armed ? null : boosterBlock(k);
                        const line = armed ? "Armed" : cooling ? `Ready in ${boosterCooldown}` : block ? "Not now" : `${fmtShort(price)} pts`;
                        return (
                            <button
                                key={k}
                                type="button"
                                className={ui.booster}
                                data-armed={armed || undefined}
                                data-poor={(poor && !armed) || undefined}
                                disabled={locked || armed || !!armedBooster || cooling || poor || !!block || outOfBets}
                                onClick={() => buyBooster(k)}
                                {...hover(block ? `${b.label}: ${b.text} ${block}.` : `${b.label}: ${b.text} Costs ${fmtShort(price)} points, gets pricier with every buy.`)}
                            >
                                <span className={ui.booster_icon}>{b.icon}</span>
                                <span className={ui.booster_text}>
                                    <b>{b.label}</b>
                                    <small>{line}</small>
                                </span>
                            </button>
                        );
                    })}
                </div>
            </div>
            <div className={ui.kit_group}>
                <span className={ui.section_label}>
                    Twists
                    <em className={ui.kit_note}>{twistIn === null ? "All set" : `Next in ${twistIn}`}</em>
                </span>
                <div className={ui.twist_slots} data-four={slots > 3 || undefined}>
                    {Array.from({ length: slots }, (_, i) => {
                        const key = modifiers[i];
                        const m = key ? twistOf(key, g.rules) : null;
                        return (
                            <span
                                key={i}
                                className={ui.twist_slot}
                                data-on={m ? "" : undefined}
                                {...hover(m ? `${m.label}: ${m.text}` : `Every ${twistEveryOf(runPerks)} bets you pick 1 of ${twistChoicesOf(runPerks)} twists for this run.`)}
                            >
                                <span className={ui.twist_slot_icon}>{m ? m.icon : "?"}</span>
                                <small>{m ? m.label : "Empty"}</small>
                            </span>
                        );
                    })}
                </div>
            </div>
            <span className={ui.kit_hint}>{hint ?? idleHint}</span>
        </div>
    );
};

export const TwistOffer = ({ g }) => {
    const { modifierOffer, chooseModifier, modifiers, runPerks, directorUsed, swapModifierOffer } = g;
    const [offer, setOffer] = useState(modifierOffer);
    if (modifierOffer && modifierOffer !== offer) setOffer(modifierOffer);
    const canSwap = !!runPerks?.gDirector && !directorUsed;
    useEffect(() => lockPageScroll(), []);
    return (
        <motion.div
            className={ui.twist_overlay}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
        >
            <motion.div
                className={ui.twist_card}
                initial={{ opacity: 0, y: 24, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 16, scale: 0.97 }}
                transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            >
                <span className={ui.kicker}>
                    Twist {modifiers.length + 1} of {twistMaxOf(runPerks)}
                </span>
                <h3 className={ui.twist_title}>Pick a twist for this run</h3>
                <p className={ui.twist_text}>It stays until the run ends. You can&apos;t bet before you pick one.</p>
                <div className={ui.twist_choices} data-four={(offer ?? []).length > 3 || undefined}>
                    {(offer ?? []).map((key, i) => {
                        const m = twistOf(key, g.rules);
                        return (
                            <motion.button
                                data-own-motion=""
                                key={`${directorUsed ? "b" : "a"}-${key}`}
                                type="button"
                                className={ui.twist_choice}
                                onClick={() => chooseModifier(key)}
                                initial={{ opacity: 0, y: 16 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.12 + i * 0.08, duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                            >
                                <span className={ui.twist_choice_icon}>{m.icon}</span>
                                <b>{m.label}</b>
                                <span>{m.text}</span>
                            </motion.button>
                        );
                    })}
                </div>
                {runPerks?.gDirector ? (
                    <button type="button" className={ui.twist_swap} disabled={!canSwap} onClick={swapModifierOffer}>
                        {canSwap ? "🎬 Director's Cut: swap these twists" : "🎬 Director's Cut used for this run"}
                    </button>
                ) : null}
            </motion.div>
        </motion.div>
    );
};
