import { useEffect } from "react";
import { FaKey } from "react-icons/fa6";
import toast from "../logic/renderSafeToast.js";
import { onChestPart } from "./progressStore.js";
import { SHOPKEEPER } from "./shopkeeper.js";
import fx from "../../../festive/Festive.module.css";

const NOTES = {
    special: "Something small fell out of the champion's trophy as it was lifted: a golden piece of a very old key.",
    gambling: "Someone left a piece of a very old key on the gambling table. It's warm, as if it had been waiting for you.",
};

export function ChestNotice() {
    useEffect(
        () =>
            onChestPart((part) => {
                if (!NOTES[part]) return;
                toast.always(
                    <span>
                        <b>A key piece!</b> {NOTES[part]} {SHOPKEEPER} might know what it opens.
                    </span>,
                    { icon: <FaKey className={fx.toast_icon} />, accent: "#e8c36a", duration: 9000 }
                );
            }),
        []
    );
    return null;
}
