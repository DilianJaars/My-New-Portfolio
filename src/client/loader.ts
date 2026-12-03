/**
 * The loading screen on the home page. It shows the logo and a progress bar
 * once per visit, waits for the page and fonts, then lifts away.
 */
const loader = document.getElementById("loader");

if (loader) {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const minimum = reduce ? 500 : 1700;
    const started = performance.now();

    const pageLoaded = new Promise<void>((resolve) => {
        if (document.readyState === "complete") resolve();
        else window.addEventListener("load", () => resolve(), { once: true });
    });
    const fontsReady: Promise<unknown> = document.fonts ? document.fonts.ready.catch(() => undefined) : Promise.resolve();

    void Promise.all([pageLoaded, fontsReady]).then(() => {
        const wait = Math.max(0, minimum - (performance.now() - started));
        window.setTimeout(() => {
            loader.classList.add("done");
            try {
                sessionStorage.setItem("dj_loaded", "1");
            } catch {
                // private windows can refuse storage; the loader just shows again next visit
            }
            window.setTimeout(() => {
                loader.remove();
                document.documentElement.classList.add("seen");
            }, 600);
        }, wait);
    });
}
