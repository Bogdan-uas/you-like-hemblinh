import { useContext, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { IconEm, IconFinish, IconStage, canBake, pictureOf, stepOf, watchIcon } from "./trophyImages.js";

const pixelsOf = (size, em) => (typeof size === "number" ? size : (parseFloat(size) || 1) * (/px$/.test(size) ? 1 : /rem$/.test(size) ? 16 : em));

const lengthOf = (size, ratio) => (typeof size === "number" ? size * ratio : `calc(${size} * ${ratio.toFixed(4)})`);

const cssOf = (value) => (typeof value === "number" ? `${value}px` : value);

const marginOf = (own, size, pad) => {
    if (!pad) return own;
    const back = cssOf(lengthOf(size, pad));
    return own ? `calc(${cssOf(own)} - ${back})` : typeof size === "number" ? -size * pad : `calc(${size} * ${(-pad).toFixed(4)})`;
};

const Bitmap = ({ icon: [name, draw], ratio, size = "1em", title, style, ...props }) => {
    const { filter, margin = 0, marginTop = margin, marginRight = margin, marginBottom = margin, marginLeft = margin, ...rest } = style ?? {};
    const baked = canBake(filter) && !/\s/.test(margin) ? filter : undefined;
    const finish = useContext(IconFinish);
    const em = useContext(IconEm);
    const ref = useRef(null);
    const padRef = useRef(0);
    const [measured, setMeasured] = useState(0);
    const step = measured || stepOf(pixelsOf(size, em));
    const watch = useRef(null);
    if (watch.current?.key !== `${name}|${baked}|${finish?.name}|${step}`) {
        watch.current = { key: `${name}|${baked}|${finish?.name}|${step}`, subscribe: (listener) => watchIcon(name, draw, baked, finish, step, listener) };
    }
    const picture = useSyncExternalStore(watch.current.subscribe, () => pictureOf(name, draw, baked, finish, step));
    const pad = picture.pad;

    useEffect(() => {
        padRef.current = pad;
    }, [pad]);

    useEffect(() => {
        const height = typeof size === "number" ? 0 : (ref.current?.offsetHeight ?? 0) / (1 + padRef.current * 2);
        setMeasured(height ? stepOf(Math.floor(height)) : 0);
    }, [size]);

    return (
        <img
            ref={ref}
            src={picture.src}
            alt={title ?? ""}
            title={title}
            data-icon={pad}
            data-look={name}
            decoding="sync"
            draggable={false}
            {...props}
            style={{
                display: "inline-block",
                verticalAlign: "middle",
                width: lengthOf(size, ratio + pad * 2),
                maxWidth: "none",
                height: pad ? lengthOf(size, 1 + pad * 2) : size,
                flexShrink: 0,
                transition: "none",
                ...rest,
                marginTop: marginOf(marginTop, size, pad),
                marginRight: marginOf(marginRight, size, pad),
                marginBottom: marginOf(marginBottom, size, pad),
                marginLeft: marginOf(marginLeft, size, pad),
                filter: baked ? picture.filter : filter,
            }}
        />
    );
};

const IconImage = (props) => {
    const stage = useContext(IconStage);
    return stage ? <stage.Sharp stage={stage} {...props} /> : <Bitmap {...props} />;
};

export default IconImage;
