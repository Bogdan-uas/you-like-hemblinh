import * as real from "react/jsx-runtime";
import { isMotionComponent } from "framer-motion";
import { active, translateProps } from "./translate.js";

export const Fragment = real.Fragment;

export const jsx = (type, props, key) => real.jsx(type, active && typeof type === "string" ? translateProps(props) : props, key);

export const jsxs = (type, props, key) => real.jsxs(type, active && typeof type === "string" ? translateProps(props) : props, key);

export const __textJsx = (type, props, key) => real.jsx(type, active ? translateProps(props, isMotionComponent(type)) : props, key);

export const __textJsxs = (type, props, key) => real.jsxs(type, active ? translateProps(props, isMotionComponent(type)) : props, key);
