/**
 * Every website gets its own old book. The look is worked out from the
 * website's id and title, so a book keeps the same binding every visit and no
 * two neighbours look alike.
 */

export interface Palette {
    c: string; // cloth or leather
    dark: string;
    light: string;
    foil: string; // gilt or silver stamping
    label: string; // paper label
    ink: string; // ink used on the paper label
}

export type Entry = "spin" | "fall" | "flip" | "swing";

export interface BookLook {
    /** how this book comes off the shelf */
    entry: Entry;
    palette: Palette;
    leather: boolean;
    /** spine height on the shelf, in px */
    h: number;
    /** spine width on the shelf, in px */
    w: number;
    bands: number;
    bandPositions: number[];
    ornament: number;
    cover: number;
    label: "paper" | "gilt" | "panel";
    labelAt: number;
    font: string;
    caps: boolean;
    italic: boolean;
    tilt: number;
    wear: number;
    fade: number;
    stainX: number;
    stainY: number;
    seed: number;
}

const PALETTES: Palette[] = [
    { c: "#6b1f1f", dark: "#35090b", light: "#93423a", foil: "#d9b865", label: "#e8d9b0", ink: "#3a1511" },
    { c: "#27493a", dark: "#10241b", light: "#46705a", foil: "#d4b460", label: "#e4d6ac", ink: "#14281e" },
    { c: "#1f2f55", dark: "#0c1530", light: "#41578a", foil: "#d8bb70", label: "#e6dab4", ink: "#101b3a" },
    { c: "#8a5a2b", dark: "#4a2c10", light: "#b78447", foil: "#f0d58a", label: "#ead9ac", ink: "#3f240e" },
    { c: "#1d1a19", dark: "#090808", light: "#443d39", foil: "#cfae5a", label: "#dccda4", ink: "#1b1512" },
    { c: "#a47c1f", dark: "#5c4308", light: "#cfa64a", foil: "#3b2a07", label: "#efe2b9", ink: "#43300a" },
    { c: "#4d1f3a", dark: "#240b1b", light: "#76405e", foil: "#d9bb78", label: "#e5d6b3", ink: "#2c0f21" },
    { c: "#2f5558", dark: "#122a2c", light: "#53827f", foil: "#e0c984", label: "#e3d9b5", ink: "#142c2d" },
    { c: "#58637c", dark: "#2a3144", light: "#8591a8", foil: "#ecdca0", label: "#e8dfc0", ink: "#242b3b" },
    { c: "#8c3f1d", dark: "#471c09", light: "#b8683d", foil: "#e8cf8c", label: "#ecdcb2", ink: "#481f0c" },
    { c: "#5a5230", dark: "#2b2713", light: "#847b4f", foil: "#e1c987", label: "#e6dbb0", ink: "#2e2915" },
    { c: "#7d2d3f", dark: "#3d1119", light: "#a45565", foil: "#dfc17a", label: "#ead9b6", ink: "#3b121c" },
];

const FONTS = [
    "Georgia, 'Times New Roman', serif",
    "'Palatino Linotype', Palatino, 'Book Antiqua', Georgia, serif",
    "'Iowan Old Style', 'Hoefler Text', Baskerville, Georgia, serif",
    "Didot, 'Bodoni MT', 'Times New Roman', serif",
    "Garamond, 'EB Garamond', 'Times New Roman', serif",
];

export function hashString(text: string): number {
    let h = 2166136261;
    for (let i = 0; i < text.length; i++) {
        h ^= text.charCodeAt(i);
        h = Math.imul(h, 16777619);
    }
    return h >>> 0;
}

function random(seed: number): () => number {
    let a = seed >>> 0;
    return () => {
        a = (a + 0x6d2b79f5) >>> 0;
        let t = a;
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

export function lookFor(key: string, index: number): BookLook {
    const seed = hashString(key);
    const r = random(seed);
    // Walk the palette by index so neighbours differ, with the seed as an offset.
    const palette = PALETTES[(Math.floor(r() * PALETTES.length) + index * 5) % PALETTES.length]!;
    const bands = 2 + Math.floor(r() * 4); // 2 to 5
    const bandPositions: number[] = [];
    const top = 9 + r() * 4;
    const bottom = 91 - r() * 4;
    for (let b = 0; b < bands; b++) {
        bandPositions.push(bands === 1 ? 50 : top + ((bottom - top) * b) / (bands - 1));
    }
    const ENTRIES: Entry[] = ["spin", "fall", "flip", "swing"];
    return {
        entry: ENTRIES[index % ENTRIES.length]!,
        palette,
        leather: r() > 0.42,
        h: Math.round(262 + r() * 58),
        w: Math.round(50 + r() * 36),
        bands,
        bandPositions,
        ornament: Math.floor(r() * 5),
        cover: Math.floor(r() * 4),
        label: (["paper", "gilt", "panel"] as const)[Math.floor(r() * 3)]!,
        labelAt: 38 + r() * 10,
        font: FONTS[Math.floor(r() * FONTS.length)]!,
        caps: r() > 0.35,
        italic: r() > 0.8,
        tilt: r() > 0.72 ? (r() - 0.5) * 3.2 : 0,
        wear: 0.35 + r() * 0.65,
        fade: 0.08 + r() * 0.3,
        stainX: 15 + r() * 70,
        stainY: 15 + r() * 70,
        seed,
    };
}

/** CSS custom properties that carry a book's look. */
export function lookVars(look: BookLook): Record<string, string> {
    const p = look.palette;
    return {
        "--c": p.c,
        "--c-dark": p.dark,
        "--c-light": p.light,
        "--foil": p.foil,
        "--paper-label": p.label,
        "--label-ink": p.ink,
        "--vh": `${look.h}px`,
        "--vw": `${look.w}px`,
        "--tilt": `${look.tilt.toFixed(2)}deg`,
        "--wear": look.wear.toFixed(2),
        "--fade": look.fade.toFixed(2),
        "--stain-x": `${look.stainX.toFixed(0)}%`,
        "--stain-y": `${look.stainY.toFixed(0)}%`,
        "--font": look.font,
    };
}

const SVG_NS = "http://www.w3.org/2000/svg";

interface Piece {
    d: string;
    fill?: boolean;
}

const ORNAMENTS: Piece[][] = [
    [{ d: "M10 1.5 18.5 10 10 18.5 1.5 10Z" }, { d: "M10 6 14 10 10 14 6 10Z", fill: true }],
    [{ d: "M10 1v5M10 14v5M1 10h5M14 10h5" }, { d: "M10 7a3 3 0 1 1 0 6 3 3 0 1 1 0-6Z", fill: true }],
    [{ d: "M10 1l2.2 5.8L18 5l-3.6 5 3.6 5-5.8-1.8L10 19l-2.2-5.8L2 15l3.6-5L2 5l5.8 1.8z", fill: true }],
    [
        { d: "M10 2C6.5 6 6.5 10 10 12.5 13.5 10 13.5 6 10 2Z", fill: true },
        { d: "M10 12.5C6 12.5 3.5 14.5 2.5 18M10 12.5c4 0 6.5 2 7.5 5.5" },
        { d: "M7 14.5h6" },
    ],
    [
        { d: "M10 2a8 8 0 1 1 0 16 8 8 0 1 1 0-16Z" },
        { d: "M10 5.5a4.5 4.5 0 1 1 0 9 4.5 4.5 0 1 1 0-9Z" },
        { d: "M10 8.6a1.4 1.4 0 1 1 0 2.8 1.4 1.4 0 1 1 0-2.8Z", fill: true },
    ],
];

/** A small stamped ornament, drawn in the book's foil colour. */
export function ornament(kind: number): SVGSVGElement {
    const svg = document.createElementNS(SVG_NS, "svg");
    svg.setAttribute("viewBox", "0 0 20 20");
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("focusable", "false");
    svg.classList.add("orn");
    for (const piece of ORNAMENTS[kind % ORNAMENTS.length]!) {
        const path = document.createElementNS(SVG_NS, "path");
        path.setAttribute("d", piece.d);
        path.setAttribute("fill", piece.fill ? "currentColor" : "none");
        path.setAttribute("stroke", "currentColor");
        path.setAttribute("stroke-width", "1.15");
        path.setAttribute("stroke-linejoin", "round");
        path.setAttribute("stroke-linecap", "round");
        svg.append(path);
    }
    return svg;
}
