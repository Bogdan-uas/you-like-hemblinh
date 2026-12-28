import "./index.css";
import { prepareLanguage } from "./i18n/language.js";

prepareLanguage().finally(() => import("./start.jsx"));
