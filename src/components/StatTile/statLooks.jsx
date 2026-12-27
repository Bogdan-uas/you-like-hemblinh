import { FaArrowTrendUp, FaBolt, FaBroom, FaBullseye, FaCalendarDay, FaCircleCheck, FaCloudRain, FaClock, FaCoins, FaCrown, FaDice, FaEarthEurope, FaFeather, FaFire, FaFireFlameCurved, FaFutbol, FaGem, FaInfinity, FaLocationCrosshairs, FaMedal, FaMountain, FaRegCircle, FaRocket, FaSackDollar, FaScaleBalanced, FaShieldHalved, FaSkull, FaSnowflake, FaStar, FaTrophy, FaUmbrella, FaWandMagicSparkles } from "react-icons/fa6";
import css from "./StatTile.module.css";
import gambling from "../../pages/GamblingPage/GamblingPage.module.css";
import { difficultyName } from "../../pages/GamblingPage/logic/config.js";
import { DIFFICULTY_LOOK, titleClassOf } from "../../pages/GamblingPage/logic/look.js";

const LOOKS = {
    champion: { tint: "#e3b012", ink: "#a87400", icon: FaCrown },
    finish: { tint: "#e3b012", ink: "#a87400", icon: FaTrophy },
    medal: { tint: "#e3b012", ink: "#a87400", icon: FaMedal },
    star: { tint: "#e3b012", ink: "#a87400", icon: FaStar },
    jackpot: { tint: "#e3b012", ink: "#a87400", icon: FaCoins },
    win: { tint: "#3bb35c", ink: "#1f7a3a", icon: FaSackDollar },
    superJackpot: { tint: "#ff4dd2", ink: "#8b5cf6", icon: FaGem },
    upset: { tint: "#a78bfa", ink: "#6d3fd4", icon: FaBolt },
    comeback: { tint: "#4aa3ff", ink: "#1c62c4", icon: FaArrowTrendUp },
    perfect: { tint: "#2ecc8f", ink: "#0c8257", icon: FaCircleCheck },
    streak: { tint: "#ff8a00", ink: "#d8430b", icon: FaFire },
    extended: { tint: "#5a2270", ink: "#1c0726", icon: FaInfinity },
    daily: { tint: "#ff9f43", ink: "#ff5e7e", icon: FaCalendarDay },
    aim: { tint: "#19b5c9", ink: "#0b6f7f", icon: FaBullseye },
    sweep: { tint: "#ff7ab8", ink: "#b82a72", icon: FaBroom },
    overtime: { tint: "#7c8cff", ink: "#3a47c9", icon: FaClock },
    decider: { tint: "#8f99b3", ink: "#475069", icon: FaScaleBalanced },
    bagel: { tint: "#d9a066", ink: "#8a5220", icon: FaRegCircle },
    penalty: { tint: "#8bc34a", ink: "#4c7a12", icon: FaFutbol },
    close: { tint: "#6cc6ff", ink: "#1878b8", icon: FaFeather },
    peak: { tint: "#6cc6ff", ink: "#1878b8", icon: FaMountain },
    longShot: { tint: "#ff6b6b", ink: "#b81f3c", icon: FaLocationCrosshairs },
    shield: { tint: "#5b9dff", ink: "#2456b8", icon: FaShieldHalved },
    insurance: { tint: "#5b9dff", ink: "#2456b8", icon: FaUmbrella },
    boost: { tint: "#b57bff", ink: "#6a2bc9", icon: FaRocket },
    reroll: { tint: "#b57bff", ink: "#6a2bc9", icon: FaDice },
    twist: { tint: "#e06bff", ink: "#8f1fb8", icon: FaWandMagicSparkles },
    world: { tint: "#3fb6a8", ink: "#126b61", icon: FaEarthEurope },
    nemesis: { tint: "#e0504f", ink: "#8f1f1f", icon: FaSkull },
    cold: { tint: "#8fd3ff", ink: "#2c7fb0", icon: FaSnowflake },
    rain: { tint: "#8fa9c9", ink: "#3f5f85", icon: FaCloudRain },
    wild: { tint: "#ff6b3d", ink: "#b8330b", icon: FaFireFlameCurved },
};

const NOTHING = /^[+-]?0(?:%|x| ?\/.*)?$/;

export const isNothing = (value) => value == null || NOTHING.test(String(value));

export const difficultyLookOf = (difficulty) => {
    const look = DIFFICULTY_LOOK[difficulty];
    if (!look) return { value: "None yet" };
    return { value: difficultyName(difficulty), look: "difficulty", vars: { "--tint": look.accent, "--tint-2": look.accent2 }, valueClass: titleClassOf(difficulty, gambling) };
};

export const lookOf = (look, value, vars = null) => {
    if (!look || isNothing(value)) return { className: "", icon: null };
    const { tint, ink, icon: Icon } = LOOKS[look] ?? {};
    return {
        className: css.tile,
        "data-look": look,
        style: vars ?? { "--tint": tint, "--tint-2": ink },
        icon: Icon ? <Icon className={css.tile_icon} aria-hidden="true" /> : null,
    };
};
