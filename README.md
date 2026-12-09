# Dilian Jaars — Portfolio

Live site: **https://dilian.online**
Code: https://github.com/DilianJaars/My-New-Portfolio

My personal portfolio as a software developer. It shows my websites on a 3D
bookshelf, lists my skills and services, has a quote calculator, a contact form
that emails me, light and dark mode, and a small basketball game.

It is a **TypeScript** project: an Express server plus small browser scripts,
with hand-written HTML and CSS. There is no front-end framework.

## Built with AI help

I used **Claude** (an AI assistant made by Anthropic) to help with the
**styling and visual design** of this site: the earthy colour palette, the
bookcase and book animations, dark mode, page transitions and other visual
details, along with some of the front-end code that goes with them. The
content, the ideas and the decisions about what goes on the site are mine.

## Features

| Feature | What it does |
| --- | --- |
| **Bookcase** | Every website is its own old, worn book on a shelf. Click one and it comes off the shelf (spins, falls, flips or swings out), shows its cover, then opens to a picture, a description and a link. |
| **Website filter** | Search box and tag chips on the Websites page (shown when there are two or more sites). |
| **Admin panel** | Add, edit and delete websites from the browser behind one admin password. |
| **Quote calculator** | On the Services page. Built from the price rows on the page, and sends the choices to the contact form. |
| **Contact form** | Emails me through Resend. Falls back to opening the visitor's email app if email is not set up. |
| **Dark mode** | Sun/moon button in the header. Follows the device setting first and remembers the choice. |
| **Loading screen** | A short logo and progress screen, shown once per browser session. |
| **Page transitions** | A quick crossfade between pages (view transitions, with a small fallback). |
| **Basketball game** | A separate page, `/play.html`: three shots with a moving hoop, wind and a defender. |
| **Bouncing ball** | A tiny ball hops on the Skills page and bounces to wherever you touch the skill cards (`src/client/skills.ts`). |
| **Extras** | Paper grain texture, scrolling tools strip, cursor ring and card tilt (mouse only), scroll progress bar, back-to-top button, copy-email button. |
| **SEO** | `sitemap.xml`, canonical and OpenGraph tags, and JSON-LD. |

Animations switch off for visitors who ask their device to reduce motion.

## Pages

| Page | File |
| --- | --- |
| Home | `public/index.html` |
| My websites (the bookcase) | `public/view-my-work.html` |
| Skills | `public/my-skills.html` |
| Services and calculator | `public/my-services.html` |
| Get in touch | `public/get-in-touch.html` |
| Game | `public/play.html` |
| Not found | `public/404.html` |

Old links such as `/websites.html` and `/My-Services.html` redirect to their
new homes.

## Project layout

```
src/
  server/
    server.ts            Express server, security headers and API routes
    store.ts             Where websites are saved: Supabase, or local files
    mailer.ts            Sends contact messages through Resend
  client/                Browser scripts (compiled to public/js/)
    shelf.ts               Bookcase, book opening animations, reading view
    book-style.ts          Each book's look (colours, spine, ornaments)
    book.ts / work.ts      Home page and Websites page (including admin dialog)
    contact.ts             Contact form
    estimate.ts            Quote calculator
    fx.ts                  Cursor ring and card tilt
    loader.ts              Loading screen
    game.ts, hoop-physics.ts   Basketball game and its shot physics
    site.ts                Header, footer, theme toggle, page transition fallback
    about.ts, skills.ts, dom.ts   Smaller page scripts and helpers
  shared/types.ts        Types shared by server and browser
public/                  What the server serves
  css/site.css             Site styles; colour tokens at the top, dark theme at the end
  css/books.css            Bookcase and book styles
  css/game.css             Game styles
  fonts/  images/          Fonts and images
  theme.js, seen.js        Tiny scripts that run first (theme and loading screen)
data/db.json             Websites committed to the repo, as JSON
supabase/setup.sql       One-time Supabase table and image bucket setup
render.yaml              Render deploy config
.env.example             Copy to .env for local development
```

## Run it locally

```bash
npm install
cp .env.example .env      # then set ADMIN_PASSWORD and SESSION_SECRET
npm run dev               # builds the browser scripts, then runs the server with auto-reload
```

Open http://localhost:3000. If `ADMIN_PASSWORD` is empty, admin login is
switched off and the site is read-only. After editing a file in `src/client/`,
run `npm run build:client` (or `npm run build`) to refresh the browser scripts.

| Command | What it does |
| --- | --- |
| `npm run dev` | Build browser scripts, run the server with auto-reload |
| `npm run typecheck` | Check all TypeScript without writing files |
| `npm run build` | Compile the server to `dist/` and the browser scripts to `public/js/` |
| `npm start` | Run the compiled server (run `npm run build` first) |

## Environment variables

| Variable | Needed for |
| --- | --- |
| `ADMIN_PASSWORD` | The **Manage** panel. There is no default; leave empty to switch admin off. |
| `SESSION_SECRET` | Keeps admin sign-ins across restarts. Render generates it for you. |
| `SUPABASE_URL`, `SUPABASE_SERVICE_KEY` | Saving websites permanently (see below). |
| `RESEND_API_KEY` | Contact form emails. |
| `CONTACT_TO` | Where messages go. Defaults to dilian.jaars@gmail.com. |
| `CONTACT_FROM` | Optional sender, e.g. `Portfolio <contact@dilian.online>`. |
| `PORT` | Optional. Render sets it itself. |

## Adding websites

Sign in with **Manage** on the Websites page and add a title, live link,
screenshot, description and tools. The book appears on the shelf straight away.

Render's free disk is **ephemeral**, so sites added this way vanish on
redeploy unless you use one of these:

- **Supabase (free, recommended).** See the next section.
- **Commit them to the repo.** Add entries to `data/db.json` and put
  screenshots in `public/images/`:

  ```json
  {
    "id": "bakery-site",
    "title": "WeLove2Bake",
    "description": "A bakery site with a menu and order enquiries.",
    "url": "https://example.com",
    "tags": ["HTML", "CSS", "JavaScript"],
    "image": "/images/welove2bake.jpg",
    "createdAt": "2026-09-18T00:00:00.000Z"
  }
  ```

## Keep websites permanently with Supabase

1. Create a free project at supabase.com.
2. In **SQL Editor**, run `supabase/setup.sql`. It creates the `websites`
   table and a public `portfolio` image bucket.
3. In **Project Settings → API**, copy the **Project URL** and the
   **service_role key**.
4. In Render's **Environment** tab add `SUPABASE_URL` and
   `SUPABASE_SERVICE_KEY`, then redeploy.

The key gives full access to the project, so keep it in Render only, never in
the repo. Entries in `data/db.json` always show too.

## Contact form setup

1. Sign up at [resend.com](https://resend.com) with the email address that
   should receive messages, then create an API key.
2. In Render add `RESEND_API_KEY` (and optionally `CONTACT_TO`).
3. Resend's test sender only delivers to the address you signed up with. To
   send from your own address, verify `dilian.online` in Resend and set
   `CONTACT_FROM`.

Visitors' emails are set as the reply-to, so you can just hit reply. Each
visitor is limited to 5 messages an hour and a hidden spam field is ignored.

## Security

- No default admin password. After 5 wrong passwords an IP address is locked
  out for 15 minutes.
- Uploads are limited to JPG, PNG, WebP and GIF (no SVG) up to 8 MB.
- Deleting an entry only removes files it uploaded itself.
- A strict Content Security Policy, `X-Frame-Options` and other headers are
  set on every response. Scripts and styles only load from this site.

## Deploy: GitHub → Render

1. Push the repo to GitHub.
2. In [Render](https://render.com): **New → Blueprint** (or **Web Service**)
   and connect the repo. `render.yaml` fills in the settings:
   build `npm install` (its `postinstall` compiles the TypeScript), start
   `npm start`, health check `/healthz`.
3. In the service's **Environment** tab set the variables above.
4. Deploy. Pushing to the connected branch redeploys automatically.

## Credits

- Design, content and decisions: Dilian Jaars
- Styling and visual design help: Claude by Anthropic (see above)
- Fonts: Anybody and Schibsted Grotesk, under the SIL Open Font License
  (licences in `public/fonts/`)
