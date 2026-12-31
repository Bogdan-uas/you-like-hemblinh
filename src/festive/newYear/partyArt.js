import { TAU, bake, mix } from "../../pages/SpecialModePage/progress/shows/paint.js";
import { drawTeamLogo } from "../../teamLogos/drawTeamLogo.js";
import { LOOKS } from "../../teamLogos/looks.js";

const fill = (g, color, ...paths) => {
    g.fillStyle = color;
    paths.forEach((path) => g.fill(new Path2D(path)));
};

const line = (g, color, wide, ...paths) => {
    g.strokeStyle = color;
    g.lineWidth = wide;
    g.lineCap = "round";
    g.lineJoin = "round";
    paths.forEach((path) => g.stroke(new Path2D(path)));
};

const oval = (g, color, x, y, rx, ry = rx) => {
    g.fillStyle = color;
    g.beginPath();
    g.ellipse(x, y, rx, ry, 0, 0, TAU);
    g.fill();
};

const star = (g, color, x, y, r) => {
    g.fillStyle = color;
    g.beginPath();
    for (let i = 0; i < 10; i += 1) {
        const a = (Math.PI / 5) * i - Math.PI / 2;
        const far = i % 2 ? r * 0.45 : r;
        g.lineTo(x + Math.cos(a) * far, y + Math.sin(a) * far);
    }
    g.fill();
};

const down = (g, y0, y1, ...stops) => {
    const paint = g.createLinearGradient(0, y0, 0, y1);
    stops.forEach((color, i) => paint.addColorStop(i / (stops.length - 1), color));
    return paint;
};

export const part = ([left, top, right, bottom], [px, py], grow, scale, draw) => {
    const sprite = bake((right - left) * grow, (bottom - top) * grow, scale, (g) => {
        g.scale(grow, grow);
        g.translate(-left, -top);
        draw(g);
    });
    return { image: sprite.image, x: (left - px) * grow, y: (top - py) * grow, w: sprite.width, h: sprite.height };
};

export const put = (g, sprite, x, y, angle = 0, sx = 1, sy = 1) => {
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    g.save();
    g.transform(cos * sx, sin * sx, -sin * sy, cos * sy, x, y);
    g.drawImage(sprite.image, sprite.x, sprite.y, sprite.w, sprite.h);
    g.restore();
};

export const shadowOf = (scale) =>
    part([-40, -12, 40, 12], [0, 0], 1, scale, (g) => {
        g.scale(1, 0.3);
        const paint = g.createRadialGradient(0, 0, 4, 0, 0, 40);
        paint.addColorStop(0, "rgba(28,38,92,0.55)");
        paint.addColorStop(0.55, "rgba(28,38,92,0.32)");
        paint.addColorStop(1, "rgba(28,38,92,0)");
        g.fillStyle = paint;
        g.fillRect(-40, -40, 80, 80);
    });

const HATS = [["#ff4d86", "#ffe08a"], ["#7a55d0", "#8df0ff"], ["#ffb52e", "#e2333f"], ["#28b485", "#fff3c4"], ["#2f8fe8", "#ffffff"], ["#e2333f", "#ffffff"]];

export const coneOn = (g, x, y, wide, tall, angle, [main, second]) => {
    g.save();
    g.translate(x, y);
    g.rotate(angle);
    const cone = new Path2D(`M${-wide / 2} 0 Q0 ${wide * 0.2} ${wide / 2} 0 L${wide * 0.05} ${-tall} Q0 ${-tall * 1.05} ${-wide * 0.05} ${-tall} Z`);
    g.fillStyle = main;
    g.fill(cone);
    g.save();
    g.clip(cone);
    g.strokeStyle = second;
    g.lineWidth = tall * 0.13;
    for (let i = 0; i < 4; i += 1) {
        const at = -tall * (i * 0.32 - 0.05);
        g.beginPath();
        g.moveTo(-wide, at + tall * 0.14);
        g.lineTo(wide, at - tall * 0.2);
        g.stroke();
    }
    g.fillStyle = "rgba(20,10,50,0.2)";
    g.fillRect(wide * 0.12, -tall * 1.1, wide, tall * 1.4);
    g.restore();
    for (let i = 0; i < 9; i += 1) oval(g, "#ffffff", Math.cos(i * 0.7) * tall * 0.05, -tall + Math.sin(i * 0.7) * tall * 0.05, tall * 0.075);
    oval(g, second, 0, -tall, tall * 0.085);
    g.restore();
};

const lightOf = (hex) => {
    const n = parseInt(hex.slice(1), 16);
    return (n >> 16) * 0.3 + ((n >> 8) & 255) * 0.59 + (n & 255) * 0.11;
};

const NIGHT = "#0b0a1e";
const CLOTH = "M-29 -14 Q0 -11 29 -14 L29 25 L0 31 L-29 25 Z";
const PATTERNS = [
    ["M-29 6 L29 -16 L29 2 L-29 24 Z"],
    ["M-29 -16 L-16 -16 L-16 32 L-29 32 Z", "M16 -16 L29 -16 L29 32 L16 32 Z"],
    ["M0 -16 L29 -16 L29 32 L0 32 Z"],
    ["M-29 12 L0 24 L29 12 L29 32 L-29 32 Z"],
    ["M-29 -16 L-6 -16 L-29 14 Z", "M29 32 L6 32 L29 2 Z"],
    ["M-29 -16 L29 -16 L29 -5 L-29 -5 Z", "M-29 18 L29 18 L29 32 L-29 32 Z"],
];

export const bannerOf = (color, name, i, r, scale) => {
    const { on } = LOOKS[name];
    const own = on === color;
    const light = lightOf(on);
    const ink = mix(color, NIGHT, lightOf(color) < 40 ? 0.55 : 0.84);
    const second = own ? mix(on, light < 60 ? "#ffffff" : NIGHT, light < 60 ? 0.12 : 0.16) : mix(on, color, light < 60 ? 0.14 : 0.1);
    return part([-32, -18, 32, 34], [0, 0], r / 30, scale, (g) => {
        const cloth = new Path2D(CLOTH);
        g.lineJoin = "round";
        g.lineWidth = 4;
        g.strokeStyle = ink;
        g.stroke(cloth);
        g.save();
        g.clip(cloth);
        fill(g, on, CLOTH);
        fill(g, second, ...PATTERNS[i % PATTERNS.length]);
        g.fillStyle = down(g, -14, 31, "rgba(255,255,255,0.14)", "rgba(255,255,255,0)", "rgba(8,6,30,0.16)");
        g.fillRect(-32, -18, 64, 52);
        if (!own) {
            g.lineWidth = 6;
            g.strokeStyle = color;
            g.stroke(cloth);
        }
        g.restore();
        g.save();
        g.translate(0, 6.4);
        drawTeamLogo(g, name, own ? 36 : 34);
        g.restore();
    });
};

const PANTS = "#1a1c33";
const TORSO = "M-9.4 -29 Q0 -34 9.4 -29 L8 1 L-8 1 Z";
const POSES = {
    calm: ["M-8.6 -27 L-11.4 -13 L-6 -5", "M8.6 -27 L11.4 -13 L6 -5"],
    up: ["M-8.4 -27.4 L-13.6 -38 L-10.6 -50", "M8.4 -27.4 L13.6 -38 L10.6 -50"],
    fist: ["M-8.6 -27 L-11.4 -13 L-6 -5", "M8.4 -27.4 L13.4 -38.6 L8.8 -50"],
};

export const playersOf = (color, r, scale) => {
    const light = lightOf(color);
    const ink = mix(color, NIGHT, light < 40 ? 0.55 : 0.8);
    const trim = light > 150 ? mix(color, NIGHT, 0.62) : "#ffffff";
    const dark = light < 60 ? mix(color, "#ffffff", 0.2) : mix(color, NIGHT, 0.3);
    return Object.fromEntries(
        Object.entries(POSES).map(([pose, arms]) => [
            pose,
            part([-19, -57, 19, 32], [0, 0], r / 30, scale, (g) => {
                fill(g, PANTS, "M-7.4 0 L7.4 0 L7 30 L1.4 30 L0 8 L-1.4 30 L-7 30 Z");
                line(g, ink, 8.4, ...arms);
                line(g, ink, 2.6, TORSO);
                line(g, SKIN[1], 4.4, ...arms);
                arms.forEach((arm) => {
                    const [from, to] = arm.slice(1).split(" L");
                    line(g, dark, 6, `M${from} L${to}`);
                });
                fill(g, color, TORSO);
                fill(g, dark, "M-9.4 -29 L-6.4 -30.4 L-5.6 1 L-8 1 Z", "M9.4 -29 L6.4 -30.4 L5.6 1 L8 1 Z");
                fill(g, trim, "M-4.4 -31.4 L0 -25.4 L4.4 -31.4 L2.6 -32 L0 -28.4 L-2.6 -32 Z");
            }),
        ]),
    );
};

const SKIN = ["#f3cfae", "#dca37c", "#b57749", "#7d4a2c", "#f6d9c0"];
const HAIR = ["#2a1c18", "#5b3a22", "#c9994f", "#14131c", "#8a3b22", "#3a3a48"];
const CUTS = [
    "M-6.6 -39 Q-8 -49 0 -49.4 Q8 -49 6.6 -39 Q5.6 -43.6 2 -44.4 Q-3 -43 -6.6 -39 Z",
    "M-6.8 -38 Q-8.4 -47 -2 -50 Q7 -51.4 7 -39 L5.6 -43 L-1 -45.6 L-5.4 -42.6 Z",
    "M-7 -33 Q-9 -49.6 0 -49.8 Q9 -49.6 7 -33 L5.4 -34 Q6.4 -43 0 -44.6 Q-6.4 -43 -5.4 -34 Z",
    "M-6.4 -41 Q-6 -48.6 0 -48.6 Q6 -48.6 6.4 -41 Q0 -44.6 -6.4 -41 Z",
];

export const headsOf = (r, scale) =>
    Array.from({ length: 10 }, (_, i) =>
        part([-12, -54, 12, -28], [0, 0], r / 30, scale, (g) => {
            const skin = SKIN[(i * 3) % SKIN.length];
            fill(g, mix(skin, "#3a1a10", 0.25), "M-2.6 -35 L2.6 -35 L2.6 -29.6 L0 -28.4 L-2.6 -29.6 Z");
            g.fillStyle = "#17142c";
            g.beginPath();
            g.ellipse(0, -40.6, 7.6, 8.6, 0, 0, TAU);
            g.fill();
            oval(g, skin, 0, -40.4, 6, 7);
            fill(g, "rgba(60,20,20,0.16)", "M1 -47.4 Q6 -46.6 6 -40.4 Q6 -34 1 -33.4 Q4 -40 1 -47.4 Z");
            fill(g, HAIR[(i * 5 + 1) % HAIR.length], CUTS[i % CUTS.length]);
            if (i % 3) return;
            line(g, "#17142c", 2.2, "M-7 -40 Q-7.6 -50.4 0 -50.4 Q7.6 -50.4 7 -40");
            fill(g, "#17142c", "M-9.4 -43 h4 v7 h-4 Z", "M5.4 -43 h4 v7 h-4 Z");
            line(g, "#17142c", 1.4, "M-7 -37 Q-6 -33.6 -2.4 -34.4");
        }),
    );

const ROBE = "#3b2f7a";
const ROBE_DARK = "#2a2160";
const GOLD = "#e8c36a";
const TINSEL = ["#ffd257", "#ff5d8f", "#fff3c4", "#5fd4ff"];

const wendelHead = (g, mood) => {
    fill(g, "#e0ad86", "M584 282 h32 v40 h-32 Z");
    oval(g, "#efc29a", 541, 240, 11, 16);
    oval(g, "#efc29a", 659, 240, 11, 16);
    oval(g, "#f2c7a1", 600, 230, 58, 64);
    fill(g, "#ebe7df", "M542 196 Q528 240 548 290 Q544 250 556 226 Z M658 196 Q672 240 652 290 Q656 250 644 226 Z");
    oval(g, "rgba(232,144,126,0.5)", 564, 262, 12, 7);
    oval(g, "rgba(232,144,126,0.5)", 636, 262, 12, 7);
    fill(g, "#f1ede6", "M548 248 C536 300, 548 360, 572 410 C584 436, 594 452, 600 466 C606 452, 616 436, 628 410 C652 360, 664 300, 652 248 C632 282, 568 282, 548 248 Z");
    line(g, "#d6d0c4", 2.5, "M572 300 Q584 350 596 420 M628 300 Q616 350 604 420 M560 290 Q566 330 580 370 M640 290 Q634 330 620 370 M600 306 L600 440");
    fill(g, down(g, 396, 407, "#ffe39a", "#c48a1f"), "M592 396 h16 q4 0 4 4 v3 q0 4 -4 4 h-16 q-4 0 -4 -4 v-3 q0 -4 4 -4 Z");
    if (mood === "wait") oval(g, "#5a2424", 600, 289, 11, 3.4);
    else {
        oval(g, "#5a2424", 600, 292, mood === "happy" ? 16 : 12, mood === "happy" ? 13 : 9);
        oval(g, "#e0707c", 600, mood === "happy" ? 299 : 296, 8, 4.4);
    }
    fill(g, "#f7f4ee", "M600 272 Q584 268 568 278 Q556 286 548 276 Q560 262 584 264 Q594 264 600 270 Q606 264 616 264 Q640 262 652 276 Q644 286 632 278 Q616 268 600 272 Z");
    oval(g, "#e7a982", 600, 252, 13, 16);
    if (mood === "happy") line(g, "#2a1a12", 4, "M568 230 Q577 218 586 230", "M614 230 Q623 218 632 230");
    else
        [577, 623].forEach((x) => {
            oval(g, "#2a1a12", x, 225, 6.5);
            oval(g, "#ffffff", x + 1.6, 222, 2.2);
        });
    fill(g, "#f1ede6", "M556 210 Q568 194 594 204 Q576 202 560 216 Z", "M644 210 Q632 194 606 204 Q624 202 640 216 Z");
    ["M561 228 A16 14 0 0 0 593 228 Z", "M607 228 A16 14 0 0 0 639 228 Z"].forEach((lens) => {
        fill(g, "rgba(255,255,255,0.14)", lens);
        line(g, "#c99a3a", 3, lens);
    });
    line(g, "#c99a3a", 2.5, "M593 229 Q600 224 607 229 M561 228 L546 222 M639 228 L654 222");
    fill(g, "#2c2566", "M530 184 C 548 150, 572 112, 598 82 C 610 68, 626 62, 640 64 C 646 100, 656 150, 672 184 Z");
    fill(g, "#1d1848", "M598 82 C 610 68, 626 62, 640 64 C 642 90, 646 120, 652 150 C 640 120, 620 96, 598 82 Z");
    fill(g, down(g, 164, 186, "#ffe39a", "#c48a1f"), "M534 176 C 580 164, 624 164, 668 176 L 671 186 C 626 174, 578 174, 531 186 Z");
    fill(g, "#ffe39a", "M594 152 a11 11 0 1 0 8 -18 a8.5 8.5 0 1 1 -8 18 z");
    star(g, GOLD, 566, 146, 6);
    star(g, GOLD, 628, 110, 5);
    star(g, GOLD, 644, 156, 5);
    fill(g, "#2c2566", "M626 64 C 650 60, 676 76, 694 104 C 700 114, 704 122, 706 128 C 694 116, 676 104, 652 104 C 646 92, 640 78, 626 64 Z");
    star(g, "#ffe39a", 706, 132, 9);
    oval(g, "#1d1848", 600, 186, 98, 13);
    oval(g, "#2c2566", 600, 183, 92, 9);
};

const wendelBody = (g) => {
    fill(g, down(g, 460, 670, ROBE, "#2b2263"), "M462 469 L444 670 L756 670 L738 469 Z");
    fill(g, ROBE_DARK, "M462 469 L444 670 L492 670 L500 469 Z M738 469 L756 670 L708 670 L700 469 Z");
    fill(g, ROBE, "M462 470 L472 380 Q484 330 540 316 L660 316 Q716 330 728 380 L738 470 Z");
    fill(g, ROBE_DARK, "M462 470 L472 380 Q478 356 494 342 L500 470 Z M738 470 L728 380 Q722 356 706 342 L700 470 Z");
    line(g, GOLD, 3, "M600 330 L600 670");
    fill(g, ROBE_DARK, "M484 346 Q540 302 600 318 Q660 302 716 346 Q700 374 660 370 Q600 386 540 370 Q500 374 484 346 Z");
    [[512, 410, 7], [690, 404, 6], [530, 520, 6], [672, 556, 7], [540, 610, 5]].forEach(([x, y, r]) => star(g, GOLD, x, y, r));
    for (let i = 0; i <= 26; i += 1) {
        const p = i / 26;
        const x = 484 + p * 232;
        const y = 347 + Math.sin(p * Math.PI) * 28;
        for (let k = 0; k < 7; k += 1) {
            const a = (k / 7) * TAU + i * 0.9;
            line(g, TINSEL[(i + k) % TINSEL.length], 3.2, `M${x} ${y} L${x + Math.cos(a) * 13} ${y + Math.sin(a) * 13}`);
        }
    }
};

const wendelArm = (g) => {
    fill(g, down(g, 344, 460, "#463991", ROBE), "M690 344 Q716 334 730 366 Q750 404 752 466 L678 466 Q684 410 676 366 Q678 350 690 344 Z");
    fill(g, ROBE_DARK, "M724 356 Q744 396 746 452 L730 452 Q730 396 712 354 Z");
    fill(g, GOLD, "M752 452 L678 452 L678 466 L752 466 Z");
    oval(g, "#efc29a", 714, 469, 16);
};

const glass = (g) => {
    line(g, "rgba(235,245,255,0.95)", 3, "M0 26 L0 58", "M-12 60 L12 60");
    fill(g, "rgba(225,240,255,0.34)", "M-13 -34 L13 -34 Q14 20 0 27 Q-14 20 -13 -34 Z");
    fill(g, down(g, -18, 26, "#ffe487", "#f0a531"), "M-12.4 -18 L12.4 -18 Q12 18 0 25 Q-12 18 -12.4 -18 Z");
    oval(g, "#fff8dd", 0, -18, 12.4, 3);
    [[-5, -6, 1.8], [3, 4, 1.5], [5, -10, 1.6], [-2, 13, 1.3]].forEach(([x, y, r]) => oval(g, "rgba(255,255,255,0.85)", x, y, r));
    line(g, "rgba(255,255,255,0.9)", 2, "M-9 -30 L-8.4 4");
    line(g, "rgba(255,255,255,0.75)", 1.6, "M-13 -34 L13 -34 Q14 20 0 27 Q-14 20 -13 -34 Z");
};

const staff = (g) => {
    line(g, "#4a2c18", 13, "M0 190 L0 -98");
    line(g, "#8a5a34", 7, "M-1 190 L-1 -98");
    line(g, "#5a3820", 7, "M0 -96 Q-24 -108 -20 -136 Q-16 -160 0 -172 M0 -96 Q24 -108 20 -136 Q16 -156 4 -168");
    fill(g, down(g, -176, -100, "#e8fdff", "#63c9f2", "#4a7fe0"), "M0 -174 L19 -138 L0 -104 L-19 -138 Z");
    line(g, "rgba(255,255,255,0.8)", 1.8, "M0 -174 L0 -104 M-19 -138 L19 -138");
};

export const wendelOf = (tall, scale) => {
    const grow = tall / 600;
    const head = (mood) => part([490, 54, 726, 470], [600, 330], grow, scale, (g) => wendelHead(g, mood));
    return {
        grow,
        body: part([438, 300, 762, 672], [600, 670], grow, scale, wendelBody),
        arm: part([670, 330, 760, 490], [702, 358], grow, scale, wendelArm),
        glass: part([-20, -40, 20, 66], [0, 40], grow * 1.25, scale, glass),
        staff: part([-32, -180, 32, 196], [0, 0], grow, scale, staff),
        wait: head("wait"),
        talk: head("talk"),
        happy: head("happy"),
    };
};

const FUR = "#46424c";
const FUR_LIGHT = "#5a5561";
const FUR_EDGE = "#8f889c";

const catHead = (g, mood) => {
    const shape = "M24 44 L22 12 L42 25 Q50 23 58 25 L78 12 L76 44 Q83 58 72 70 Q50 86 28 70 Q17 58 24 44 Z";
    line(g, FUR_EDGE, 3, shape);
    fill(g, FUR, shape);
    fill(g, "#d98a9a", "M27 35 L27 20 L37 28 Z", "M73 35 L73 20 L63 28 Z");
    oval(g, FUR_LIGHT, 50, 64, 15, 10);
    if (mood === "asleep") line(g, "#d8d2e0", 2.4, "M30 50 Q37 56 44 50", "M56 50 Q63 56 70 50");
    else
        [37, 63].forEach((x) => {
            oval(g, "#d4f06e", x, 49, mood === "shock" ? 10 : 8.6, mood === "shock" ? 11.4 : 9.6);
            oval(g, "#17161a", x, 48.4, mood === "shock" ? 3 : 5.6, mood === "shock" ? 4 : 7);
            oval(g, "#ffffff", x - 2.4, 45, 2.2);
        });
    fill(g, "#e79aaa", "M46.4 59 Q50 57.4 53.6 59 Q52.6 62.6 50 63 Q47.4 62.6 46.4 59 Z");
    if (mood === "shock") oval(g, "#1f1d22", 50, 69, 4.4, 5.4);
    else line(g, "#1f1d22", 1.9, "M50 63 L50 66 M50 66 Q45 71 41.5 67 M50 66 Q55 71 58.5 67");
    line(g, "#c5becb", 1.3, "M30 61 L12 57 M30 64.5 L12 66 M70 61 L88 57 M70 64.5 L88 66");
    coneOn(g, 54, 25, 25, 34, 0.16, HATS[0]);
};

const catBody = (g) => {
    const shape = "M34 72 Q16 98 22 128 Q24 136 50 136 Q76 136 78 128 Q84 98 66 72 Z";
    line(g, FUR_EDGE, 3, shape);
    fill(g, FUR, shape);
    fill(g, FUR_LIGHT, "M40 78 Q50 92 60 78 Q66 106 58 126 L42 126 Q34 106 40 78 Z");
    line(g, "#2e2b33", 1.8, "M34 134 Q30 118 38 108 M66 134 Q70 118 62 108");
    oval(g, FUR_LIGHT, 40, 132, 9, 5.4);
    oval(g, FUR_LIGHT, 60, 132, 9, 5.4);
    line(g, "#7c5cff", 5, "M33 80 Q50 91 67 80");
    oval(g, "#ffd34d", 50, 89, 5.4);
    oval(g, "#a8780f", 50, 91, 1.4);
};

const gift = (g, [x, y, w, h], main, ribbon) => {
    g.fillStyle = main;
    g.beginPath();
    g.roundRect(x, y, w, h, 3);
    g.fill();
    fill(g, "rgba(10,8,40,0.2)", `M${x + w * 0.62} ${y} h${w * 0.38} v${h} h${-w * 0.38} Z`);
    fill(g, ribbon, `M${x + w * 0.42} ${y} h${w * 0.16} v${h} h${-w * 0.16} Z`, `M${x - 4} ${y} h${w + 8} v${h * 0.2} h${-w - 8} Z`);
    fill(g, mix(main, "#ffffff", 0.18), `M${x - 4} ${y} h${w * 0.42 + 4} v${h * 0.2} h${-w * 0.42 - 4} Z`, `M${x + w * 0.58} ${y} h${w * 0.42 + 4} v${h * 0.2} h${-w * 0.42 - 4} Z`);
};

export const catOf = (tall, scale) => {
    const grow = tall / 170;
    const head = (mood) => part([8, -16, 94, 82], [50, 78], grow, scale, (g) => catHead(g, mood));
    return {
        grow,
        body: part([14, 66, 86, 140], [50, 136], grow, scale, catBody),
        tail: part([-8, -50, 40, 10], [0, 0], grow, scale, (g) => {
            line(g, FUR_EDGE, 13, "M0 0 Q28 2 26 -18 Q24 -32 32 -42");
            line(g, FUR, 10, "M0 0 Q28 2 26 -18 Q24 -32 32 -42");
        }),
        gifts: part([-66, -58, 66, 4], [0, 0], grow, scale, (g) => {
            gift(g, [-58, -40, 48, 42], "#e2435c", "#ffe08a");
            gift(g, [8, -34, 50, 36], "#2c9d78", "#fff3c4");
            gift(g, [-34, -54, 68, 56], "#6b4bd0", "#ffd257");
        }),
        asleep: head("asleep"),
        shock: head("shock"),
        happy: head("happy"),
    };
};

export const owlOf = (tall, scale) => {
    const grow = tall / 60;
    return {
        grow,
        body: part([-24, -42, 24, 30], [0, 0], grow, scale, (g) => {
            oval(g, "#7a5a3a", 0, 0, 17, 22);
            oval(g, "#d6b88c", 0, 7, 10.5, 13);
            fill(g, "#7a5a3a", "M-16 -14 l1 -12 l10 7 Z", "M16 -14 l-1 -12 l-10 7 Z");
            [-7, 7].forEach((x) => {
                oval(g, "#ffd34d", x, -9, 7);
                oval(g, "#1a1208", x, -9, 3.6);
                oval(g, "#ffffff", x - 1.2, -10.6, 1.3);
            });
            fill(g, "#e0a23a", "M-3.4 -3 L0 4 L3.4 -3 Z");
            line(g, "#e0a23a", 2.4, "M-7 22 L-7 27 M7 22 L7 27");
            coneOn(g, 0, -19, 15, 20, 0.1, HATS[3]);
        }),
        wing: part([-4, -14, 40, 16], [0, 0], grow, scale, (g) => {
            fill(g, "#6a4c30", "M0 -6 Q20 -16 38 -4 Q34 2 28 3 Q26 9 18 9 Q12 14 0 9 Z");
            line(g, "#a78559", 2, "M10 -3 Q22 -7 32 -3 M8 3 Q16 1 24 3");
        }),
    };
};

export const buttonOf = (tall, text, scale) => {
    const probe = bake(1, 1, 1, () => {}).g;
    const font = "800 20px system-ui, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif";
    probe.font = font;
    const half = probe.measureText(text).width / 2 + 20;
    const grow = tall / 40;
    return part([-half - 6, -66, half + 6, 26], [0, 20], grow, scale, (g) => {
        g.fillStyle = "#a81f2b";
        g.beginPath();
        g.roundRect(-half, -16, half * 2, 40, 12);
        g.fill();
        g.fillStyle = down(g, -20, 20, "#ff7075", "#f0383f");
        g.beginPath();
        g.roundRect(-half, -20, half * 2, 40, 12);
        g.fill();
        g.strokeStyle = "rgba(255,255,255,0.45)";
        g.lineWidth = 1.6;
        g.stroke();
        g.font = font;
        g.textAlign = "center";
        g.textBaseline = "middle";
        g.fillStyle = "#ffffff";
        g.fillText(text, 0, 1);
        coneOn(g, half - 22, -18, 27, 37, 0.2, HATS[4]);
    });
};

export const letterOf = (size, scale) =>
    part([-14, -14, 14, 14], [0, 0], size / 20, scale, (g) => {
        g.font = "800 24px Georgia, serif";
        g.textAlign = "center";
        g.textBaseline = "middle";
        g.fillStyle = "#eef0ff";
        g.fillText("z", 0, 0);
    });

export const tagOf = (text, color, size, scale) => {
    const probe = bake(1, 1, 1, () => {}).g;
    const font = "800 20px system-ui, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif";
    probe.font = font;
    const half = (probe.measureText(text).width + 54) / 2;
    return part([-half - 6, -50, half + 6, 6], [0, 0], size / 20, scale, (g) => {
        const pill = new Path2D();
        pill.roundRect(-half, -44, half * 2, 34, 17);
        const tail = new Path2D("M-9 -11 L9 -11 L0 0 Z");
        g.lineJoin = "round";
        g.lineWidth = 5;
        g.strokeStyle = "rgba(16,10,44,0.75)";
        g.stroke(pill);
        g.stroke(tail);
        g.fillStyle = "#ffffff";
        g.fill(pill);
        g.fill(tail);
        oval(g, "rgba(16,10,44,0.45)", -half + 18, -27, 10);
        oval(g, color, -half + 18, -27, 8.6);
        g.font = font;
        g.textBaseline = "middle";
        g.fillStyle = "#241a3c";
        g.fillText(text, -half + 36, -26);
    });
};
