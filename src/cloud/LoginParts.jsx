import css from "./Login.module.css";
import page from "../pages/SpecialModePage/SpecialModePage.module.css";

export const Pane = ({ shown, onSubmit, children }) => (
    <form
        className={css.pane}
        data-on={shown || undefined}
        inert={!shown}
        onSubmit={(event) => {
            event.preventDefault();
            onSubmit();
        }}
    >
        {children}
    </form>
);

export const Submit = ({ ready, busy, children }) => (
    <button type="submit" className={`${page.gamble_button} ${ready && !busy ? "" : page.locked}`} disabled={!ready || busy}>
        {children}
    </button>
);

export const Choice = ({ label, tabs, value, onPick }) => (
    <div className={css.tabs} role="tablist" aria-label={label}>
        {tabs.map(({ key, label: name }) => (
            <button key={key} type="button" role="tab" className={css.tab} aria-selected={value === key} onClick={() => onPick(key)}>
                {name}
            </button>
        ))}
    </div>
);
