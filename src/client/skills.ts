// Skill cards fade up as they scroll into view.
const cards = document.querySelectorAll<HTMLElement>(".skill-card");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

if ("IntersectionObserver" in window && !reduceMotion) {
    const observer = new IntersectionObserver(
        (entries) => {
            for (const entry of entries) {
                if (entry.isIntersecting) {
                    entry.target.classList.add("in");
                    observer.unobserve(entry.target);
                }
            }
        },
        { threshold: 0.15 }
    );
    cards.forEach((card) => {
        card.classList.add("reveal");
        observer.observe(card);
    });
}

// A tiny ball that keeps hopping and bounces to wherever you touch the skills grid.
if (!reduceMotion) {
    const GRAVITY = 2400; // px per second squared
    const RADIUS = 8;
    const IDLE_SPEED = 360; // vertical speed of the small resting hop
    const FLIGHT = 0.55; // seconds to travel to a touched spot
    const BOUNCE = 0.55; // how much height survives each landing

    const layer = document.createElement("div");
    layer.className = "bounce-layer";
    layer.setAttribute("aria-hidden", "true");
    const shadow = document.createElement("i");
    shadow.className = "bounce-shadow";
    const ball = document.createElement("i");
    ball.className = "bounce-ball";
    layer.append(shadow, ball);
    document.body.append(layer);

    // Ground position of the ball in page coordinates, and its height above the ground.
    const start = document.querySelector<HTMLElement>(".skills-tally")?.getBoundingClientRect();
    let gx = start ? start.right + 36 + window.scrollX : 120;
    let gy = start ? start.top + start.height / 2 + window.scrollY + 10 : 220;
    let height = 0;
    let vh = IDLE_SPEED;
    let vx = 0;
    let vy = 0;
    let flying = 0; // seconds of travel left
    let target = { x: gx, y: gy };
    let last = performance.now();

    const draw = (): void => {
        ball.style.transform = `translate(${gx - RADIUS}px, ${gy - RADIUS * 2 - height}px)`;
        const squash = Math.max(0.45, 1 - height / 260);
        shadow.style.transform = `translate(${gx - RADIUS}px, ${gy - 3}px) scale(${squash})`;
        shadow.style.opacity = String(0.35 * squash);
    };

    const frame = (now: number): void => {
        const dt = Math.min(0.033, (now - last) / 1000);
        last = now;

        if (flying > 0) {
            gx += vx * dt;
            gy += vy * dt;
            flying -= dt;
        }

        vh -= GRAVITY * dt;
        height += vh * dt;

        if (height <= 0) {
            height = 0;
            if (flying > 0) {
                // First landing: arrive exactly on the touched spot.
                flying = 0;
                gx = target.x;
                gy = target.y;
            }
            const peak = (vh * vh) / (2 * GRAVITY);
            const small = (IDLE_SPEED * IDLE_SPEED) / (2 * GRAVITY);
            vh = peak * BOUNCE * BOUNCE > small ? -vh * BOUNCE : IDLE_SPEED;
        }

        draw();
        requestAnimationFrame(frame);
    };

    const bounceTo = (x: number, y: number): void => {
        target = { x, y };
        vx = (x - gx) / FLIGHT;
        vy = (y - gy) / FLIGHT;
        flying = FLIGHT;
        height = 0;
        vh = (GRAVITY * FLIGHT) / 2;
    };

    document.addEventListener("pointerdown", (event) => {
        const hit = (event.target as Element | null)?.closest(".skills-block");
        if (hit) bounceTo(event.pageX, event.pageY);
    });

    draw();
    requestAnimationFrame(frame);
}

export {};
