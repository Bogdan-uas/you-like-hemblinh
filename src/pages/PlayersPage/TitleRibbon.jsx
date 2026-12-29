import css from "./Players.module.css";
import { TitleRibbon as Ribbon } from "../SpecialModePage/progress/Cosmetics.jsx";
import { ribbonTint } from "../SpecialModePage/progress/cosmeticLooks.js";
import { levelFx } from "../SpecialModePage/progress/progressUi.js";

export const TitleRibbon = ({ name, level = 0, shine = false }) => <Ribbon name={name} tint={ribbonTint(levelFx(level))} className={css.title} shine={shine} />;
