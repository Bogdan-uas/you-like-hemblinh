import { memo, useEffect, useState } from "react";
import { RoomItem } from "./RoomItem.jsx";
import { chunk, matchesFocus, periodOf } from "./roomItems.js";
import css from "./TrophyRoom.module.css";

export const RoomLamp = ({ x, y }) => (
    <span className={css.lamp} style={{ "--x": x, "--y": y }} aria-hidden="true">
        <span className={css.lamp_light} />
        <span className={css.lamp_arm} />
        <span className={css.lamp_shade} />
    </span>
);

const LEAVES = ["left", "right"];

export const RoomCabinet = memo(function RoomCabinet({ items, numeral, middle, shape, state, focus, away, onOpen }) {
    const invited = focus != null && items.some((item) => matchesFocus(item, focus));
    const [open, setOpen] = useState(false);

    useEffect(() => {
        if (!invited) return undefined;
        const timer = setTimeout(() => setOpen(true), 900);
        return () => clearTimeout(timer);
    }, [invited]);

    const label = `${open ? "Close" : "Open"} cabinet ${numeral}`;
    return (
        <div className={css.cabinet} data-open={open || undefined}>
            <span className={css.cabinet_crown}>
                <span className={css.cabinet_plate}>
                    {numeral} <span>{periodOf(items)}</span>
                </span>
            </span>
            <span className={css.cabinet_foot} aria-hidden="true" />
            <div className={css.cabinet_inside} inert={!open}>
                {chunk([...items, ...Array(shape.shelves * shape.row - items.length).fill(null)], shape.row).map((row, r) => (
                    <div key={r} className={css.shelf_row}>
                        {row.map((item, k) => {
                            if (!item) return <span key={`free-${k}`} className={css.slot} />;
                            const { dusty, web } = state.get(item.id);
                            return (
                                <span key={item.id} className={css.slot}>
                                    <RoomItem item={item} size={item.key === "ewcWins" ? 12 : 13} dusty={dusty} web={web} focused={matchesFocus(item, focus)} held={away === item.id} onOpen={onOpen} />
                                </span>
                            );
                        })}
                        <span className={css.shelf} aria-hidden="true" />
                    </div>
                ))}
            </div>
            <div className={css.cabinet_doors} data-no-press="">
                {LEAVES.map((side, i) => (
                    <button key={side} type="button" className={css.leaf} data-side={side} data-stop={i ? undefined : ""} tabIndex={i ? -1 : 0} onClick={() => setOpen((now) => !now)} title={label} aria-label={label} aria-expanded={open}>
                        <span className={css.leaf_glass}>
                            <span className={css.glare} data-glare={middle + (i ? 13 : -13)} />
                        </span>
                        <span className={css.leaf_handle} />
                    </button>
                ))}
            </div>
        </div>
    );
});
