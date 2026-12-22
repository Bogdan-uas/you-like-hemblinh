import { useState } from "react";
// eslint-disable-next-line no-unused-vars
import { AnimatePresence, motion } from "framer-motion";
import { FaCheck, FaRotateLeft } from "react-icons/fa6";
import ui from "../GamblingUi.module.css";
import { fmtShort, fmtX, multTone } from "../logic/look.js";

const RefundSheet = ({ g, onClose }) => {
    const { refundable, refundPickMax, refundsLeft, refundLostBets, refundCost, betLimit, betsLeft } = g;
    const [picked, setPicked] = useState([]);
    const total = refundable.filter((lost) => picked.includes(lost.n)).reduce((sum, lost) => sum + lost.back, 0);
    const full = picked.length >= refundPickMax;
    const cost = refundCost(picked.length);
    const toggle = (n) => setPicked((list) => (list.includes(n) ? list.filter((one) => one !== n) : list.length < refundPickMax ? [...list, n] : list));
    return (
        <motion.div className={ui.refund_sheet} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.22 }}>
            <div className={ui.refund_head}>
                <b>Bulk Refund</b>
                <span>
                    {refundPickMax < Math.min(refundsLeft, refundable.length)
                        ? `Pick up to ${refundPickMax}, so that you still have a bet left to place.`
                        : `Pick up to ${refundPickMax} of your last lost bets.`}
                </span>
            </div>
            <div className={ui.refund_grid}>
                {[...refundable].reverse().map((lost) => {
                    const on = picked.includes(lost.n);
                    return (
                        <button key={lost.n} type="button" className={ui.refund_chip} data-on={on || undefined} aria-pressed={on} disabled={!on && full} onClick={() => toggle(lost.n)}>
                            <span className={ui.refund_tick}>
                                <FaCheck aria-hidden="true" />
                            </span>
                            <b>+{fmtShort(lost.back)}</b>
                            <small>
                                Bet {lost.n} · <i data-tone={multTone(lost.x)}>{fmtX(lost.x)}</i> · −{fmtShort(lost.loss)}
                            </small>
                        </button>
                    );
                })}
            </div>
            <div className={ui.refund_foot}>
                <span className={ui.refund_cost}>
                    {!betLimit ? null : cost ? (
                        <>
                            Uses up <b>{cost === 1 ? "1 bet" : `${cost} bets`}</b> of the {betsLeft} you have left
                        </>
                    ) : picked.length ? (
                        "This refund uses up no bet, the next one will"
                    ) : (
                        "Every 2nd refunded bet uses up 1 more bet"
                    )}
                </span>
                <button type="button" className={ui.refund_cancel} onClick={onClose}>
                    Cancel
                </button>
                <button
                    type="button"
                    className={ui.refund_confirm}
                    disabled={!picked.length}
                    onClick={() => {
                        refundLostBets(picked);
                        onClose();
                    }}
                >
                    Refund +{fmtShort(total)}
                </button>
            </div>
        </motion.div>
    );
};

export const RefundKit = ({ g }) => {
    const { refundMax, refundsLeft, refundable, refundPickMax, refundLocked, bulkRefund, refundLostBets, isButtonLocked } = g;
    const [open, setOpen] = useState(false);
    const locked = refundLocked || isButtonLocked || refundPickMax < 1;
    if (open && locked) setOpen(false);
    if (!refundMax) return null;
    const last = refundable[refundable.length - 1];
    const label = bulkRefund ? "Refund bets" : last && refundsLeft ? `Refund +${fmtShort(last.back)}` : "Refund";
    const note = !refundsLeft ? "None left this run" : `${refundsLeft} of ${refundMax} left`;
    const title = !refundsLeft
        ? "You've used all refunds of this run."
        : !refundable.length
          ? bulkRefund
              ? "You haven't lost a bet to refund yet."
              : "Only your last bet can be refunded, and only if you lost points with it."
          : bulkRefund
            ? refundPickMax
                ? "Pick the lost bets to refund. Every 2nd refunded bet also uses up 1 more bet of the run."
                : "The next refund uses up 1 more bet, and you need at least one left to place."
            : `Take back ${last.back.toLocaleString("en-US")} of the ${last.loss.toLocaleString("en-US")} points your last bet cost.`;
    return (
        <>
            <button
                type="button"
                className={`${ui.booster} ${ui.refund_button}`}
                disabled={locked}
                title={title}
                onClick={() => (bulkRefund ? setOpen(true) : refundLostBets([last.n]))}
            >
                <span className={ui.refund_icon}>
                    <FaRotateLeft aria-hidden="true" />
                </span>
                <span className={ui.booster_text}>
                    <b>{label}</b>
                    <small>{note}</small>
                </span>
            </button>
            <AnimatePresence>{open && !locked ? <RefundSheet key="refund" g={g} onClose={() => setOpen(false)} /> : null}</AnimatePresence>
        </>
    );
};
