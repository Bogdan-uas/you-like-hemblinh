import { useId, useLayoutEffect, useRef, useState } from "react";
// eslint-disable-next-line no-unused-vars
import { motion, useIsPresent } from "framer-motion";
import css from "./Pbs.module.css";

const FLUID_W = 512;
const FLUID_H = 256;
const FLUID_STEP_MS = 15;
const ENTER_MS = 820;
const LEAVE_MS = 620;
const PANEL_ENTER_MS = 460;
const PANEL_LEAVE_MS = 430;
const MAX_DPR = 1.5;
const COIN_EASE = [0.22, 1, 0.36, 1];

const VERTEX = `
attribute vec2 a;
varying vec2 v;
void main() {
    v = vec2(a.x * 0.5 + 0.5, 0.5 - a.y * 0.5);
    gl_Position = vec4(a, 0.0, 1.0);
}`;

const FLUID = `
precision highp float;
varying vec2 v;
uniform float uT;
float h(vec2 p) {
    vec3 q = fract(vec3(p.xyx) * 0.1031);
    q += dot(q, q.yzx + 33.33);
    return fract((q.x + q.y) * q.z);
}
float n(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(h(i), h(i + vec2(1.0, 0.0)), f.x), mix(h(i + vec2(0.0, 1.0)), h(i + vec2(1.0, 1.0)), f.x), f.y);
}
float fbm(vec2 p) {
    float a = 0.5;
    float s = 0.0;
    mat2 m = mat2(1.6, 1.2, -1.2, 1.6);
    for (int i = 0; i < 3; i++) {
        s += a * n(p);
        p = m * p;
        a *= 0.5;
    }
    return s / 0.875;
}
void main() {
    vec2 p = vec2(v.x * 2.0, v.y) * 1.05;
    vec2 q = vec2(fbm(p + vec2(0.0, uT * 0.09)), fbm(p + vec2(5.2, 1.3) - uT * 0.08));
    vec2 r = vec2(fbm(p + 1.9 * q + vec2(1.7, 9.2) + uT * 0.11), fbm(p + 1.9 * q + vec2(8.3, 2.8) - uT * 0.1));
    float f = fbm(p + 2.1 * r) + (n(p * 1.15 + vec2(3.1, 7.7) + uT * 0.035) - 0.56) * 0.42;
    gl_FragColor = vec4(clamp((f - 0.2) / 0.6, 0.0, 1.0), 0.0, 0.0, 1.0);
}`;

const COMPOSITE = `
precision highp float;
varying vec2 v;
uniform sampler2D uF;
uniform float uIn;
uniform float uOut;
uniform float uCalm;
uniform float uPanel;
float hash(vec2 p) {
    vec3 q = fract(vec3(p.xyx) * 0.1031);
    q += dot(q, q.yzx + 33.33);
    return fract((q.x + q.y) * q.z);
}
float ez(float x) {
    x = clamp(x, 0.0, 1.0);
    return 1.0 - pow(1.0 - x, 3.0);
}
float box(vec2 p, vec4 r) {
    return step(r.x, p.x) * step(p.x, r.z) * step(r.y, p.y) * step(p.y, r.w);
}
vec3 blue(float f) {
    vec3 c = mix(vec3(0.004, 0.02, 0.075), vec3(0.0, 0.045, 0.36), smoothstep(0.50, 0.57, f));
    c = mix(c, vec3(0.0, 0.09, 0.66), smoothstep(0.57, 0.64, f));
    return mix(c, vec3(0.03, 0.24, 0.94), smoothstep(0.70, 0.88, f));
}
vec3 cyan(float f) {
    return mix(vec3(0.07, 0.57, 0.95), vec3(0.06, 0.95, 0.96), smoothstep(0.55, 0.61, f));
}
vec4 panelColor() {
    vec2 p = v;
    float row = min(floor(p.y * 3.0), 2.0);
    float dir = mod(row, 2.0) < 0.5 ? -1.0 : 1.0;
    float enter = ez(uIn * 1.25 - row * 0.1);
    float o = clamp((uOut - (2.0 - row) * 0.1) / 0.78, 0.0, 1.0);
    float slide = o * o * (3.0 - 2.0 * o);
    p.x += dir * (1.0 - enter) * 1.03 - dir * slide * 1.03;
    if (p.x < 0.0 || p.x > 1.0) return vec4(0.0);

    vec2 uv = vec2(p.x * 0.9, p.y * 0.38) + vec2(0.06, 0.3);
    float f = texture2D(uF, uv).r;
    vec3 c = blue(f);
    float accent = texture2D(uF, uv * 0.8 + vec2(0.4, 0.1)).r;
    float top = box(p, vec4(0.0, 0.0, 0.2, 0.075));
    float low = box(p, vec4(0.8, 0.925, 1.0, 1.0));
    c = mix(c, cyan(accent), max(top, low));
    float blockA = box(p, vec4(0.955, 0.075, 0.972, 0.42));
    float blockB = box(p, vec4(0.03, 0.58, 0.047, 0.925));
    c = mix(c, vec3(0.07, 0.57, 0.95), max(blockA, blockB));

    float arrive = 1.0 - smoothstep(0.4, 1.0, uIn);
    float flash = smoothstep(0.0, 0.2, o);
    c = mix(c, cyan(f), max(arrive, flash));

    vec2 d = v - 0.5;
    c *= 1.0 - dot(d, d) * 0.4;
    c += (hash(gl_FragCoord.xy) - 0.5) / 128.0;
    return vec4(c, 1.0);
}
void main() {
    if (uPanel > 0.5) {
        gl_FragColor = panelColor();
        return;
    }
    vec2 p = v;
    float alpha = 1.0;
    float row = floor(p.y * 6.0);
    float dir = mod(row, 2.0) < 0.5 ? 1.0 : -1.0;
    float o = clamp((uOut - mod(row * 2.0, 3.0) * 0.09) / 0.72, 0.0, 1.0);
    float slide = o * o * (3.0 - 2.0 * o);
    p.x += dir * slide * 1.03;
    if (p.x < 0.0 || p.x > 1.0) alpha = 0.0;

    vec3 c = blue(texture2D(uF, p * vec2(0.86, 0.82) + vec2(0.31, 0.12)).r) * (0.6 - 0.16 * uCalm);

    float inBand = box(p + vec2((1.0 - ez(uIn * 1.25)) * 1.02, 0.0), vec4(0.0, 0.1667, 1.0, 0.8333));
    float f = texture2D(uF, p).r - 0.055 * uCalm;
    c = mix(c, blue(f) * (1.0 - 0.24 * uCalm), inBand);

    float top = box(p + vec2((1.0 - ez(uIn * 1.6 - 0.2)) * 0.55, 0.0), vec4(0.0, 0.1, 0.36, 0.1667));
    float low = box(p - vec2((1.0 - ez(uIn * 1.6 - 0.3)) * 0.55, 0.0), vec4(0.64, 0.8333, 1.0, 0.9));
    float accent = texture2D(uF, p * 0.7 + vec2(0.2, 0.4)).r;
    c = mix(c, cyan(accent) * (1.0 - 0.2 * uCalm), max(top, low));

    float tick = ez(uIn * 1.8 - 0.6);
    float blockA = box(p + vec2(0.0, (1.0 - tick) * 0.18), vec4(0.88, 0.1667, 0.9, 0.3333));
    float blockB = box(p - vec2(0.0, (1.0 - tick) * 0.18), vec4(0.1, 0.6667, 0.12, 0.8333));
    c = mix(c, vec3(0.07, 0.57, 0.95), max(blockA, blockB) * inBand);

    float flash = smoothstep(0.0, 0.18, o) * (1.0 - smoothstep(0.62, 1.0, o));
    c = mix(c, cyan(f), flash);

    vec2 d = v - 0.5;
    c *= 1.0 - dot(d, d) * 0.55;
    c += (hash(gl_FragCoord.xy) - 0.5) / 128.0;
    gl_FragColor = vec4(c * alpha, alpha);
}`;

const compile = (gl, type, source) => {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    return gl.getShaderParameter(shader, gl.COMPILE_STATUS) ? shader : null;
};

const link = (gl, vertex, fragmentSource) => {
    const fragment = compile(gl, gl.FRAGMENT_SHADER, fragmentSource);
    if (!fragment) return null;
    const program = gl.createProgram();
    gl.attachShader(program, vertex);
    gl.attachShader(program, fragment);
    gl.bindAttribLocation(program, 0, "a");
    gl.linkProgram(program);
    gl.deleteShader(fragment);
    return gl.getProgramParameter(program, gl.LINK_STATUS) ? program : null;
};

const createFluid = (canvas, calm, panel) => {
    const gl = canvas.getContext("webgl", { alpha: true, antialias: false, depth: false, stencil: false, premultipliedAlpha: true });
    if (!gl) return null;
    const vertex = compile(gl, gl.VERTEX_SHADER, VERTEX);
    if (!vertex) return null;
    const fluidProgram = link(gl, vertex, FLUID);
    const compositeProgram = link(gl, vertex, COMPOSITE);
    gl.deleteShader(vertex);
    if (!fluidProgram || !compositeProgram) return null;

    const quad = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, quad);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, FLUID_W, FLUID_H, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.MIRRORED_REPEAT);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.MIRRORED_REPEAT);
    const framebuffer = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);
    const ready = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE;
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    if (!ready) return null;

    const uT = gl.getUniformLocation(fluidProgram, "uT");
    const uIn = gl.getUniformLocation(compositeProgram, "uIn");
    const uOut = gl.getUniformLocation(compositeProgram, "uOut");
    const uCalm = gl.getUniformLocation(compositeProgram, "uCalm");
    const uPanel = gl.getUniformLocation(compositeProgram, "uPanel");
    const uF = gl.getUniformLocation(compositeProgram, "uF");

    return {
        resize() {
            const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
            const width = Math.max(1, Math.round(canvas.clientWidth * dpr));
            const height = Math.max(1, Math.round(canvas.clientHeight * dpr));
            if (canvas.width !== width || canvas.height !== height) {
                canvas.width = width;
                canvas.height = height;
            }
        },
        flow(time) {
            gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer);
            gl.viewport(0, 0, FLUID_W, FLUID_H);
            gl.useProgram(fluidProgram);
            gl.uniform1f(uT, time);
            gl.drawArrays(gl.TRIANGLES, 0, 3);
            gl.bindFramebuffer(gl.FRAMEBUFFER, null);
        },
        paint(enter, leave) {
            gl.viewport(0, 0, canvas.width, canvas.height);
            gl.useProgram(compositeProgram);
            gl.uniform1i(uF, 0);
            gl.uniform1f(uIn, enter);
            gl.uniform1f(uOut, leave);
            gl.uniform1f(uCalm, calm ? 1 : 0);
            gl.uniform1f(uPanel, panel ? 1 : 0);
            gl.drawArrays(gl.TRIANGLES, 0, 3);
        },
        destroy() {
            gl.deleteProgram(fluidProgram);
            gl.deleteProgram(compositeProgram);
            gl.deleteBuffer(quad);
            gl.deleteTexture(texture);
            gl.deleteFramebuffer(framebuffer);
            gl.getExtension("WEBGL_lose_context")?.loseContext();
        },
    };
};

export function BlastFluid({ calm = false, panel = false, active = true, leaving = false, fallback = null }) {
    const canvasRef = useRef(null);
    const fluidRef = useRef(null);
    const leavingRef = useRef(false);
    const [failed, setFailed] = useState(false);
    const present = useIsPresent();
    const isLeaving = leaving || (!panel && !present);

    useLayoutEffect(() => {
        leavingRef.current = isLeaving;
    }, [isLeaving]);

    useLayoutEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return undefined;
        const fluid = createFluid(canvas, calm, panel);
        if (!fluid) {
            setFailed(true);
            return undefined;
        }
        fluidRef.current = fluid;
        const onLost = (event) => {
            event.preventDefault();
            setFailed(true);
        };
        canvas.addEventListener("webglcontextlost", onLost);
        return () => {
            canvas.removeEventListener("webglcontextlost", onLost);
            fluidRef.current = null;
            fluid.destroy();
        };
    }, [calm, panel]);

    useLayoutEffect(() => {
        const fluid = fluidRef.current;
        if (!fluid || !active || failed) return undefined;
        const enterMs = panel ? PANEL_ENTER_MS : ENTER_MS;
        const leaveMs = panel ? PANEL_LEAVE_MS : LEAVE_MS;
        const start = performance.now();
        const seed = 40 + (Date.now() % 200000) / 1000;
        let frame = null;
        let lastFlow = start;
        let leaveAt = null;

        const onResize = () => {
            fluid.resize();
            fluid.paint(Math.min(1, (performance.now() - start) / enterMs), 0);
        };

        fluid.resize();
        fluid.flow(seed);
        fluid.paint(0, 0);

        const tick = (now) => {
            if (leavingRef.current && leaveAt == null) leaveAt = now;
            const enter = Math.min(1, (now - start) / enterMs);
            const leave = leaveAt == null ? 0 : Math.min(1, (now - leaveAt) / leaveMs);
            const flowDue = now - lastFlow >= FLUID_STEP_MS;
            if (flowDue) {
                lastFlow = now;
                fluid.flow(seed + (now - start) / 1000);
            }
            if (flowDue || enter < 1 || leave > 0) fluid.paint(enter, leave);
            frame = requestAnimationFrame(tick);
        };
        frame = requestAnimationFrame(tick);

        window.addEventListener("resize", onResize);
        return () => {
            cancelAnimationFrame(frame);
            window.removeEventListener("resize", onResize);
        };
    }, [active, calm, panel, failed]);

    return failed ? fallback : <canvas ref={canvasRef} className={css.fluid} aria-hidden="true" />;
}
const Coin = () => {
    const id = useId().replace(/:/g, "");
    return (
        <svg viewBox="0 0 240 240" className={css.coin_art} aria-hidden="true">
            <defs>
                <linearGradient id={`${id}-face`} x1="0.1" y1="0" x2="0.9" y2="1">
                    <stop offset="0" stopColor="#2a8cff" />
                    <stop offset="0.42" stopColor="#0d4ddf" />
                    <stop offset="1" stopColor="#041a78" />
                </linearGradient>
                <linearGradient id={`${id}-edge`} x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0" stopColor="#35a2ff" />
                    <stop offset="1" stopColor="#0a2ca8" />
                </linearGradient>
                <linearGradient id={`${id}-well`} x1="0.9" y1="0.1" x2="0.1" y2="0.9">
                    <stop offset="0" stopColor="#1556e0" />
                    <stop offset="0.55" stopColor="#0a36c2" />
                    <stop offset="1" stopColor="#05238f" />
                </linearGradient>
            </defs>
            <circle cx="132" cy="120" r="102" fill={`url(#${id}-edge)`} />
            <circle cx="132" cy="120" r="100" fill="none" stroke="#8fd0ff" strokeOpacity="0.7" strokeWidth="7" strokeDasharray="2.2 3.1" />
            <circle cx="112" cy="120" r="102" fill={`url(#${id}-face)`} />
            <circle cx="112" cy="120" r="86" fill={`url(#${id}-well)`} stroke="#57adff" strokeOpacity="0.7" strokeWidth="3" />
            <path d="M 42 74 A 84 84 0 0 1 150 45" fill="none" stroke="#bfe4ff" strokeOpacity="0.55" strokeWidth="3" strokeLinecap="round" />
            <text x="114" y="125" textAnchor="middle" dominantBaseline="central" fontFamily="Oswald, sans-serif" fontWeight="700" fontSize="118" fill="#4aa6ff" fillOpacity="0.55">
                $
            </text>
            <text x="112" y="122" textAnchor="middle" dominantBaseline="central" fontFamily="Oswald, sans-serif" fontWeight="700" fontSize="118" fill="#06248f">
                $
            </text>
        </svg>
    );
};

const COINS = [
    { key: "a", from: { x: "-46%", y: "18%" }, delay: 0.08 },
    { key: "b", from: { x: "-30%", y: "-46%" }, delay: 0.2 },
    { key: "c", from: { x: "46%", y: "-16%" }, delay: 0.12 },
    { key: "d", from: { x: "36%", y: "42%" }, delay: 0.26 },
];

export const BlastCoins = ({ leaving = false }) => (
    <span className={css.coins} aria-hidden="true">
        {COINS.map(({ key, from, delay }) => (
            <motion.span
                key={key}
                className={css.coin}
                data-coin={key}
                initial={{ ...from, opacity: 0 }}
                animate={leaving ? { ...from, opacity: 0, transition: { duration: 0.24, ease: "easeIn" } } : { x: 0, y: 0, opacity: 1 }}
                exit={{ ...from, opacity: 0, transition: { duration: 0.26, ease: "easeIn" } }}
                transition={{ duration: 0.8, delay, ease: COIN_EASE, opacity: { duration: 0.24, delay } }}
            >
                <span className={css.coin_float}>
                    <Coin />
                </span>
            </motion.span>
        ))}
    </span>
);