import ph from "./Phantom.module.css";
import { PhantomCrest } from "./PhantomCrest.jsx";

export function PhantomBackdrop({ replay = false }) {
    return (
        <span className={ph.backdrop} data-replay={replay || undefined} aria-hidden="true">
            <span className={ph.backdrop_moon} />
            <span className={ph.backdrop_fog} />
            <span className={ph.backdrop_fog} data-slow="" />
            <span className={ph.backdrop_fog} data-low="" />
            <span className={ph.backdrop_crest}>
                <PhantomCrest size={520} glow={false} />
            </span>
            <span className={ph.backdrop_veil} />
        </span>
    );
}
