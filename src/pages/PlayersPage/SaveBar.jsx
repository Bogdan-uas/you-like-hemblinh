import css from "./Players.module.css";
import page from "../SpecialModePage/SpecialModePage.module.css";

export function SaveBar({ changed, saving, label = "Save my profile", onSave, onUndo }) {
    const lock = saving ? page.locked : "";
    return (
        <div className={css.save_bar} data-on={changed || undefined} inert={!changed}>
            <span className={css.save_text} role="status">{saving ? "Saving..." : changed ? "Not saved yet" : ""}</span>
            <button type="button" className={`${page.gamble_button} ${lock}`} disabled={!changed || saving} onClick={onSave}>{label}</button>
            <button type="button" className={`${page.cancel_button} ${lock}`} disabled={!changed || saving} onClick={onUndo}>Undo the changes</button>
        </div>
    );
}
