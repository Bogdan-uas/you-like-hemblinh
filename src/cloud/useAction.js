import { useState } from "react";
import toast from "../pages/SpecialModePage/logic/renderSafeToast.js";
import { errorText } from "./messages.js";

export const useAction = () => {
    const [busy, setBusy] = useState(false);
    const run = async (action, done = null) => {
        if (busy) return;
        setBusy(true);
        try {
            await action();
            if (done) toast.always(done, { icon: "👋", duration: 2500 });
        } catch (error) {
            if (error.code !== "cancelled") toast.error(errorText(error), { duration: 7000 });
            if (!error.code) console.error(error);
        }
        setBusy(false);
    };
    return { busy, run };
};
