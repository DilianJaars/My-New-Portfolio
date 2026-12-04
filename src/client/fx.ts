/**
 * Small touches for visitors with a mouse: a soft ring that follows the
 * pointer and grows over links, and a slight tilt on the price cards. Nothing
 * here runs on touch screens or for people who ask for reduced motion.
 */
const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

if (finePointer && !reduceMotion) {
    // ----- cursor ring -----
    const ring = document.createElement("div");
    ring.className = "cursor-ring";
    ring.setAttribute("aria-hidden", "true");
    document.body.append(ring);

    let targetX = 0;
    let targetY = 0;
    let x = 0;
    let y = 0;
    let running = false;

    const follow = (): void => {
        x += (targetX - x) * 0.2;
        y += (targetY - y) * 0.2;
        ring.style.transform = `translate(${x - 17}px, ${y - 17}px)`;
        if (Math.abs(targetX - x) > 0.3 || Math.abs(targetY - y) > 0.3) requestAnimationFrame(follow);
        else running = false;
    };

    window.addEventListener(
        "pointermove",
        (event) => {
            if (event.pointerType !== "mouse") return;
            targetX = event.clientX;
            targetY = event.clientY;
            if (!ring.classList.contains("on")) {
                x = targetX;
                y = targetY;
                ring.classList.add("on");
            }
            if (!running) {
                running = true;
                requestAnimationFrame(follow);
            }
            const over = (event.target as Element | null)?.closest("a, button, input, textarea, select, summary, [role='button']");
            ring.classList.toggle("big", Boolean(over));
        },
        { passive: true }
    );
    document.addEventListener("mouseleave", () => ring.classList.remove("on"));

    // ----- card tilt -----
    document.querySelectorAll<HTMLElement>(".package").forEach((card) => {
        card.classList.add("tilt");
        card.addEventListener("pointermove", (event) => {
            const box = card.getBoundingClientRect();
            const px = (event.clientX - box.left) / box.width - 0.5;
            const py = (event.clientY - box.top) / box.height - 0.5;
            card.style.setProperty("--ry", `${(px * 7).toFixed(2)}deg`);
            card.style.setProperty("--rx", `${(-py * 7).toFixed(2)}deg`);
        });
        card.addEventListener("pointerleave", () => {
            card.style.removeProperty("--rx");
            card.style.removeProperty("--ry");
        });
    });
}

export {};
