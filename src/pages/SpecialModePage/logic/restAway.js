let observer = null;
let count = 0;

const onChange = (entries) => entries.forEach(({ target, isIntersecting }) => {
    if (isIntersecting) target.removeAttribute("data-away");
    else target.setAttribute("data-away", "");
});

export const restAway = (element) => {
    if (!element || typeof IntersectionObserver !== "function") return undefined;
    observer ??= new IntersectionObserver(onChange, { rootMargin: "160px" });
    observer.observe(element);
    count += 1;
    return () => {
        observer?.unobserve(element);
        count -= 1;
        if (count) return;
        observer?.disconnect();
        observer = null;
    };
};
