const FIRST_STEP_MS = 8;

export const runLenisLoop = (lenis) => {
    const { animate } = lenis;
    lenis.updateClassName = () => {};
    const begin = animate.fromTo.bind(animate);
    let frame = 0;

    const step = (time) => {
        lenis.raf(time);
        frame = animate.isRunning ? requestAnimationFrame(step) : 0;
    };

    animate.fromTo = (...args) => {
        begin(...args);
        if (frame) return;
        frame = requestAnimationFrame((time) => {
            lenis.time = time - FIRST_STEP_MS;
            step(time);
        });
    };

    return () => cancelAnimationFrame(frame);
};
