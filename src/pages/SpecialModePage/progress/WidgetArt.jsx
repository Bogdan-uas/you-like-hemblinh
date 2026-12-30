import wg from "./Widgets.module.css";

const ARTS = {
    aurora: [wg.curtain_a, wg.curtain_b, wg.land],
    carbon: [wg.sweep],
    goldPlate: [wg.sweep],
};

export function WidgetArt({ kind }) {
    const layers = ARTS[kind];
    if (!layers) return null;
    return (
        <span className={wg.art} aria-hidden="true">
            {layers.map((layer) => (
                <span key={layer} className={layer} />
            ))}
        </span>
    );
}
