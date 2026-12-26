import { memo, useEffect, useRef, useState } from "react";
import IconImage from "../../../components/EpicTrophyIcon/IconImage.jsx";
import { IconFinish } from "../../../components/EpicTrophyIcon/trophyImages.js";
import { EwcTrophy } from "../components/Trophies.jsx";
import { DUST_FINISH, SPIDER_ICON, webIconOf } from "./roomIcons.js";
import { careIdOf, hashOf } from "./trophyCare.js";
import { titleOf } from "./roomItems.js";
import { WEB_BOX, weaveWebs } from "./webWeaver.js";
import css from "./TrophyRoom.module.css";

export const ItemIcon = ({ item, size, highlightShard = null, engraved = false }) => {
    const { Icon } = item.def;
    if (item.ewc) return <EwcTrophy size={size} keyColor={item.ewc.keyColor} shardColors={item.ewc.shardColors} motto={engraved ? item.ewc.motto : undefined} highlightShard={highlightShard} />;
    return <Icon size={size} number={item.record?.number} record={item.record} />;
};

const webInfoOf = (box) => {
    const img = box?.parentElement?.querySelector("img[data-icon]");
    if (!img?.offsetHeight) return null;
    const pad = Number(img.dataset.icon) || 0;
    return { look: img.dataset.look, src: img.src, pad, ratio: (img.offsetWidth / img.offsetHeight) * (1 + pad * 2) - pad * 2 };
};

export const Cobwebs = ({ item, web, size, info = null }) => {
    const boxRef = useRef(null);
    const [woven, setWoven] = useState(null);
    const hanging = item.kind === "medal";

    useEffect(() => {
        const about = web ? info ?? webInfoOf(boxRef.current) : null;
        if (!about) return undefined;
        let alive = true;
        weaveWebs(careIdOf(item), { ...about, hanging }).then(
            (next) => alive && setWoven(next),
            () => {},
        );
        return () => {
            alive = false;
        };
    }, [item, web, info, hanging]);

    if (!web) return null;
    const thick = Math.round(55 * (13 / size) ** 0.55) / 100;
    const { side, top, bottom } = WEB_BOX;
    const tall = 1 + top + bottom;
    return (
        <span ref={boxRef} className={css.webs} data-web="" aria-hidden="true">
            {woven?.drawn.length ? (
                <span className={css.web} style={{ left: `${-side * size}em`, top: `${-top * size}em` }}>
                    <IconImage icon={webIconOf(woven, web > 1 ? 2 : 1, thick)} ratio={(woven.width / woven.height + side * 2) / tall} size={`${tall * size}em`} />
                </span>
            ) : null}
        </span>
    );
};

const Spider = ({ hash }) => (
    <span className={css.spider} data-web="" style={{ "--side": hash % 2 ? 1 : -1, "--late": `${-(hash % 40) / 10}s` }} aria-hidden="true">
        <span className={css.spider_swing}>
            <span className={css.spider_thread} />
            <IconImage icon={SPIDER_ICON} ratio={1} size="3.4em" />
        </span>
    </span>
);

export const RoomItem = memo(function RoomItem({ item, size, dusty, web, focused, held, onOpen, className = "" }) {
    const hash = hashOf(careIdOf(item));
    return (
        <button
            type="button"
            className={`${css.item} ${className}`}
            data-item={item.id}
            data-stop=""
            data-focus={focused || undefined}
            data-held={held || undefined}
            data-dusty={dusty || undefined}
            onClick={(e) => onOpen(item, e.currentTarget)}
            title={titleOf(item)}
            style={{ "--h": size }}
        >
            <span className={css.item_glow} aria-hidden="true" />
            <span className={css.item_shadow} aria-hidden="true" />
            <span className={css.item_body} data-body="">
                <IconFinish.Provider value={dusty ? DUST_FINISH : null}>
                    <ItemIcon item={item} size={`${size}em`} />
                </IconFinish.Provider>
                <Cobwebs item={item} web={web} size={size} />
            </span>
            {web > 2 && hash % 5 < 3 ? <Spider hash={hash} /> : null}
        </button>
    );
});

const swayOf = (el, push, delay = 0) => {
    const base = Number(el.dataset.swing) || 0;
    const frames = Array.from({ length: 25 }, (_, i) => {
        const t = i / 24;
        return { transform: `rotate(${(base + push * Math.sin(t * Math.PI * 6) * Math.exp(-3.4 * t)).toFixed(2)}deg)` };
    });
    el.getAnimations().forEach((animation) => animation.id === "sway" && animation.cancel());
    el.animate(frames, { id: "sway", duration: 2600, delay, easing: "linear" });
};

const swingMedals = (e) => {
    const slot = e.currentTarget;
    const push = Math.max(-17, Math.min(17, (e.movementX || (Math.random() < 0.5 ? -4 : 4)) * 1.6));
    const strong = Math.abs(push) < 6 ? 6 * Math.sign(push || 1) : push;
    [
        [slot, -strong, 0],
        [slot.previousElementSibling, -strong * 0.3, 70],
        [slot.nextElementSibling, -strong * 0.3, 70],
    ].forEach(([target, force, delay]) => {
        const body = target?.querySelector("[data-swing]");
        if (body) swayOf(body, force, delay);
    });
};

export const HangingMedal = memo(function HangingMedal({ item, dusty, web, focused, held, onOpen }) {
    const hash = hashOf(careIdOf(item));
    const swing = ((hash % 9) - 4) * 0.9;
    return (
        <button
            type="button"
            className={css.medal}
            data-item={item.id}
            data-stop=""
            data-focus={focused || undefined}
            data-held={held || undefined}
            data-dusty={dusty || undefined}
            onPointerEnter={swingMedals}
            onClick={(e) => onOpen(item, e.currentTarget)}
            title={titleOf(item)}
        >
            <span className={css.medal_body} data-body="" data-swing={swing} style={{ transform: `rotate(${swing}deg)` }}>
                <span className={css.item_glow} aria-hidden="true" />
                <IconFinish.Provider value={dusty ? DUST_FINISH : null}>
                    <ItemIcon item={item} size="10.4em" />
                </IconFinish.Provider>
                <Cobwebs item={item} web={web} size={10.4} />
            </span>
            <span className={css.hook} aria-hidden="true" />
        </button>
    );
});
