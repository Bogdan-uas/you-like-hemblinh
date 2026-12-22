import { useId } from "react";
import css from "./WendelBust.module.css";

const starPoints = (x, y, r) =>
    Array.from({ length: 10 }, (_, i) => {
        const a = (Math.PI / 5) * i - Math.PI / 2;
        const rr = i % 2 ? r * 0.45 : r;
        return `${(x + Math.cos(a) * rr).toFixed(1)},${(y + Math.sin(a) * rr).toFixed(1)}`;
    }).join(" ");

export default function WendelBust({ mood = "idle", className = "", broom = false, tall = false }) {
    const gold = `wb-gold-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
    return (
        <svg viewBox="440 52 320 420" className={`${css.bust} ${className}`} data-mood={mood} overflow={tall ? "visible" : undefined} aria-hidden="true">
            <defs>
                <linearGradient id={gold} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#ffe39a" />
                    <stop offset="100%" stopColor="#c48a1f" />
                </linearGradient>
            </defs>
            <g className={css.body}>
                {tall ? (
                    <>
                        <path fill="#3b2f7a" d="M462 469 L452 660 L748 660 L738 469 Z" />
                        <path fill="#2a2160" d="M462 469 L452 660 L494 660 L500 469 Z M738 469 L748 660 L706 660 L700 469 Z" />
                        <path d="M600 466 L600 660" stroke="#e8c36a" strokeWidth="3" />
                        <polygon fill="#e8c36a" points={starPoints(530, 520, 5)} />
                        <polygon fill="#e8c36a" points={starPoints(672, 556, 6)} />
                    </>
                ) : null}
                <path fill="#3b2f7a" d="M462 470 L472 380 Q484 330 540 316 L660 316 Q716 330 728 380 L738 470 Z" />
                <path fill="#2a2160" d="M462 470 L472 380 Q478 356 494 342 L500 470 Z M738 470 L728 380 Q722 356 706 342 L700 470 Z" />
                <path d="M600 330 L600 470" stroke="#e8c36a" strokeWidth="3" />
                <path fill="#2a2160" d="M484 346 Q540 302 600 318 Q660 302 716 346 Q700 374 660 370 Q600 386 540 370 Q500 374 484 346 Z" />
                <path d="M484 346 Q500 374 540 370 Q600 386 660 370 Q700 374 716 346" stroke="#e8c36a" strokeWidth="3" fill="none" />
                <polygon fill="#e8c36a" points={starPoints(512, 410, 6)} />
                <polygon fill="#e8c36a" points={starPoints(690, 404, 5)} />
                {broom ? (
                    <g className={css.broom}>
                        <path d="M700 300 L560 468" stroke="#8a5a2b" strokeWidth="9" strokeLinecap="round" />
                        <path d="M566 452 L520 470 L586 470 Z" fill="#d9a441" />
                        <path d="M536 466 L572 456 M546 470 L578 461" stroke="#a87a22" strokeWidth="2" />
                    </g>
                ) : null}
                <g className={css.head}>
                    <rect x="584" y="282" width="32" height="40" fill="#e0ad86" />
                    <ellipse cx="541" cy="240" rx="11" ry="16" fill="#efc29a" />
                    <ellipse cx="659" cy="240" rx="11" ry="16" fill="#efc29a" />
                    <ellipse cx="600" cy="230" rx="58" ry="64" fill="#f2c7a1" />
                    <path d="M542 196 Q528 240 548 290 Q544 250 556 226 Z M658 196 Q672 240 652 290 Q656 250 644 226 Z" fill="#ebe7df" />
                    <ellipse cx="564" cy="262" rx="12" ry="7" fill="#e8907e" opacity="0.4" />
                    <ellipse cx="636" cy="262" rx="12" ry="7" fill="#e8907e" opacity="0.4" />
                    <g>
                        <path d="M548 248 C536 300, 548 360, 572 410 C584 436, 594 452, 600 466 C606 452, 616 436, 628 410 C652 360, 664 300, 652 248 C632 282, 568 282, 548 248 Z" fill="#f1ede6" />
                        <path d="M572 300 Q584 350 596 420 M628 300 Q616 350 604 420 M560 290 Q566 330 580 370 M640 290 Q634 330 620 370 M600 300 L600 440" stroke="#d6d0c4" strokeWidth="2.5" fill="none" />
                        <rect x="588" y="396" width="24" height="11" rx="4" fill={`url(#${gold})`} />
                    </g>
                    <ellipse className={css.mouth} cx="600" cy="290" rx="12" ry="7" fill="#5a2424" />
                    <path d="M600 272 Q584 268 568 278 Q556 286 548 276 Q560 262 584 264 Q594 264 600 270 Q606 264 616 264 Q640 262 652 276 Q644 286 632 278 Q616 268 600 272 Z" fill="#f7f4ee" />
                    <ellipse cx="600" cy="252" rx="13" ry="16" fill="#e7a982" />
                    <g className={css.eyes}>
                        <circle cx="577" cy="226" r="6.5" fill="#2a1a12" />
                        <circle cx="623" cy="226" r="6.5" fill="#2a1a12" />
                        <circle cx="579" cy="223.5" r="2" fill="#fff" />
                        <circle cx="625" cy="223.5" r="2" fill="#fff" />
                    </g>
                    <g className={css.brows}>
                        <path d="M556 210 Q568 194 594 204 Q576 202 560 216 Z" fill="#f1ede6" />
                        <path d="M644 210 Q632 194 606 204 Q624 202 640 216 Z" fill="#f1ede6" />
                    </g>
                    <path d="M561 228 A16 14 0 0 0 593 228 Z" fill="#fff" fillOpacity="0.14" stroke="#c99a3a" strokeWidth="3" strokeLinejoin="round" />
                    <path d="M607 228 A16 14 0 0 0 639 228 Z" fill="#fff" fillOpacity="0.14" stroke="#c99a3a" strokeWidth="3" strokeLinejoin="round" />
                    <path d="M593 229 Q600 224 607 229 M561 228 L546 222 M639 228 L654 222" stroke="#c99a3a" strokeWidth="2.5" fill="none" />
                    <g>
                        <path fill="#2c2566" d="M530 184 C 548 150, 572 112, 598 82 C 610 68, 626 62, 640 64 C 646 100, 656 150, 672 184 Z" />
                        <path fill="#1d1848" d="M598 82 C 610 68, 626 62, 640 64 C 642 90, 646 120, 652 150 C 640 120, 620 96, 598 82 Z" />
                        <path d="M534 176 C 580 164, 624 164, 668 176 L 671 186 C 626 174, 578 174, 531 186 Z" fill={`url(#${gold})`} />
                        <path d="M594 152 a11 11 0 1 0 8 -18 a8.5 8.5 0 1 1 -8 18 z" fill="#ffe39a" />
                        <polygon className={css.hat_star} fill="#e8c36a" points={starPoints(566, 146, 5)} />
                        <polygon className={css.hat_star} style={{ animationDelay: "-1.3s" }} fill="#e8c36a" points={starPoints(644, 156, 4.5)} />
                        <path fill="#2c2566" d="M626 64 C 650 60, 676 76, 694 104 C 700 114, 704 122, 706 128 C 694 116, 676 104, 652 104 C 646 92, 640 78, 626 64 Z" />
                        <polygon fill="#ffe39a" stroke="#c48a1f" strokeWidth="1.2" points={starPoints(706, 132, 7)} />
                        <ellipse fill="#1d1848" cx="600" cy="186" rx="98" ry="13" />
                        <ellipse fill="#2c2566" cx="600" cy="183" rx="92" ry="9" />
                    </g>
                </g>
            </g>
        </svg>
    );
}
