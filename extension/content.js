document.documentElement.dataset.tabCloser = "ready";

window.addEventListener("message", (event) => {
    if (event.source !== window || event.origin !== location.origin) return;
    if (event.data?.source !== "you-like-gambling" || event.data.type !== "close-tab") return;
    chrome.runtime.sendMessage({ type: "close-tab" });
});
