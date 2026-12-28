import { hasOwnPage } from "./language.js";
import * as texts from "./translate.js";

const plainText = (strings, ...values) => strings.reduce((sum, part, i) => sum + (i ? values[i - 1] : "") + part, "");

export const __parts = hasOwnPage ? texts.__parts : (children) => children;

export const __text = hasOwnPage ? texts.__text : plainText;
