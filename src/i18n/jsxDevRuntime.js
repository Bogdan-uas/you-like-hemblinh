import * as real from "react/jsx-dev-runtime";
import { isMotionComponent } from "framer-motion";
import { active, translateProps } from "./translate.js";

export const Fragment = real.Fragment;

export const jsxDEV = (type, props, ...rest) => real.jsxDEV(type, active && typeof type === "string" ? translateProps(props) : props, ...rest);

export const __textJsxDEV = (type, props, ...rest) => real.jsxDEV(type, active ? translateProps(props, isMotionComponent(type)) : props, ...rest);
