import "./fx.js";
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

// Light and dark theme toggle in the header.
const header = document.querySelector(".site-header .wrap");
if (header) {
    const root = document.documentElement;
    const toggle = document.createElement("button");
    toggle.type = "button";
    toggle.className = "theme-toggle";
    const ns = "http://www.w3.org/2000/svg";
    const icon = document.createElementNS(ns, "svg");
    icon.setAttribute("viewBox", "0 0 24 24");
    icon.setAttribute("fill", "none");
    icon.setAttribute("stroke", "currentColor");
    icon.setAttribute("stroke-width", "2");
    icon.setAttribute("stroke-linecap", "round");
    icon.setAttribute("stroke-linejoin", "round");
    icon.setAttribute("aria-hidden", "true");
    toggle.append(icon);
    const SUN = ["M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Z", "M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"];
    const MOON = ["M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z"];
    const paintIcon = (dark: boolean): void => {
        icon.replaceChildren(
            ...(dark ? SUN : MOON).map((d) => {
                const path = document.createElementNS(ns, "path");
                path.setAttribute("d", d);
                return path;
            })
        );
        toggle.setAttribute("aria-label", dark ? "Switch to light mode" : "Switch to dark mode");
        toggle.title = dark ? "Light mode" : "Dark mode";
        toggle.setAttribute("aria-pressed", String(dark));
    };
    paintIcon(root.getAttribute("data-theme") === "dark");
    toggle.addEventListener("click", () => {
        const dark = root.getAttribute("data-theme") !== "dark";
        if (dark) root.setAttribute("data-theme", "dark");
        else root.removeAttribute("data-theme");
        try {
            localStorage.setItem("dj_theme", dark ? "dark" : "light");
        } catch {
            // storage can be blocked; the choice just lasts until the page is closed
        }
        paintIcon(dark);
    });
    header.append(toggle);
}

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
        window.setTimeout(() => window.location.assign(url.href), 120);
    });
}

export {};
