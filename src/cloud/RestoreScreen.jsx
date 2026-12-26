import css from "./Account.module.css";
import page from "../pages/SpecialModePage/SpecialModePage.module.css";

const STEPS = {
    check: "Checking the save...",
    backup: "Backing up your current save...",
    apply: "Loading the save...",
    rollback: "Bringing your old save back...",
};

export default function RestoreScreen({ step = "check", progress = 0, failed = false }) {
    return (
        <div className={css.restore}>
            <div className={css.restore_box} role="status">
                <h1 className={css.restore_title}>{failed ? "Something went wrong" : "One moment!"}</h1>
                {failed ? (
                    <>
                        <p className={css.restore_text}>
                            The browser stopped in the middle of loading your save. Your backup is safe. Try again, or close other programs and tabs first if your disk is full.
                        </p>
                        <button type="button" className={page.gamble_button} onClick={() => window.location.reload()}>
                            Try again
                        </button>
                    </>
                ) : (
                    <>
                        <p className={css.restore_text}>{STEPS[step]} Please don&apos;t close this tab.</p>
                        <span className={css.bar}>
                            <span className={css.bar_fill} style={{ transform: `scaleX(${progress})` }} />
                        </span>
                    </>
                )}
            </div>
        </div>
    );
}
