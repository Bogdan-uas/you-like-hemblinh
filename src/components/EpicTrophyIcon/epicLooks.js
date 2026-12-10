import { ROUND_GOLD } from "./epicPaints.js";
import { EloTop } from "./EloTop.jsx";
import { PhantomTop } from "./PhantomTop.jsx";
import { CompassTop } from "./CompassTop.jsx";
import { FortuneTop } from "./FortuneTop.jsx";
import { IslandTop } from "./IslandTop.jsx";
import { FivefoldTop } from "./FivefoldTop.jsx";
import { NightfallTop } from "./NightfallTop.jsx";
import { ClashTop } from "./ClashTop.jsx";
import { NorthlightTop } from "./NorthlightTop.jsx";
import { LotusAsiaTop } from "./LotusAsiaTop.jsx";
import { GrandmastersTop } from "./GrandmastersTop.jsx";
import { WorldStormTop } from "./WorldStormTop.jsx";
import { BountyTop, SeasonTop, WorldTop } from "./PremierTops.jsx";
import { GplTop } from "./GplTop.jsx";
import { PemBigTop, PemSmallTop } from "./PemTops.jsx";
import { StarSeriesTop } from "./StarSeriesTop.jsx";
import { PantheonTop } from "./PantheonTop.jsx";


export const EPIC_LOOKS = {
    fivefold: {
        bounds: { x: 2, y: -2, w: 236, h: 358 },
        Top: FivefoldTop,
        paints: {
            goldLit: { dir: [0, 0, 1, 1], stops: [["0", "#fff6c8"], ["0.3", "#f8d468"], ["0.7", "#cf9526"], ["1", "#8a5a0c"]] },
            goldDark: { dir: [1, 0, 0, 1], stops: [["0", "#f0c14c"], ["0.45", "#b37a18"], ["1", "#5f3c06"]] },
            goldBar: { dir: [0, 0, 1, 0], stops: ROUND_GOLD },
            blade: { dir: [0, 0, 0, 1], stops: [["0", "#fff8d6"], ["0.45", "#f5c947"], ["1", "#a56d10"]] },
            navy: { dir: [0, 0, 1, 1], stops: [["0", "#5570d8"], ["0.4", "#23348a"], ["1", "#0c1440"]] },
            navyDark: { dir: [0, 0, 1, 1], stops: [["0", "#24358a"], ["0.5", "#111b54"], ["1", "#060a26"]] },
            navyBar: { dir: [0, 0, 0, 1], stops: [["0", "#3a4da8"], ["0.35", "#1b2766"], ["1", "#080d2c"]] },
            crystal: { dir: [0, 0, 0.7, 1], stops: [["0", "#7f9bff"], ["0.4", "#2c45c4"], ["1", "#0b1456"]] },
            plaque: { dir: [0, 0, 0, 1], stops: [["0", "#fff3b4"], ["0.55", "#e8bc3e"], ["1", "#ab7c1a"]] },
        },
    },
    nightfall: {
        bounds: { x: 0, y: -3, w: 240, h: 340 },
        Top: NightfallTop,
        paints: {
            silver: { dir: [0, 0, 1, 1], stops: [["0", "#ffffff"], ["0.35", "#d9d8ee"], ["0.7", "#9f9bc6"], ["1", "#6a6496"]] },
            silverDark: { dir: [1, 0, 0, 1], stops: [["0", "#dedcf2"], ["0.4", "#a19cc9"], ["1", "#544d82"]] },
            silverBar: { dir: [0, 0, 1, 0], stops: [["0", "#5a5484"], ["0.12", "#aaa5cf"], ["0.28", "#ffffff"], ["0.42", "#d5d2ea"], ["0.7", "#8b85b4"], ["0.88", "#4c4674"], ["1", "#8781b0"]] },
            indigo: { dir: [0, 0, 1, 1], stops: [["0", "#8a72f0"], ["0.5", "#4527a8"], ["1", "#1a0d52"]] },
            indigoBar: { dir: [0, 0, 0, 1], stops: [["0", "#5a40c4"], ["0.4", "#2c1874"], ["1", "#0f0736"]] },
            gold: { dir: [0, 0, 1, 1], stops: [["0", "#fff4c0"], ["0.45", "#f0c14a"], ["1", "#96620f"]] },
            night: { dir: [0, 0, 0, 1], stops: [["0", "#1b1058"], ["0.3", "#3a1fa0"], ["0.55", "#7a3fe0"], ["0.76", "#e06ac8"], ["0.92", "#ffb37d"], ["1", "#ffd89a"]] },
            gem: { dir: [0, 0, 1, 1], stops: [["0", "#ffd0f0"], ["0.45", "#d455d8"], ["1", "#5a1a9a"]] },
        },
    },
    clash: {
        bounds: { x: -1, y: -6, w: 242, h: 340 },
        Top: ClashTop,
        paints: {
            steel: { dir: [0, 0, 1, 1], stops: [["0", "#f4f8ff"], ["0.4", "#aebaca"], ["1", "#59677c"]] },
            steelDark: { dir: [0, 0, 1, 1], stops: [["0", "#c3cddb"], ["0.5", "#75839a"], ["1", "#3a4558"]] },
            steelBar: { dir: [0, 0, 1, 0], stops: [["0", "#4d5a6e"], ["0.14", "#a6b3c6"], ["0.3", "#ffffff"], ["0.46", "#ced8e5"], ["0.72", "#7d8ba0"], ["0.9", "#3c485b"], ["1", "#7d8ba0"]] },
            snow: { dir: [0, 0, 1, 1], stops: [["0", "#ffffff"], ["0.6", "#eef7ff"], ["1", "#a9cdea"]] },
            blue: { dir: [0, 0, 0.6, 1], stops: [["0", "#d8f4ff"], ["0.35", "#4db4ff"], ["0.7", "#1b63ea"], ["1", "#0a2a94"]] },
            blueFace: { dir: [0, 0, 0.6, 1], stops: [["0", "#a6e2ff"], ["0.4", "#2f93fa"], ["1", "#0f3fbe"]] },
            amber: { dir: [0, 0, 0.4, 1], stops: [["0", "#fff6cc"], ["0.4", "#ffd04a"], ["0.75", "#e0930f"], ["1", "#8f5304"]] },
            amberFace: { dir: [0, 0, 0.4, 1], stops: [["0", "#ffeaa0"], ["0.45", "#f6ba2c"], ["1", "#b46c06"]] },
            spark: { radial: [0.5, 0.5, 0.6], stops: [["0", "#ffffff"], ["0.45", "#d9f3ff"], ["1", "#5cb6ff"]] },
            goldBar: { dir: [0, 0, 1, 0], stops: ROUND_GOLD },
            navyBar: { dir: [0, 0, 0, 1], stops: [["0", "#2d4a86"], ["0.4", "#14264f"], ["1", "#060e24"]] },
        },
    },
    northlight: {
        bounds: { x: -4, y: -4, w: 248, h: 342 },
        Top: NorthlightTop,
        paints: {
            silver: { dir: [0, 0, 1, 1], stops: [["0", "#ffffff"], ["0.4", "#cfe0ea"], ["1", "#6f8ea4"]] },
            silverBar: { dir: [0, 0, 1, 0], stops: [["0", "#50697c"], ["0.13", "#a9c0cf"], ["0.29", "#ffffff"], ["0.44", "#d6e6ef"], ["0.7", "#86a2b5"], ["0.88", "#41596c"], ["1", "#86a2b5"]] },
            ice: { dir: [0, 0, 0.4, 1], stops: [["0", "#ffffff"], ["0.3", "#d4f6ff"], ["0.65", "#7fd2ee"], ["1", "#2d84b8"]] },
            iceDeep: { dir: [0, 0, 0.4, 1], stops: [["0", "#d8f8ff"], ["0.5", "#5bb9df"], ["1", "#1b5f94"]] },
            aurora: { span: [0, 30, 0, 250], stops: [["0", "#b6ffd9"], ["0.28", "#35e6a8"], ["0.55", "#22b6d8"], ["0.8", "#6a62e8"], ["1", "#8b3fd0"]] },
            auroraBack: { span: [0, 30, 0, 250], stops: [["0", "#3fd8a0"], ["0.45", "#1487ab"], ["1", "#40208e"]] },
            polar: { dir: [0, 0, 0, 1], stops: [["0", "#2b6a94"], ["0.4", "#123c60"], ["1", "#061a30"]] },
            gem: { dir: [0, 0, 1, 1], stops: [["0", "#d8fff0"], ["0.45", "#33e0ac"], ["1", "#0a7a86"]] },
        },
    },
    lotusac: {
        bounds: { x: -4, y: -4, w: 248, h: 342 },
        Top: LotusAsiaTop,
        paints: {
            gold: { dir: [0, 0, 1, 1], stops: [["0", "#fff6c8"], ["0.35", "#f4cb58"], ["0.75", "#c2861e"], ["1", "#7c4e0a"]] },
            goldBar: { dir: [0, 0, 1, 0], stops: ROUND_GOLD },
            jade: { dir: [0, 0, 0.12, 1], stops: [["0", "#ffd3de"], ["0.16", "#fff3ee"], ["0.42", "#8deebb"], ["0.72", "#1ea871"], ["1", "#04533a"]] },
            jadeDeep: { dir: [0, 0, 0.12, 1], stops: [["0", "#f7a9bd"], ["0.15", "#f3ded4"], ["0.38", "#52cf95"], ["0.7", "#12845a"], ["1", "#033d2c"]] },
            jadeBar: { dir: [0, 0, 0, 1], stops: [["0", "#2fae7a"], ["0.4", "#0d6b48"], ["1", "#03291c"]] },
            koi: { dir: [0, 0, 1, 1], stops: [["0", "#fff2c2"], ["0.3", "#f6c84f"], ["0.7", "#d08a1c"], ["1", "#8a500a"]] },
            coral: { dir: [0, 0, 1, 1], stops: [["0", "#ffc3a8"], ["0.45", "#ef5a3c"], ["1", "#94190f"]] },
            pearl: { radial: [0.36, 0.3, 0.8], stops: [["0", "#ffffff"], ["0.5", "#ffeef0"], ["1", "#c79aa6"]] },
        },
    },
    pgx: {
        bounds: { x: 0, y: -3, w: 240, h: 340 },
        Top: GrandmastersTop,
        paints: {
            chrome: { dir: [0, 0, 1, 1], stops: [["0", "#ffffff"], ["0.35", "#dde3ee"], ["0.7", "#a0a9ba"], ["1", "#5d6679"]] },
            chromeDark: { dir: [1, 0, 0, 1], stops: [["0", "#e2e7f0"], ["0.4", "#a3adbf"], ["1", "#4a5366"]] },
            bar: { dir: [0, 0, 1, 0], stops: [["0", "#4b5467"], ["0.13", "#a5afc1"], ["0.29", "#ffffff"], ["0.44", "#d9dfe9"], ["0.7", "#838da1"], ["0.88", "#3b4457"], ["1", "#838da1"]] },
            core: { dir: [0, 0, 1, 1], stops: [["0", "#7fb4ff"], ["0.3", "#2a62e8"], ["0.65", "#0d2c9c"], ["1", "#040c3e"]] },
            coreBar: { dir: [0, 0, 1, 0], stops: [["0", "#04103f"], ["0.28", "#4f8cff"], ["0.5", "#1d49c8"], ["1", "#030a2c"]] },
            gold: { dir: [0, 0, 1, 1], stops: [["0", "#fff4c0"], ["0.45", "#f0bf45"], ["1", "#8f5b0e"]] },
            goldBar: { dir: [0, 0, 1, 0], stops: ROUND_GOLD },
        },
    },
    swc: {
        bounds: { x: -2, y: -4, w: 244, h: 342 },
        Top: WorldStormTop,
        paints: {
            gold: { dir: [0, 0, 1, 1], stops: [["0", "#fff8d0"], ["0.32", "#f8d160"], ["0.7", "#cc8f20"], ["1", "#7c4c08"]] },
            goldBar: { dir: [0, 0, 1, 0], stops: ROUND_GOLD },
            storm: { dir: [0, 0, 1, 0], stops: [["0", "#16306e"], ["0.22", "#6fa6f2"], ["0.4", "#2f62c8"], ["0.72", "#153684"], ["1", "#081a4a"]] },
            goldDeep: { dir: [0, 0, 1, 0], stops: [["0", "#3d2503"], ["0.3", "#8f6216"], ["0.6", "#5c3a08"], ["1", "#281702"]] },
            bolt: { dir: [0, 0, 0.5, 1], stops: [["0", "#f0fbff"], ["0.28", "#7fd0ff"], ["0.62", "#2277f4"], ["1", "#0a2f9c"]] },
            boltFace: { dir: [0, 0, 0.5, 1], stops: [["0", "#c8efff"], ["0.4", "#48a8fb"], ["1", "#1550cc"]] },
            navyBar: { dir: [0, 0, 0, 1], stops: [["0", "#3c4d8e"], ["0.4", "#1b2554"], ["1", "#090d26"]] },
            chrome: { dir: [0, 0, 0, 1], stops: [["0", "#ffffff"], ["0.45", "#c9d2e2"], ["1", "#6b7690"]] },
        },
    },
    bounty: {
        bounds: { x: -2, y: -4, w: 244, h: 342 },
        Top: BountyTop,
        paints: {
            metal: { span: [30, 0, 210, 280], stops: [["0", "#e6f4ff"], ["0.22", "#7fa9ff"], ["0.45", "#7a62f2"], ["0.68", "#b04fe0"], ["0.86", "#5a35c0"], ["1", "#2a1a78"]] },
            face: { span: [40, 20, 200, 270], stops: [["0", "#5f8df5"], ["0.4", "#4934c8"], ["0.75", "#7a2bb8"], ["1", "#34127a"]] },
            dark: { dir: [0, 0, 0, 1], stops: [["0", "#3d3488"], ["0.4", "#1d1850"], ["1", "#090720"]] },
            chrome: { dir: [0, 0, 1, 0], stops: [["0", "#4b4c74"], ["0.13", "#a7a9d0"], ["0.29", "#ffffff"], ["0.44", "#dcdef2"], ["0.7", "#8587b0"], ["0.88", "#3b3c60"], ["1", "#8587b0"]] },
            coin: { dir: [0, 0, 1, 1], stops: [["0", "#fff6c4"], ["0.4", "#f5c945"], ["1", "#8f5b0c"]] },
            gem: { dir: [0, 0, 0.6, 1], stops: [["0", "#c8ffe2"], ["0.35", "#2fe08c"], ["0.7", "#0a9a56"], ["1", "#034526"]] },
        },
    },
    season: {
        bounds: { x: -2, y: -4, w: 244, h: 342 },
        Top: SeasonTop,
        paints: {
            metal: { span: [30, 0, 210, 280], stops: [["0", "#ffffff"], ["0.3", "#d5dae3"], ["0.6", "#9aa3b2"], ["1", "#566071"]] },
            face: { span: [40, 20, 200, 270], stops: [["0", "#f3f6fa"], ["0.45", "#b4bcc9"], ["1", "#727d8e"]] },
            dark: { dir: [0, 0, 0, 1], stops: [["0", "#3d4658"], ["0.4", "#1c2331"], ["1", "#090c14"]] },
            chrome: { dir: [0, 0, 1, 0], stops: [["0", "#4d5666"], ["0.13", "#a9b2c1"], ["0.29", "#ffffff"], ["0.44", "#dde2ea"], ["0.7", "#8790a1"], ["0.88", "#3d4656"], ["1", "#8790a1"]] },
            gem: { dir: [0, 0, 0.6, 1], stops: [["0", "#dcfffb"], ["0.35", "#2fe0d4"], ["0.7", "#0a94a0"], ["1", "#044452"]] },
        },
    },
    premierworld: {
        bounds: { x: -2, y: -4, w: 244, h: 342 },
        Top: WorldTop,
        paints: {
            metal: { span: [30, 0, 210, 280], stops: [["0", "#fff9d6"], ["0.28", "#f8d467"], ["0.62", "#c98c1e"], ["1", "#6f4406"]] },
            face: { span: [40, 20, 200, 270], stops: [["0", "#ffeeaa"], ["0.42", "#e9b53a"], ["1", "#94600f"]] },
            dark: { dir: [0, 0, 0, 1], stops: [["0", "#3a3f5e"], ["0.4", "#1a1d33"], ["1", "#080914"]] },
            chrome: { dir: [0, 0, 1, 0], stops: ROUND_GOLD },
            leaf: { dir: [0, 0, 1, 1], stops: [["0", "#fff6c8"], ["0.4", "#f2c74e"], ["1", "#8f5c0e"]] },
            globe: { radial: [0.36, 0.3, 0.8], stops: [["0", "#b9f2ff"], ["0.3", "#39a9e8"], ["0.7", "#134a9c"], ["1", "#061a44"]] },
            gem: { dir: [0, 0, 0.6, 1], stops: [["0", "#d8f4ff"], ["0.4", "#46b0f5"], ["1", "#0c3f94"]] },
        },
    },
    gpl: {
        bounds: { x: 158, y: 132, w: 196, h: 406 },
        Top: GplTop,
        paints: {
            stone: { span: [186, 200, 330, 490], stops: [["0", "#6d7199"], ["0.3", "#3c3e5a"], ["0.65", "#232438"], ["1", "#14151f"]] },
            gold: { dir: [0, 0, 1, 1], stops: [["0", "#fff8d0"], ["0.35", "#f9d25c"], ["0.75", "#cf9320"], ["1", "#7d4f09"]] },
            globe: { dir: [0, 0, 1, 1], stops: [["0", "#fff9d8"], ["0.3", "#ffdb63"], ["0.65", "#e5a51c"], ["1", "#8a5606"]] },
            goldBar: { dir: [0, 0, 1, 0], stops: ROUND_GOLD },
            block: { dir: [0, 0, 0, 1], stops: [["0", "#56597c"], ["0.4", "#2b2c42"], ["1", "#101119"]] },
        },
    },
    pemsmall: {
        bounds: { x: 0, y: 2, w: 240, h: 278 },
        Top: PemSmallTop,
        paints: {
            chrome: { dir: [0, 0, 1, 0], stops: [["0", "#6b7482"], ["0.08", "#b9c0cb"], ["0.2", "#ffffff"], ["0.34", "#e9ecf1"], ["0.5", "#b5bcc8"], ["0.64", "#dde1e8"], ["0.76", "#f7f9fb"], ["0.9", "#8a93a1"], ["1", "#59616e"]] },
            bar: { dir: [0, 0, 1, 0], stops: [["0", "#525b68"], ["0.12", "#a3abb8"], ["0.27", "#ffffff"], ["0.42", "#d7dce4"], ["0.6", "#8f98a7"], ["0.74", "#d3d8e0"], ["0.9", "#5b6471"], ["1", "#8f98a7"]] },
            silver: { dir: [0, 0, 1, 1], stops: [["0", "#ffffff"], ["0.4", "#d5dae2"], ["0.75", "#959eac"], ["1", "#5b6471"]] },
            silverDark: { dir: [1, 0, 0, 1], stops: [["0", "#e3e7ed"], ["0.4", "#a0a8b5"], ["1", "#4d5562"]] },
            base: { dir: [0, 0, 0, 1], stops: [["0", "#7c8593"], ["0.4", "#4b5361"], ["1", "#222832"]] },
        },
    },
    pembig: {
        bounds: { x: 38, y: 4, w: 164, h: 399 },
        Top: PemBigTop,
        paints: {
            bar: { dir: [0, 0, 1, 0], stops: [["0", "#7a4c06"], ["0.1", "#cf9523"], ["0.24", "#fff9d0"], ["0.36", "#ffdc6c"], ["0.54", "#d59a22"], ["0.68", "#f7ce5a"], ["0.78", "#fff0b0"], ["0.9", "#a56c0e"], ["1", "#6a4106"]] },
            gold: { dir: [0, 0, 1, 1], stops: [["0", "#fff9d2"], ["0.35", "#fbd45e"], ["0.75", "#cb8f1e"], ["1", "#7a4c08"]] },
            groove: { dir: [0, 0, 1, 0], stops: [["0", "#3d2503"], ["0.28", "#a8751a"], ["0.6", "#6b450b"], ["1", "#2c1a02"]] },
            roll: { dir: [0, 0, 0, 1], stops: [["0", "#fff", 0.3], ["0.3", "#fff", 0], ["0.62", "#5a3704", 0], ["1", "#5a3704", 0.5]] },
            pearl: { dir: [0, 0, 1, 1], stops: [["0", "#ffffff"], ["0.45", "#ffeeb0"], ["1", "#b37b1a"]] },
            wood: { dir: [0, 0, 0, 1], stops: [["0", "#b47a41"], ["0.4", "#7c4c24"], ["1", "#3c220e"]] },
        },
    },
    ess: {
        bounds: { x: 0, y: -4, w: 240, h: 342 },
        Top: StarSeriesTop,
        paints: {
            silver: { dir: [0, 0, 1, 1], stops: [["0", "#ffffff"], ["0.38", "#dbe0e9"], ["0.72", "#9aa3b4"], ["1", "#596274"]] },
            silverDark: { dir: [1, 0, 0, 1], stops: [["0", "#e2e6ee"], ["0.4", "#a2abbb"], ["1", "#4a5365"]] },
            bar: { dir: [0, 0, 1, 0], stops: [["0", "#4d5566"], ["0.13", "#a6afbf"], ["0.29", "#ffffff"], ["0.44", "#dce1ea"], ["0.7", "#868fa1"], ["0.88", "#3d4556"], ["1", "#868fa1"]] },
            ruby: { dir: [0, 0, 0.6, 1], stops: [["0", "#ffb9bf"], ["0.32", "#f0344a"], ["0.7", "#b30d26"], ["1", "#4c0512"]] },
            crimson: { dir: [0, 0, 0.7, 1], stops: [["0", "#d9243c"], ["0.5", "#8f0c20"], ["1", "#3d040f"]] },
            rubyBar: { dir: [0, 0, 0, 1], stops: [["0", "#e0324a"], ["0.4", "#9c0f25"], ["1", "#3f0410"]] },
            star: { dir: [0, 0, 1, 1], stops: [["0", "#ffffff"], ["0.5", "#e4e9f1"], ["1", "#9aa4b6"]] },
        },
    },
    eloclash: {
        bounds: { x: 0, y: -2, w: 240, h: 336 },
        Top: EloTop,
        paints: {
            steel: { dir: [0, 0, 1, 1], stops: [["0", "#ffffff"], ["0.4", "#c3cbd8"], ["0.7", "#8791a3"], ["1", "#566072"]] },
            black: { dir: [0, 0, 1, 1], stops: [["0", "#5a6170"], ["0.35", "#2b303b"], ["0.7", "#14171e"], ["1", "#07090d"]] },
            orange: { dir: [0, 0, 0, 1], stops: [["0", "#ffb070"], ["0.5", "#ff5a08"], ["1", "#c23600"]] },
            orangeBar: { dir: [0, 0, 1, 0], stops: [["0", "#b33200"], ["0.5", "#ff8a3d"], ["1", "#ff5a08"]] },
            crystal: { dir: [0, 0, 0.6, 1], stops: [["0", "#ffe2c4"], ["0.35", "#ff8c3a"], ["0.75", "#f04a00"], ["1", "#9c2700"]] },
        },
    },
    compass: {
        bounds: { x: -2, y: -4, w: 244, h: 338 },
        Top: CompassTop,
        paints: {
            gold: { dir: [0, 0, 1, 0], stops: ROUND_GOLD },
            silver: { dir: [0, 0, 1, 1], stops: [["0", "#ffffff"], ["0.45", "#d5e5ea"], ["1", "#6f919c"]] },
            teal: { dir: [0, 0, 1, 1], stops: [["0", "#d6fbff"], ["0.4", "#35b7cf"], ["1", "#0a4f66"]] },
            globe: { radial: [0.36, 0.3, 0.78], stops: [["0", "#5fd0e4"], ["0.34", "#17809b"], ["0.72", "#0a4359"], ["1", "#031a26"]] },
            stone: { dir: [0, 0, 0, 1], stops: [["0", "#1f657c"], ["0.4", "#0e3a4c"], ["1", "#05171f"]] },
        },
    },
    fortune: {
        bounds: { x: 0, y: 0, w: 240, h: 327 },
        Top: FortuneTop,
        paints: {
            gold: { dir: [0, 0, 1, 0], stops: ROUND_GOLD },
            emerald: { dir: [0, 0, 1, 1], stops: [["0", "#a7ffcf"], ["0.35", "#1fb56b"], ["1", "#04532f"]] },
            stone: { dir: [0, 0, 0, 1], stops: [["0", "#1a7a50"], ["0.4", "#0b4a2f"], ["1", "#032015"]] },
            ruby: { dir: [0, 0, 1, 1], stops: [["0", "#ff9a8a"], ["0.5", "#dc2b2b"], ["1", "#7c0c14"]] },
        },
    },
    island: {
        bounds: { x: -8, y: -3, w: 256, h: 337 },
        Top: IslandTop,
        paints: {
            gold: { dir: [0, 0, 1, 0], stops: ROUND_GOLD },
            leaf: { dir: [0, 0, 1, 1], stops: [["0", "#fff6c4"], ["0.4", "#f0c24a"], ["1", "#8f5c0e"]] },
            sea: { dir: [0, 0, 1, 1], stops: [["0", "#c5fff6"], ["0.4", "#25bfc6"], ["1", "#075a78"]] },
            sunset: { dir: [0, 0, 0, 1], stops: [["0", "#7c2a72"], ["0.18", "#d8446a"], ["0.42", "#ff7d52"], ["0.66", "#ffb454"], ["1", "#ff7d52"]] },
            foam: { dir: [0, 0, 0.6, 1], stops: [["0", "#ffffff"], ["0.45", "#e9fbfb"], ["1", "#8fd9de"]] },
            disc: { radial: [0.42, 0.36, 0.7], stops: [["0", "#fffbe0"], ["0.6", "#ffe07a"], ["1", "#ffb93c"]] },
            stone: { dir: [0, 0, 0, 1], stops: [["0", "#17708c"], ["0.4", "#0a4259"], ["1", "#031c28"]] },
            pearl: { radial: [0.36, 0.3, 0.8], stops: [["0", "#ffffff"], ["0.5", "#f4e9f6"], ["1", "#a893bd"]] },
        },
    },
    pantheon: {
        bounds: { x: -8, y: 0, w: 256, h: 324 },
        Top: PantheonTop,
        paints: {
            gold: { dir: [0, 0, 1, 0], stops: ROUND_GOLD },
            goldLit: { dir: [0, 0, 1, 1], stops: [["0", "#fff6c8"], ["0.3", "#f8d468"], ["0.7", "#cf9526"], ["1", "#8a5a0c"]] },
            marble: { dir: [0, 0, 1, 1], stops: [["0", "#ffffff"], ["0.5", "#f1ece2"], ["1", "#cfc6b4"]] },
            marbleDark: { dir: [0, 0, 0, 1], stops: [["0", "#ece6d8"], ["0.5", "#c4b9a3"], ["1", "#968a74"]] },
            column: { dir: [0, 0, 1, 0], stops: [["0", "#c9bfa9"], ["0.3", "#ffffff"], ["0.6", "#efe9dd"], ["1", "#a99d86"]] },
            dome: { radial: [0.36, 0.32, 0.85], stops: [["0", "#ffffff"], ["0.55", "#eee8db"], ["1", "#bdb29c"]] },
            prism: { dir: [0, 0, 1, 1], stops: [["0", "#ff8ab2"], ["0.2", "#ffd36b"], ["0.4", "#9ff0b8"], ["0.6", "#86d8ff"], ["0.8", "#a996ff"], ["1", "#ff9be6"]] },
        },
    },
    phantom: {
        bounds: { x: 12, y: 0, w: 216, h: 290 },
        Top: PhantomTop,
        paints: {
            veil: { dir: [0, 0, 0, 1], stops: [["0", "#f6f5ff"], ["0.45", "#cbd0ec"], ["0.8", "#7d84b3"], ["1", "#3e4370"]] },
            hood: { dir: [0, 0, 0, 1], stops: [["0", "#2a2e4e"], ["0.6", "#151829"], ["1", "#0a0b16"]] },
            porcelain: { radial: [0.38, 0.32, 0.8], stops: [["0", "#ffffff"], ["0.55", "#eef0fb"], ["1", "#b5bbdb"]] },
            wisp: { radial: [0.5, 0.5, 0.5], stops: [["0", "#ffffff"], ["0.5", "#bff6ff"], ["1", "#57c7ff"]] },
            silver: { dir: [0, 0, 1, 0], stops: [["0", "#8d93b3"], ["0.3", "#ffffff"], ["0.6", "#dfe3f4"], ["1", "#6f7697"]] },
            void: { dir: [0, 0, 1, 1], stops: [["0", "#c8b6ff"], ["0.4", "#5a3fb0"], ["1", "#120a2e"]] },
            obsidian: { dir: [0, 0, 0, 1], stops: [["0", "#40445e"], ["0.5", "#1d2034"], ["1", "#0c0e1a"]] },
            obsidianDeep: { dir: [0, 0, 0, 1], stops: [["0", "#2c2f47"], ["1", "#06070e"]] },
        },
    },
};
