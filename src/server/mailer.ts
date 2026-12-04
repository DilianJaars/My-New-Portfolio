/**
 * Sends the contact form to the owner's inbox through Resend (https://resend.com),
 * over its plain HTTP API, so no extra package is needed.
 *
 * Settings (environment variables):
 *   RESEND_API_KEY  the API key. Without it the form is "not switched on".
 *   CONTACT_TO      where messages go. Defaults to the address on the site.
 *   CONTACT_FROM    the sender. Defaults to Resend's test sender, which can only
 *                   deliver to the email address the Resend account was made
 *                   with. Verify a domain to use your own, e.g.
 *                   "Portfolio <contact@dilian.online>".
 */

export interface ContactMessage {
    name: string;
    email: string;
    subject: string;
    message: string;
}

export interface Mailer {
    readonly configured: boolean;
    send(message: ContactMessage): Promise<void>;
}

const DEFAULT_TO = "dilian.jaars@gmail.com";
const DEFAULT_FROM = "Portfolio <onboarding@resend.dev>";

export function createMailer(): Mailer {
    const apiKey = process.env.RESEND_API_KEY?.trim() ?? "";
    const to = process.env.CONTACT_TO?.trim() || DEFAULT_TO;
    const from = process.env.CONTACT_FROM?.trim() || DEFAULT_FROM;
    const url = process.env.RESEND_API_URL?.trim() || "https://api.resend.com/emails";

    return {
        configured: apiKey.length > 0,
        async send(contact: ContactMessage): Promise<void> {
            const response = await fetch(url, {
                method: "POST",
                headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
                body: JSON.stringify({
                    from,
                    to: [to],
                    reply_to: contact.email,
                    subject: `Portfolio: ${contact.subject}`,
                    text: `${contact.message}\n\n--\nFrom: ${contact.name} <${contact.email}>\nSent from the contact form on your portfolio.`,
                }),
                signal: AbortSignal.timeout(10_000),
            });
            if (!response.ok) {
                const detail = (await response.text().catch(() => "")).slice(0, 300);
                throw new Error(`Mail service answered ${response.status}: ${detail}`);
            }
        },
    };
}
