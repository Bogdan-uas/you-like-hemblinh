import css from "./Players.module.css";
import cos from "../SpecialModePage/progress/Cosmetics.module.css";

export const TitleRibbon = ({ name }) => <span className={`${cos.title_ribbon} ${css.title}`}>{name}</span>;
