import * as real from "react/jsx-runtime";
import * as own from "./jsxRuntime.js";
import { hasOwnPage } from "./language.js";

export const Fragment = real.Fragment;

export const { jsx, jsxs } = hasOwnPage ? own : real;

export const __textJsx = hasOwnPage ? own.__textJsx : real.jsx;

export const __textJsxs = hasOwnPage ? own.__textJsxs : real.jsxs;
