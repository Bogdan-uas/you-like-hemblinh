import { useEffect, useState } from "react";

const MODAL_SELECTOR = [
    "[class*='restart_modal']",
    "[class*='modal_overlay']",
    "[class*='settings_overlay']",
    "[class*='tournament_picker_overlay']",
    "[class*='breakdown_modal']",
    "[role='dialog']",
    "[aria-modal='true']",
].join(", ");

const isShown = (element) => {
    const rect = element.getBoundingClientRect();
    return rect.width > 0 && rect.height > 0;
};

const LATE_CHECKS = [120, 400];

const holdsModal = (node) => node.nodeType === 1 && (node.matches(MODAL_SELECTOR) || node.querySelector(MODAL_SELECTOR) !== null);

export function useModalPresence() {
    const [isModalOpen, setIsModalOpen] = useState(false);

    useEffect(() => {
        let frame = 0;
        let modals = [];
        let timers = [];

        const read = () => {
            const isOpen = modals.some(isShown);
            setIsModalOpen(isOpen);
            return isOpen;
        };
        const check = () => {
            frame = 0;
            modals = [...document.querySelectorAll(MODAL_SELECTOR)];
            timers.forEach(clearTimeout);
            timers = read() || !modals.length ? [] : LATE_CHECKS.map((delay) => setTimeout(read, delay));
        };
        const schedule = () => {
            if (!frame) frame = requestAnimationFrame(check);
        };
        const matters = ({ type, target, addedNodes, removedNodes }) => {
            if (type === "attributes") return target.matches(MODAL_SELECTOR) || modals.some((modal) => target.contains(modal));
            return [...addedNodes].some(holdsModal) || (removedNodes.length > 0 && modals.some((modal) => !modal.isConnected));
        };

        const observer = new MutationObserver((records) => {
            if (!frame && records.some(matters)) schedule();
        });
        observer.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["class", "role", "aria-modal"] });
        schedule();

        return () => {
            observer.disconnect();
            if (frame) cancelAnimationFrame(frame);
            timers.forEach(clearTimeout);
        };
    }, []);

    return isModalOpen;
}
