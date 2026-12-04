// Keeps the footer year current.
document.querySelectorAll<HTMLElement>("[data-year]").forEach((node) => {
    node.textContent = String(new Date().getFullYear());
});

// The menu stays hidden until the visitor clicks the name in the header.
const toggle = document.getElementById("brandToggle");
const menu = document.getElementById("siteNav");

if (toggle && menu) {
    const setOpen = (open: boolean): void => {
        menu.hidden = !open;
        toggle.setAttribute("aria-expanded", String(open));
        toggle.title = open ? "Hide menu" : "Show menu";
    };

    const isOpen = (): boolean => !menu.hidden;

    toggle.addEventListener("click", () => setOpen(!isOpen()));

    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && isOpen()) {
            setOpen(false);
            toggle.focus();
        }
    });
}

// Scroll progress bar and back-to-top button.
const bar = document.createElement("div");
bar.className = "scroll-progress";
bar.setAttribute("aria-hidden", "true");
const top = document.createElement("button");
top.type = "button";
top.className = "to-top";
top.textContent = "\u2191";
top.setAttribute("aria-label", "Back to top");
top.hidden = true;
document.body.append(bar, top);

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
let ticking = false;
const paint = (): void => {
    ticking = false;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const y = window.scrollY;
    bar.style.transform = `scaleX(${max > 0 ? Math.min(1, y / max) : 0})`;
    top.hidden = y < 600;
};
window.addEventListener(
    "scroll",
    () => {
        if (!ticking) {
            ticking = true;
            requestAnimationFrame(paint);
        }
    },
    { passive: true }
);
top.addEventListener("click", () => window.scrollTo({ top: 0, behavior: reduceMotion.matches ? "auto" : "smooth" }));
paint();

// Footer link to the basketball game.
const footerList = document.querySelector(".site-footer ul");
if (footerList) {
    const item = document.createElement("li");
    const play = document.createElement("a");
    play.href = "/play.html";
    play.textContent = "Play the game";
    item.append(play);
    footerList.append(item);
}

// Page transitions. Browsers with cross-page view transitions do it in CSS; for
// the rest, fade the page out before leaving and fade the next one in.
const hasViewTransitions = "CSSViewTransitionRule" in (window as unknown as Record<string, unknown>);
if (!hasViewTransitions && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const root = document.documentElement;
    root.classList.add("vt-fallback");
    window.addEventListener("pageshow", (event) => {
        if (event.persisted) root.classList.remove("vt-leaving");
    });
    document.addEventListener("click", (event) => {
        if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        const link = (event.target as Element | null)?.closest<HTMLAnchorElement>("a[href]");
        if (!link || link.target === "_blank" || link.hasAttribute("download")) return;
        const url = new URL(link.href, window.location.href);
        const samePage = url.pathname === window.location.pathname && url.search === window.location.search;
        if (url.origin !== window.location.origin || samePage || !/^https?:$/.test(url.protocol)) return;
        event.preventDefault();
        root.classList.add("vt-leaving");
        window.setTimeout(() => window.location.assign(url.href), 200);
    });
}

export {};
