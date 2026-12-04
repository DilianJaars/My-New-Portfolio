import { byId, setMessage } from "./dom.js";

const RECIPIENT = "dilian.jaars@gmail.com";
const form = byId<HTMLFormElement>("contactForm");
const message = byId("formMessage");
const subjectInput = byId<HTMLInputElement>("subject");
const chips = document.querySelectorAll<HTMLButtonElement>("[data-subject]");

function setSubject(value: string): void {
    subjectInput.value = value;
    chips.forEach((chip) => chip.setAttribute("aria-pressed", String(chip.dataset.subject === value)));
}

chips.forEach((chip) => {
    chip.setAttribute("aria-pressed", "false");
    chip.addEventListener("click", () => {
        setSubject(chip.dataset.subject ?? "");
        subjectInput.focus();
    });
});

subjectInput.addEventListener("input", () => setSubject(subjectInput.value));

// A package button on the Services page links here with ?subject=...
const wanted = new URLSearchParams(window.location.search).get("subject");
if (wanted) setSubject(wanted.slice(0, 120));

const draft = new URLSearchParams(window.location.search).get("message");
if (draft) byId<HTMLTextAreaElement>("message").value = draft.slice(0, 1500);

interface Draft {
    subject: string;
    body: string;
}

function readForm(): Draft {
    const data = new FormData(form);
    const field = (name: string): string => String(data.get(name) ?? "").trim();
    return {
        subject: field("subject"),
        body: `${field("message")}\n\nFrom: ${field("name")} (${field("email")})`,
    };
}

function formIsValid(): boolean {
    setMessage(message);
    if (form.checkValidity()) return true;
    setMessage(message, "Fill in every field, using a valid email address.");
    form.querySelector<HTMLElement>(":invalid")?.focus();
    return false;
}

function openEmailApp(): void {
    const { subject, body } = readForm();
    window.location.href =
        `mailto:${RECIPIENT}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

const sendButton = byId<HTMLButtonElement>("sendButton");

form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!formIsValid()) return;

    const data = new FormData(form);
    const field = (name: string): string => String(data.get(name) ?? "").trim();
    sendButton.disabled = true;
    sendButton.textContent = "Sending...";
    setMessage(message);
    try {
        const response = await fetch("/api/contact", {
            method: "POST",
            headers: { "Content-Type": "application/json", Accept: "application/json" },
            body: JSON.stringify({
                name: field("name"),
                email: field("email"),
                subject: field("subject"),
                message: field("message"),
                website: field("website"),
            }),
        });
        const result = (await response.json().catch(() => ({}))) as { error?: string; fallback?: boolean };
        if (response.ok) {
            form.reset();
            setSubject("");
            setMessage(message, "Thank you! Your message is on its way to my inbox. I'll reply to the email you gave.", true);
            return;
        }
        if (result.fallback) {
            setMessage(message, `${result.error ?? "The form could not send."} I've opened your email app so you can send it from there.`);
            openEmailApp();
            return;
        }
        setMessage(message, result.error ?? "Something went wrong. Please try again.");
    } catch {
        setMessage(message, "Could not reach the server. Check your connection, or use the email buttons below.");
    } finally {
        sendButton.disabled = false;
        sendButton.textContent = "Send message";
    }
});

byId("mailButton").addEventListener("click", () => {
    if (!formIsValid()) return;
    openEmailApp();
    setMessage(message, "Your email app should open with the message ready to send.", true);
});

byId("gmailButton").addEventListener("click", () => {
    if (!formIsValid()) return;
    const { subject, body } = readForm();
    const url =
        "https://mail.google.com/mail/?view=cm&fs=1" +
        `&to=${encodeURIComponent(RECIPIENT)}` +
        `&su=${encodeURIComponent(subject)}` +
        `&body=${encodeURIComponent(body)}`;
    window.open(url, "_blank", "noopener");
    setMessage(message, "Gmail opened in a new tab with the message ready to send.", true);
});

// Copy-email button next to the email card.
const emailCard = document.querySelector<HTMLElement>('.contact-card[href^="mailto:"]');
if (emailCard?.parentElement && navigator.clipboard) {
    const copy = document.createElement("button");
    copy.type = "button";
    copy.className = "link-button copy-email";
    copy.textContent = "Copy email address";
    copy.addEventListener("click", () => {
        navigator.clipboard.writeText("dilian.jaars@gmail.com").then(
            () => {
                copy.textContent = "Copied!";
                setTimeout(() => (copy.textContent = "Copy email address"), 2000);
            },
            () => {
                copy.textContent = "Could not copy";
            }
        );
    });
    emailCard.parentElement.append(copy);
}
