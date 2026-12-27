import page from "../SpecialModePage/SpecialModePage.module.css";
import toast from "../SpecialModePage/logic/renderSafeToast.js";

const copy = async (slug) => {
    try {
        await navigator.clipboard.writeText(`${window.location.origin}/players/${encodeURIComponent(slug)}`);
        toast.always("The link is copied!", { icon: "🔗", duration: 2000 });
    } catch {
        toast.error("The link couldn't be copied. You can copy it from the address bar.", { duration: 4000 });
    }
};

export const CopyLink = ({ slug }) => (
    <button type="button" className={page.gamble_button} onClick={() => copy(slug)}>Copy the link</button>
);
