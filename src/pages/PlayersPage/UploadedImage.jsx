import { useState } from "react";
import { stillPath } from "./uploads.js";
import css from "./UploadedImage.module.css";

export function UploadedImage({ src, still = false, className, children }) {
    const [gone, setGone] = useState(false);
    if (gone) return children;
    return (
        <picture className={css.wrap}>
            {still ? null : <source media="(prefers-reduced-motion: reduce)" srcSet={stillPath(src)} />}
            <img src={still ? stillPath(src) : src} alt="" className={className} draggable={false} decoding="async" loading={still ? "lazy" : undefined} onError={() => setGone(true)} />
        </picture>
    );
}
