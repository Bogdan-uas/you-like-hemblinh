import * as real from "react/jsx-dev-runtime";
import * as own from "./jsxDevRuntime.js";
import { hasOwnPage } from "./language.js";

export const Fragment = real.Fragment;

export const { jsxDEV } = hasOwnPage ? own : real;

export const __textJsxDEV = hasOwnPage ? own.__textJsxDEV : real.jsxDEV;
