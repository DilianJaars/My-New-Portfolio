/**
 * An old bookcase of websites. Every website is its own book with its own
 * binding. Click a book and it comes off the shelf in its own way (one spins,
 * one falls to the floor, one somersaults, one swings out), shows its front
 * cover, then opens to show a picture of the website, its description and a
 * link.
 */
import type { WorkItem } from "../shared/types.js";
import { el } from "./dom.js";
import { type BookLook, type Entry, lookFor, lookVars, ornament } from "./book-style.js";

export interface Shelf {
    element: HTMLElement;
    setItems(items: WorkItem[]): void;
}

export interface ShelfOptions {
    label: string;
    /** Extra controls on the right-hand page (edit, delete...). */
    actions?: (item: WorkItem) => HTMLElement | null;
    emptyText?: string;
}

const MIN_BOOKS = 15; // the case is filled out with plain old volumes
const COVER_RATIO = 1.42;

const sleep = (ms: number): Promise<void> => new Promise((resolve) => setTimeout(resolve, ms));

function applyLook(node: HTMLElement, look: BookLook): void {
    for (const [name, value] of Object.entries(lookVars(look))) node.style.setProperty(name, value);
}

function initials(title: string): string {
    const words = title.split(/\s+/).filter(Boolean).slice(0, 2);
    return words.map((word) => word.charAt(0).toUpperCase()).join("") || "W";
}

// ---------- a book's spine (shelf and the spine face of the open book) ----------

function spine(look: BookLook, item: WorkItem | null, tag: "button" | "span"): HTMLElement {
    const node = el(tag, `vol ${look.leather ? "leather" : "cloth"} label-${look.label}`);
    applyLook(node, look);
    node.dataset.orn = String(look.ornament);

    node.append(el("span", "vol-head"), el("span", "vol-foot"), el("span", "vol-wear"));
    for (const at of look.bandPositions) {
        const band = el("i", "band");
        band.style.top = `${at.toFixed(1)}%`;
        node.append(band);
    }

    const label = el("span", "vol-label");
    label.style.top = `${look.labelAt.toFixed(1)}%`;
    if (item) {
        const title = el("span", "vol-title", item.title);
        title.style.fontFamily = look.font;
        title.style.setProperty("--tl", item.title.length > 24 ? "0.64" : item.title.length > 14 ? "0.78" : item.title.length > 10 ? "0.88" : "1");
        title.classList.toggle("caps", look.caps);
        title.classList.toggle("italic", look.italic);
        label.append(title);
    } else {
        label.classList.add("blank");
        label.append(ornament(look.ornament));
    }
    node.append(label);

    const stamp = el("span", "vol-orn");
    stamp.append(ornament((look.ornament + 2) % 5));
    node.append(stamp);
    return node;
}

// ---------- the open book ----------

interface Dims {
    d: number; // cover width
    h: number; // cover height
    t: number; // thickness
}

function measure(look: BookLook): Dims {
    const narrow = window.innerWidth < 760;
    let d = narrow ? Math.min(310, window.innerWidth - 64) : Math.min(340, (window.innerWidth - 150) / 2.25);
    const h = Math.min(d * COVER_RATIO, window.innerHeight - (narrow ? 210 : 190));
    d = Math.min(d, h / COVER_RATIO);
    return { d: Math.round(d), h: Math.round(d * COVER_RATIO), t: Math.round(Math.min(64, Math.max(38, look.w * 0.72))) };
}

function face(name: string): HTMLElement {
    return el("div", `face ${name}`);
}

function buildBook(item: WorkItem, look: BookLook, options: ShelfOptions): HTMLElement {
    const book = el("div", `book ${look.leather ? "leather" : "cloth"}`);
    applyLook(book, look);
    book.dataset.cover = String(look.cover);

    const back = face("f-back");
    const left = face("f-spine");
    left.append(spine(look, item, "span"));
    const right = face("f-right");
    const top = face("f-top");
    const bottom = face("f-bottom");

    // The right-hand page, under the cover.
    const leaf = el("div", "leaf");
    const inner = el("div", "leaf-inner");
    inner.append(el("div", "leaf-rule"));
    inner.append(el("h3", "leaf-title", item.title));
    if (item.image) {
        const mobile = el("img", "leaf-plate");
        mobile.src = item.image;
        mobile.alt = `Screenshot of ${item.title}`;
        inner.append(mobile);
    }
    if (item.tags.length) inner.append(el("p", "leaf-tags", item.tags.join("  ·  ")));
    inner.append(el("p", `leaf-desc${(item.description?.length ?? 0) > 60 ? " dropcap" : ""}`, item.description || "A website I built."));
    const actions = el("div", "leaf-actions");
    if (item.url) {
        const link = el("a", "stamp-link", "Visit the website");
        link.href = item.url;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        link.setAttribute("aria-label", `Visit ${item.title} (opens in a new tab)`);
        actions.append(link);
    }
    const extra = options.actions?.(item);
    if (extra) actions.append(extra);
    if (actions.childElementCount) inner.append(actions);
    inner.append(el("div", "leaf-rule low"));
    leaf.append(inner);

    // The cover: outside, and inside (the picture is pasted in here).
    const cover = el("div", "cover3d");
    const front = el("div", "cover-front");
    for (const corner of ["tl", "tr", "bl", "br"]) front.append(el("i", `cf-corner ${corner}`));
    front.append(el("div", "cf-frame"));
    const crest = el("div", "cf-orn");
    crest.append(ornament(look.ornament));
    const title = el("h3", `cf-title${look.caps ? " caps" : ""}${look.italic ? " italic" : ""}`, item.title);
    title.style.fontFamily = look.font;
    const len = item.title.length;
    title.style.setProperty("--len", len <= 9 ? "1" : len <= 18 ? "0.78" : len <= 30 ? "0.6" : "0.48");
    front.append(crest, title, el("p", "cf-sub", "a website"), el("p", "cf-foot", "Dilian Jaars"));
    const insideFace = el("div", "cover-inside");
    const mount = el("figure", "mount");
    if (item.image) {
        const img = el("img");
        img.src = item.image;
        img.alt = `Screenshot of ${item.title}`;
        mount.append(img);
    } else {
        mount.classList.add("empty");
        mount.append(el("span", "mount-initials", initials(item.title)), el("span", "mount-note", "Picture to follow"));
    }
    for (const corner of ["tl", "tr", "bl", "br"]) mount.append(el("i", `pc ${corner}`));
    mount.append(el("figcaption", "", `Fig. 1. ${item.title}`));
    insideFace.append(mount, el("p", "bookplate", "Ex libris · Dilian Jaars"));
    cover.append(front, insideFace);

    book.append(back, left, right, top, bottom, leaf, cover);
    return book;
}

// ---------- the shelf ----------

export function createShelf(options: ShelfOptions): Shelf {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    const root = el("div", "case-wrap");
    root.setAttribute("role", "region");
    root.setAttribute("aria-label", options.label);
    const bookcase = el("div", "case");
    const row = el("div", "shelf-row");
    const board = el("div", "shelf-board");
    board.setAttribute("aria-hidden", "true");
    const hint = el("p", "shelf-hint");
    bookcase.append(row, board);
    root.append(bookcase, hint);

    let items: WorkItem[] = [];
    let room: HTMLElement | null = null;
    let current = -1;
    let token = 0; // bumped whenever a book opens or closes so old animations stop
    let lastSpine: HTMLElement | null = null;
    let lastKeydown: ((event: KeyboardEvent) => void) | null = null;

    // ----- shelf rendering -----
    function paintShelf(): void {
        const nodes: HTMLElement[] = [];
        items.forEach((item, i) => {
            const look = lookFor(item.id || item.title, i);
            const button = spine(look, item, "button");
            button.setAttribute("aria-label", `Open ${item.title}`);
            button.addEventListener("click", () => void openBook(i, button));
            nodes.push(button);
        });
        const fillers = Math.max(items.length === 0 ? MIN_BOOKS : 0, MIN_BOOKS - items.length);
        for (let f = 0; f < fillers; f++) {
            const filler = spine(lookFor(`filler-${f}`, items.length + f), null, "span");
            filler.setAttribute("aria-hidden", "true");
            nodes.push(filler);
        }
        row.replaceChildren(...nodes);
        hint.textContent =
            items.length === 0
                ? options.emptyText ?? "The shelf is empty for now. New websites will turn up here as I finish them."
                : "Click a book to take it off the shelf.";
    }

    // ----- reading room -----
    function buildRoom(): HTMLElement {
        const node = el("div", "room");
        node.setAttribute("role", "dialog");
        node.setAttribute("aria-modal", "true");
        node.tabIndex = -1;
        const backdrop = el("div", "room-backdrop");
        backdrop.addEventListener("click", () => void closeBook());
        const close = el("button", "room-close", "Close book");
        close.type = "button";
        close.addEventListener("click", () => void closeBook());
        const prev = el("button", "room-nav prev", "←");
        const next = el("button", "room-nav next", "→");
        prev.type = next.type = "button";
        prev.setAttribute("aria-label", "Previous book");
        next.setAttribute("aria-label", "Next book");
        prev.addEventListener("click", () => void step(-1));
        next.addEventListener("click", () => void step(1));
        const scene = el("div", "scene");
        const floor = el("div", "room-floor");
        const dust = el("div", "room-dust");
        const caption = el("p", "room-caption");
        node.append(backdrop, floor, scene, dust, prev, next, close, caption);
        return node;
    }

    function stepTarget(delta: number): number {
        return Math.min(items.length - 1, Math.max(0, current + delta));
    }

    async function step(delta: number): Promise<void> {
        const to = stepTarget(delta);
        if (to === current) return;
        const spineEl = row.querySelectorAll<HTMLElement>("button.vol")[to] ?? null;
        await openBook(to, spineEl);
    }

    function anim(node: Element, frames: Keyframe[], duration: number, easing = "ease", final?: string): Promise<void> {
        if (reduceMotion.matches) {
            if (final !== undefined) (node as HTMLElement).style.transform = final;
            return Promise.resolve();
        }
        const a = node.animate(frames, { duration, easing, fill: "forwards" });
        return a.finished.then(
            () => {
                if (final !== undefined) (node as HTMLElement).style.transform = final;
                a.cancel();
            },
            () => undefined
        );
    }

    async function openBook(index: number, fromSpine: HTMLElement | null): Promise<void> {
        const item = items[index];
        if (!item) return;
        const mine = ++token;
        const switching = Boolean(room);
        const look = lookFor(item.id || item.title, index);
        const { d, h, t } = measure(look);

        if (lastSpine && lastSpine !== fromSpine) lastSpine.classList.remove("is-out");
        lastSpine = fromSpine;
        const startRect = fromSpine?.getBoundingClientRect() ?? null;
        fromSpine?.classList.add("is-out");

        if (!room) {
            room = buildRoom();
            document.body.append(room);
            document.body.classList.add("room-open");
            lastKeydown = (event: KeyboardEvent): void => {
                if ((event.target as HTMLElement | null)?.closest("input, textarea, select, dialog")) return;
                if (event.key === "Escape") void closeBook();
                else if (event.key === "ArrowRight") void step(1);
                else if (event.key === "ArrowLeft") void step(-1);
            };
            document.addEventListener("keydown", lastKeydown);
            room.classList.add("on");
        }
        current = index;
        room.setAttribute("aria-label", `${item.title}, a book`);
        room.style.setProperty("--d", `${d}px`);
        room.style.setProperty("--h", `${h}px`);
        room.style.setProperty("--t", `${t}px`);
        room.querySelector<HTMLButtonElement>(".room-nav.prev")!.hidden = items.length < 2 || index === 0;
        room.querySelector<HTMLButtonElement>(".room-nav.next")!.hidden = items.length < 2 || index === items.length - 1;
        room.querySelector<HTMLElement>(".room-caption")!.textContent = "";
        room.classList.remove("is-reading");

        const scene = room.querySelector<HTMLElement>(".scene")!;
        const book = buildBook(item, look, options);
        const shift = el("div", "shift");
        const fly = el("div", "fly");
        shift.append(book);
        fly.append(shift);
        scene.replaceChildren(fly);

        const closeBtn = room.querySelector<HTMLButtonElement>(".room-close")!;
        if (!switching) closeBtn.focus({ preventScroll: true });

        // Where the book starts: the spot where its spine stood on the shelf.
        const sceneRect = scene.getBoundingClientRect();
        const dx = startRect ? startRect.left + startRect.width / 2 - (sceneRect.left + sceneRect.width / 2) : 0;
        const dy = startRect ? startRect.top + startRect.height / 2 - (sceneRect.top + sceneRect.height / 2) : 0;
        const s0 = startRect ? Math.max(0.2, startRect.height / h) : 0.4;
        const alive = (): boolean => mine === token;

        if (reduceMotion.matches) {
            book.classList.add("is-open");
            shift.style.transform = narrowLayout() ? "none" : `translateX(${d / 2}px)`;
            finishReading();
            return;
        }

        const entry: Entry = look.entry;
        book.style.transform = "rotateY(90deg)";
        const lieDown = Math.round(h * 0.5 * (1 - Math.cos((62 * Math.PI) / 180)));
        const liftUp = Math.round(h * 0.5 * (1 - Math.cos((16 * Math.PI) / 180)));

        if (entry === "spin") {
            await Promise.all([
                anim(fly, [
                    { transform: `translate(${dx}px, ${dy}px) scale(${s0})` },
                    { transform: "translate(0, 0) scale(1.06)", offset: 0.7 },
                    { transform: "translate(0, 0) scale(1)" },
                ], 1900, "cubic-bezier(.3,.7,.2,1)", "none"),
                anim(book, [{ transform: "rotateY(90deg)" }, { transform: "rotateY(-360deg)" }], 1900, "cubic-bezier(.45,.05,.2,1)", "rotateY(0deg)"),
            ]);
        } else if (entry === "flip") {
            await Promise.all([
                anim(fly, [
                    { transform: `translate(${dx}px, ${dy}px) scale(${s0})` },
                    { transform: `translate(${dx * 0.3}px, ${-h * 0.35}px) scale(1.15)`, offset: 0.5 },
                    { transform: "translate(0, 0) scale(1)" },
                ], 1500, "cubic-bezier(.3,.7,.3,1)", "none"),
                anim(book, [{ transform: "rotateX(0deg) rotateY(90deg)" }, { transform: "rotateX(-360deg) rotateY(0deg)" }], 1500, "cubic-bezier(.4,.1,.2,1)", "rotateY(0deg)"),
            ]);
        } else if (entry === "swing") {
            await Promise.all([
                anim(fly, [
                    { transform: `translate(${dx}px, ${dy}px) scale(${s0})` },
                    { transform: "translate(0, 0) scale(1)" },
                ], 800, "cubic-bezier(.25,.8,.3,1)", "none"),
                anim(book, [
                    { transform: "rotateY(90deg)" },
                    { transform: "rotateY(-42deg)", offset: 0.4 },
                    { transform: "rotateY(16deg)", offset: 0.62 },
                    { transform: "rotateY(-7deg)", offset: 0.8 },
                    { transform: "rotateY(0deg)" },
                ], 2200, "ease-in-out", "rotateY(0deg)"),
            ]);
        } else {
            // fall: it tips off the shelf, drops to the floor, bounces and lies there
            const floorY = h * 0.08;
            await Promise.all([
                anim(fly, [
                    { transform: `translate(${dx}px, ${dy}px) scale(${s0}) rotate(0deg)`, easing: "ease-in" },
                    { transform: `translate(${dx * 0.7}px, ${dy + 60}px) scale(${s0 * 1.1}) rotate(120deg)`, offset: 0.2, easing: "ease-in" },
                    { transform: `translate(0px, ${floorY}px) scale(1) rotate(360deg)`, offset: 0.55, easing: "ease-out" },
                    { transform: `translate(0px, ${floorY - 46}px) scale(1) rotate(360deg)`, offset: 0.68, easing: "ease-in" },
                    { transform: `translate(0px, ${floorY}px) scale(1) rotate(360deg)`, offset: 0.78, easing: "ease-out" },
                    { transform: `translate(0px, ${floorY - 14}px) scale(1) rotate(360deg)`, offset: 0.87, easing: "ease-in" },
                    { transform: `translate(0px, ${floorY}px) scale(1) rotate(360deg)` },
                ], 2000, "linear", `translate(0px, ${floorY}px)`),
                anim(book, [{ transform: "rotateY(90deg)" }, { transform: "rotateY(90deg)", offset: 0.5 }, { transform: "rotateY(0deg)" }], 2000, "ease-in-out", "rotateY(0deg)"),
            ]);
            if (!alive()) return;
            room.querySelector(".room-dust")!.classList.remove("puff");
            void (room.querySelector(".room-dust") as HTMLElement).offsetWidth;
            room.querySelector(".room-dust")!.classList.add("puff");
            // topple back and lie on the floor
            await anim(book, [{ transform: "rotateX(0deg) translateY(0px)" }, { transform: `rotateX(62deg) translateY(${lieDown}px)` }], 700, "cubic-bezier(.5,0,.5,1)", `rotateX(62deg) translateY(${lieDown}px)`);
            if (!alive()) return;
        }
        if (!alive()) return;

        // The front cover, on show.
        room.classList.add("front");
        await sleep(entry === "fall" ? 500 : 900);
        if (!alive()) return;

        // Open: the cover swings back and the book slides across to centre the spread.
        const slide = narrowLayout() ? "none" : `translateX(${d / 2}px)`;
        book.classList.add("is-open");
        const jobs: Promise<void>[] = [
            anim(shift, [{ transform: "translateX(0px)" }, { transform: slide === "none" ? "translateX(0px)" : slide }], 1500, "ease-in-out", slide),
        ];
        if (entry === "fall") {
            jobs.push(
                sleep(500).then(() =>
                    anim(book, [{ transform: `rotateX(62deg) translateY(${lieDown}px)` }, { transform: `rotateX(16deg) translateY(${liftUp}px)` }], 1300, "ease-in-out", `rotateX(16deg) translateY(${liftUp}px)`)
                )
            );
        } else {
            jobs.push(anim(book, [{ transform: "rotateX(9deg)" }, { transform: "rotateX(0deg)" }], 1500, "ease-in-out", "rotateX(0deg)"));
        }
        await Promise.all(jobs);
        if (!alive()) return;
        finishReading();

        function finishReading(): void {
            room?.classList.add("is-reading");
            const caption = room?.querySelector<HTMLElement>(".room-caption");
            if (caption) caption.textContent = items.length > 1 ? "Use the arrows or your arrow keys for the next book." : "";
        }
    }

    function narrowLayout(): boolean {
        return window.innerWidth < 760;
    }

    async function closeBook(): Promise<void> {
        if (!room) return;
        const mine = ++token;
        const node = room;
        const book = node.querySelector<HTMLElement>(".book");
        const fly = node.querySelector<HTMLElement>(".fly");
        node.classList.remove("is-reading", "front");
        for (const target of [book, fly, node.querySelector<HTMLElement>(".shift")]) {
            target?.getAnimations().forEach((a) => a.cancel());
        }
        if (book && !reduceMotion.matches) {
            book.classList.remove("is-open");
            const shift = node.querySelector<HTMLElement>(".shift");
            if (shift) await anim(shift, [{ transform: shift.style.transform || "none" }, { transform: "translateX(0px)" }], 700, "ease-in-out", "translateX(0px)");
            if (mine !== token) return;
            await sleep(250);
            if (mine !== token) return;
        }
        node.classList.remove("on");
        if (!reduceMotion.matches) await sleep(280);
        if (mine !== token) return;
        node.remove();
        room = null;
        current = -1;
        document.body.classList.remove("room-open");
        if (lastKeydown) document.removeEventListener("keydown", lastKeydown);
        lastKeydown = null;
        lastSpine?.classList.remove("is-out");
        lastSpine?.focus({ preventScroll: true });
        lastSpine = null;
    }

    paintShelf();

    return {
        element: root,
        setItems(next: WorkItem[]): void {
            const open = room && current >= 0 ? items[current]?.id : undefined;
            items = next;
            paintShelf();
            if (room) {
                const index = items.findIndex((item) => item.id === open);
                if (index < 0) void closeBook();
                else {
                    current = index;
                    // an edit or delete happened while a book was open: show it again
                    const spineEl = row.querySelectorAll<HTMLElement>("button.vol")[index] ?? null;
                    void openBook(index, spineEl);
                }
            }
        },
    };
}
