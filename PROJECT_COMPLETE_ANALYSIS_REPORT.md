# Complete Project Analysis & Technical Report — Shubh Greetings

> **Analysis Date:** 2026-12-19
> **Repository Path:** `E:\Shubh Greeting\shubhgreeting-`
> **Remote Origin:** `https://github.com/developer-rajesh01/shubhgreeting-.git`
> **Branch / HEAD:** `master` (20 commits, latest: `8a0a2c2 updates`, clean working tree)
> **Scope:** Strictly read-only code analysis and documentation. No existing project source or configuration files were modified.

---

## 1. Project Overview

- **Project Name:** **Shubh Greetings** (package name: `shubhgreetings`, version `0.1.0`; note inconsistent casing/branding in code: `ShubhGreetings` in `src/pages/PrivacySecurity.js`, `Shubh1 Greetings` in unused `src/components/Navbar.js`, and default `React App` in `public/index.html` and `public/manifest.json`).
- **Project Purpose & Objectives:** A client-side React single-page application (SPA) for discovering Indian festival information and generating personalized festive greeting banners in English and Hindi that users can share via social media messaging links.
- **Main Features & Functionality:**
  1. **Persistent Sidebar Layout & Mobile Drawer Navigation** (`src/components/layout.js`)
  2. **Home Showcase Page** with auto-sliding image carousel and 20 Indian festival cards (`src/pages/HomePage.js`)
  3. **Interactive Festive Wish Generator** with English/Hindi localization, 17 festivals, animated curtains, HTML5 Canvas confetti, audio playback, and social share buttons (`src/pages/Wishing.js`)
  4. **Contact Us Form** sending emails directly from the browser via EmailJS (`src/pages/ContactUs.js`)
  5. **About Us Page** describing the platform mission and vision (`src/pages/AboutUs.js`)
  6. **Privacy & Security Policy Page** (`src/pages/PrivacySecurity.js` — contains boilerplate claims not implemented in this repo)
  7. **Upcoming Events Page** (stub heading only — `src/pages/Events.js`)
  8. **Footer** with branding, quick links, and contact details (`src/components/Footer.js`)
- **Current Development Status:** **Early Prototype / Frontend-Only MVP.**
  - Core client-side UI flows (Home carousel/cards, Wishing banner generator, About Us, Contact form wiring) are implemented in React.
  - There is **no backend server, no database, and no working authentication system** in this repository.
  - Several features are placeholders/stubs (`Events.js`, `ProtectedRoute.js`), multiple files/dependencies are unused, production styling relies on the Tailwind Play CDN instead of a compiled stylesheet, and the existing automated test suite **fails to run**.

---

## 2. Technology Stack

### Frontend Technologies
| Technology | Version (`package.json` / CDN) | Usage in Project |
|---|---|---|
| **React** | `^19.2.0` (installed: `19.2.0`) | UI library; functional components + one class `ErrorBoundary` in `src/pages/Wishing.js` |
| **React DOM** | `^19.2.0` (installed: `19.2.0`) | DOM rendering via `ReactDOM.createRoot` in `src/index.js` |
| **React Router DOM** | `^7.9.3` (installed: `7.9.3`) | Client-side routing (`BrowserRouter`, `Routes`, `Route`, `Outlet`, `Link`, `useNavigate`) |
| **Framer Motion** | `^12.23.22` (installed: `12.23.22`) | Curtain reveal and greeting banner animations in `src/pages/Wishing.js` |
| **React Icons** | `^5.5.0` (installed: `5.5.0`) | Font Awesome (`react-icons/fa`) icons in `src/components/layout.js` |
| **Tailwind CSS (CDN)** | Play CDN (`https://cdn.tailwindcss.com`) | **Primary active styling mechanism**, loaded dynamically at runtime in `public/index.html#L18` |
| **Tailwind CSS (npm)** | `^4.1.14` (installed: `4.1.14`) | Declared in `devDependencies`, **unconfigured** and incompatible with CRA 5 / Tailwind v3 directives in `src/index.css` |
| **Bootstrap (CDN)** | `5.3.2` CSS + JS bundle | Loaded in `public/index.html#L20-L22` via jsDelivr CDN; not explicitly referenced in JSX |
| **Styled Components** | `^6.1.19` (installed: `6.1.19`) | Used **only** in unused `src/pages/styles.js` |
| **Google Fonts** | `Great Vibes`, `Poppins` | `Great Vibes` loaded in `public/index.html#L23` and duplicated with `Poppins` via `@import` inside `src/pages/Wishing.js#L548` |
| **HTML5 Canvas & Audio APIs** | Browser native | Confetti animation (`#confetti-canvas`) and background music (`new Audio(...)`) in `src/pages/Wishing.js` |

### Backend Technologies
- **None.** There is no server-side framework (Express, Node HTTP server, Next.js API routes, Flask, Django, etc.) in this repository.

### Programming Languages
- **JavaScript (ES6+ / JSX)** — all source files in `src/`
- **HTML5** — `public/index.html`
- **CSS3** — `src/index.css`, `src/App.css`, inline `<style>` in `src/pages/Wishing.js`
- **JSON** — `package.json`, `package-lock.json`, `public/manifest.json`

### Frameworks & Libraries (Complete `package.json` Inventory)

**Dependencies:**
- `@emailjs/browser` (`^4.4.1`) — active, used in `src/pages/ContactUs.js`
- `@sanskrit-coders/sanscript` (`^1.2.8`) — **unused** (commented out in `src/pages/Wishing.js#L2`)
- `@testing-library/dom` (`^10.4.1`) — testing dependency
- `@testing-library/jest-dom` (`^6.9.1`) — imported in `src/setupTests.js`
- `@testing-library/react` (`^16.3.0`) — imported in `src/App.test.js`
- `@testing-library/user-event` (`^13.5.0`) — **unused** (and older major version v13 paired with RTL v16 / React 19)
- `framer-motion` (`^12.23.22`) — active in `src/pages/Wishing.js`
- `lucide-react` (`^0.544.0`) — **unused** (never imported anywhere in `src/`)
- `react` (`^19.2.0`) — active core library
- `react-dom` (`^19.2.0`) — active core library
- `react-icons` (`^5.5.0`) — active in `src/components/layout.js`
- `react-router-dom` (`^7.9.3`) — active in `src/App.js`, `src/components/layout.js`, `src/pages/AboutUs.js`, `src/pages/PrivacySecurity.js` (also imported unused in `src/pages/ContactUs.js`, `src/components/ProtectedRoute.js`)
- `react-scripts` (`^5.0.1`) — Create React App build/dev/test toolchain (note: internally bundles older `react: ^18.0.0`, `jest: ^27.4.3`, `tailwindcss: ^3.0.2`, `postcss: ^8.4.4`, `webpack: ^5.64.4`)
- `styled-components` (`^6.1.19`) — **unused** at runtime (only imported in unused `src/pages/styles.js`)
- `web-vitals` (`^2.1.4`) — invoked via `reportWebVitals()` in `src/index.js` with no callback (no-op)

**DevDependencies:**
- `autoprefixer` (`^10.4.21`) — unconfigured (no `postcss.config.js`)
- `postcss` (`^8.5.6`) — unconfigured (no `postcss.config.js`)
- `tailwindcss` (`^4.1.14`) — unconfigured (no Tailwind v4 plugin or config)

### Database & Storage
- **No database.** All carousel images, festival cards, festival labels, and curtain gradients are hardcoded JavaScript arrays/objects.
- **Browser `localStorage`:** Referenced only in the unused stub `src/components/ProtectedRoute.js#L5` (`localStorage.getItem("auth")`).

### APIs & Third-Party Integrations
1. **EmailJS (`@emailjs/browser`)** — Client-side email dispatch on the Contact Us form (`src/pages/ContactUs.js#L13-L18`). Uses hardcoded Service ID, Template ID, and Public Key placeholders (redacted in this report).
2. **External Media Hosts (direct hotlinks):**
   - `media.istockphoto.com` — 8 carousel images + 8 festival card images in `src/pages/HomePage.js`
   - `images.pexels.com` — 1 carousel image + 12 festival card images in `src/pages/HomePage.js`
   - `senseearth.co.uk` — About Us banner image (`src/pages/AboutUs.js#L71`)
   - `media.geeksforgeeks.org` — Contact Us header image (`src/pages/ContactUs.js#L62`)
   - `cdn.pixabay.com` — Celebration audio MP3 (`src/pages/Wishing.js#L190`)
3. **External Share URL Intents:**
   - WhatsApp: `https://wa.me/?text=...` (`src/pages/Wishing.js#L507`)
   - Facebook: `https://www.facebook.com/sharer/sharer.php?u=...&quote=...` (`src/pages/Wishing.js#L515`)
   - Instagram: `https://www.instagram.com/?url=...&caption=...` (`src/pages/Wishing.js#L523` — note: Instagram web does not support pre-filled URL/caption sharing via query parameters)
4. **CDNs in `public/index.html`:**
   - Tailwind Play CDN (`cdn.tailwindcss.com`)
   - jsDelivr Bootstrap 5.3.2 CSS/JS
   - Google Fonts (`fonts.googleapis.com`)

### Development Tools & Configurations
- **Runtime verified locally:** Node.js `v22.16.0`, npm `10.9.2`
- **Build/Dev/Test Runner:** Create React App (`react-scripts` 5.0.1)
- **ESLint:** Configured inline in `package.json#L28-L33` extending `react-app` and `react-app/jest`
- **Browserslist:** Configured inline in `package.json#L34-L45`
- **Version Control:** Git (`.git/`, `.gitignore`)
- **Missing configuration files:** No `tailwind.config.js`, no `postcss.config.js`, no `.env` / `.env.example`, no `netlify.toml` / `vercel.json` / `Dockerfile` / CI workflow files.

---

## 3. Complete Project Structure

*(Excluding `node_modules/` and `.git/` internals)*

```text
shubhgreeting-/
├── .gitignore                      # Git ignore rules (contains stray entries `y` and `y.pub`; does not ignore `.env`)
├── package.json                    # Project metadata, scripts, dependencies, ESLint & Browserslist configs
├── package-lock.json               # Locked npm dependency tree (693,721 bytes)
├── README.md                       # Unmodified default Create React App documentation
├── public/
│   ├── favicon.ico                 # Browser tab icon (3,870 bytes)
│   ├── index.html                  # HTML entry template (loads Tailwind CDN, Bootstrap 5.3.2 CDN, Great Vibes font)
│   ├── logo.png                    # Site logo displayed in sidebar (280,860 bytes)
│   ├── logo192.png                 # PWA icon 192x192 (5,347 bytes)
│   ├── logo512.png                 # PWA icon 512x512 (9,664 bytes)
│   ├── manifest.json               # Web app manifest (unmodified CRA defaults)
│   └── robots.txt                  # Default permissive robots.txt
└── src/
    ├── index.js                    # Application JS entry point; mounts <App /> into #root
    ├── index.css                   # Global styles, `.no-scrollbar`, unused `.carousel-img`, Tailwind v3 directives
    ├── App.js                      # Root router configuration (BrowserRouter + nested Routes under Layout)
    ├── App.css                     # Unused default CRA stylesheet
    ├── App.test.js                 # Default CRA test (currently FAILS to run)
    ├── logo.svg                    # Unused default CRA React logo
    ├── reportWebVitals.js          # CRA performance metrics helper (called with no callback)
    ├── setupTests.js               # Jest DOM setup (`@testing-library/jest-dom`)
    ├── components/
    │   ├── layout.js               # Active app shell: sidebar, mobile top bar, <Outlet />, <Footer />
    │   ├── Footer.js               # Active footer with About snippet, Quick Links, contact info, copyright
    │   ├── Navbar.js               # UNUSED legacy sidebar component (contains typo "Shubh1 Greetings")
    │   └── ProtectedRoute.js       # UNUSED incomplete auth guard stub (returns undefined)
    └── pages/
        ├── HomePage.js             # `/` — Auto-sliding carousel (9 slides) + 20 Indian festival cards
        ├── Wishing.js              # `/wishing` — Interactive bilingual festive wish generator & share UI
        ├── Events.js               # `/events` — Placeholder stub ("Upcoming Events" heading only)
        ├── AboutUs.js              # `/about` — Brand overview, vision, highlights, festival image
        ├── ContactUs.js            # `/contact` — EmailJS-powered contact form + toast alert banner
        ├── PrivacySecurity.js      # `/privacy` — Static privacy & security policy text (unsubstantiated claims)
        └── styles.js               # UNUSED styled-components stylesheet
```

### Key Entry Points & Configuration Files
- **HTML Entry:** `public/index.html`
- **JavaScript Entry:** `src/index.js`
- **Router / App Root:** `src/App.js`
- **Layout Shell:** `src/components/layout.js`
- **Project & Tooling Config:** `package.json` (contains `scripts`, `eslintConfig`, `browserslist`, `dependencies`, `devDependencies`)
- **Test Setup:** `src/setupTests.js`

---

## 4. Feature Analysis

| Feature | Purpose | How It Works | Related Files | API Endpoints | DB Operations | Status |
|---|---|---|---|---|---|---|
| **App Shell & Navigation** | Provide persistent sidebar (desktop) and slide-out drawer + top bar (mobile) across all pages | React state `open` toggles mobile drawer CSS transforms (`-translate-x-full` / `translate-x-0`). Nested routes render inside `<Outlet />`. | `src/App.js`, `src/components/layout.js`, `src/components/Footer.js` | None | None | **Implemented** (minor UX issues: no active link highlighting, `Footer` uses `<a href>` causing full reloads, no 404 route) |
| **Home Carousel** | Showcase festive hero banners automatically | Uses `useState` (`currentSlide`, `isTransitioning`), `useRef`, a `3000ms` `setInterval`, and a cloned first slide with `transitionend` reset for seamless looping. | `src/pages/HomePage.js#L4-L51, L194-L215` | None (external hotlinked images) | None | **Implemented (Content Mismatch)** — all 9 carousel images are Christmas-themed stock photos; `handleDotClick` is unused (no pagination dots rendered) |
| **Festival Showcase Grid** | Display 20 Indian festivals with images and short descriptions | Hardcoded `cards` array mapped to responsive Tailwind grid (`1` to `5` columns) with hover scale effect. | `src/pages/HomePage.js#L54-L175, L218-L236` | None (external hotlinked images) | None | **Implemented (Static)** — cards are non-interactive (no click-through to `/wishing` or detail view) |
| **Festive Wish Generator** | Let users create personalized bilingual (English/Hindi) animated greeting banners | Form collects `name`, `festival` (17 options), and `language` (`English`/`Hindi`). On submit, sets `showBanner=true` and `curtainOpen=true` after `200ms`. Triggers Framer Motion sliding curtains, canvas confetti loop (`requestAnimationFrame`), and Pixabay MP3 audio. Wrapped in local `ErrorBoundary`. | `src/pages/Wishing.js` | External audio URL (`cdn.pixabay.com`); no REST API | None | **Implemented (With UX/Sharing Bugs)** — shared URL does not encode name/festival/language; Instagram share URL is invalid; audio may be blocked by autoplay policies; curtains risk horizontal overflow |
| **Social Sharing** | Share generated wish via WhatsApp, Facebook, or Instagram | Builds URI-encoded text with `shareMessage()` and `window.location.href` inside `<a>` tags with `target="_blank" rel="noopener noreferrer"`. | `src/pages/Wishing.js#L252-L262, L505-L530` | External URL intents (`wa.me`, `facebook.com/sharer`, `instagram.com`) | None | **Partially Implemented** — WhatsApp works; Facebook `quote` param is deprecated; Instagram web share link does not prefill content; shared link drops personalization |
| **Contact Us Form** | Allow visitors to submit inquiries via email | Uncontrolled form (`useRef`) submits directly via `emailjs.sendForm(...)` with hardcoded EmailJS IDs. Shows fixed top-right toast banner for 10 seconds on success or failure. | `src/pages/ContactUs.js` | EmailJS browser API (`@emailjs/browser`) | None | **Implemented (Runtime Unverified)** — requires live network & valid EmailJS template variable match (`form_name`, `from_email`, `from_phone`, `message`) |
| **About Us Page** | Communicate site mission, vision, and value propositions | Static JSX layout with two-column responsive flex container and an external Diwali image. | `src/pages/AboutUs.js` | None (external image hotlink) | None | **Implemented** (contains unused/typo hook imports `useState, UseEffect, useRef`) |
| **Privacy & Security Page** | Display data security, app security, and compliance policies | Static JSX list of security and privacy statements. | `src/pages/PrivacySecurity.js` | None | None | **Partially Implemented / Inaccurate** — makes claims about cloud databases, AES-256 backups, RBAC, MFA, and audit logs that do not exist; ends with incomplete sentence `"Contact us at"` |
| **Upcoming Events Page** | Display upcoming festival events | Renders only a centered container with heading `Upcoming Events`. | `src/pages/Events.js` | None | None | **Incomplete (Stub)** — no event data or UI |
| **Protected Route / Auth Guard** | Restrict routes by user role via `localStorage` | Reads `JSON.parse(localStorage.getItem("auth"))`, then does nothing and returns `undefined`. | `src/components/ProtectedRoute.js` | None | None (`localStorage` only) | **Broken / Unused Stub** — imported unused in `src/App.js` |

### Feature Dependencies
- All active pages depend on `src/components/layout.js` (via `<Outlet />`) and `src/components/Footer.js`.
- All pages depend on Tailwind CSS classes served by the external **Tailwind Play CDN** in `public/index.html#L18`.
- `HomePage.js`, `AboutUs.js`, `ContactUs.js`, and `Wishing.js` (audio) depend on third-party external URLs remaining reachable and allowing hotlinking.
- `ContactUs.js` depends on EmailJS service configuration (`<EMAILJS_SERVICE_ID>`, `<EMAILJS_TEMPLATE_ID>`, `<EMAILJS_PUBLIC_KEY>`) and matching template field names.
- `Wishing.js` depends on `framer-motion` and Google Fonts (`Great Vibes`, `Poppins`).

---

## 5. Backend Analysis

- **API Routes & HTTP Methods:** **None.** This repository contains no backend source code, serverless functions, or REST/GraphQL endpoints.
- **Request & Response Formats:** The only outbound programmatic API call is from the frontend to **EmailJS** via `emailjs.sendForm(serviceId, templateId, formElement, publicKey)` (`src/pages/ContactUs.js#L13-L18`), which returns a Promise resolving on success or rejecting with an error object (`error.text` logged to console).
  - Form field names sent: `form_name`, `from_email`, `from_phone`, `message`.
- **Authentication & Authorization:** **Not implemented.** `src/components/ProtectedRoute.js` is an unmounted, incomplete 9-line stub with no login page, no session management, no JWT/cookie handling, and no role verification.
- **Database Connections:** **None.**
- **Error Handling:**
  - `src/pages/Wishing.js#L6-L30` defines a React class `ErrorBoundary` wrapping only the `Wishing` page.
  - `src/pages/Wishing.js#L191` catches audio playback failures with `console.error`.
  - `src/pages/ContactUs.js#L27-L33` catches EmailJS rejection, shows a generic error banner, and logs `error.text` to the console.
  - No global `ErrorBoundary` wraps `App.js`.
- **Middleware:** **None.**
- **Server Configuration:** Only the CRA Webpack dev server (`react-scripts start`) exists for local development.

---

## 6. Frontend Analysis

### Pages & Components

**Active Pages (mounted in `src/App.js`):**
| Route | Component | File Path |
|---|---|---|
| `/` (index) | `HomePage` | `src/pages/HomePage.js` |
| `/about` | `AboutUs` | `src/pages/AboutUs.js` |
| `/contact` | `ContactUs` | `src/pages/ContactUs.js` |
| `/privacy` | `SecurityPrivacy` (default export) | `src/pages/PrivacySecurity.js` |
| `/events` | `Events` | `src/pages/Events.js` |
| `/wishing` | `Wishing` | `src/pages/Wishing.js` |

**Active Components:**
- `Layout` (`src/components/layout.js`) — sidebar (`w-64`, `#0A524C`), mobile top header (`md:hidden`), `<Outlet />`, `<Footer />`, mobile backdrop overlay.
- `Footer` (`src/components/Footer.js`) — gradient teal footer with 3-column responsive grid.

**Unused / Dead Files:**
- `Navbar` (`src/components/Navbar.js`) — superseded by `layout.js`; contains typo `"Shubh1 Greetings"`.
- `ProtectedRoute` (`src/components/ProtectedRoute.js`) — imported in `src/App.js#L5` but never rendered.
- `src/pages/styles.js` — `styled-components` definitions never imported anywhere.
- `src/App.css`, `src/logo.svg` — leftover CRA boilerplate.

### Navigation & Routing
- Uses React Router v7 `BrowserRouter` (`Router`), nested under `<Route path="/" element={<Layout />}>`.
- Sidebar uses `<Link to="...">` for SPA transitions (`layout.js#L55-L109`).
- Mobile header quick-action buttons use `useNavigate()` for `/` and `/contact`.
- **Issues:**
  - `Footer.js#L20-L23` uses raw `<a href="...">` tags, forcing full browser reloads instead of SPA navigation.
  - No catch-all 404 route (`<Route path="*" element={...} />`).
  - No active route styling (`NavLink` is not used).
  - Footer Quick Links omits `/about` and `/wishing`.

### Forms & Validation
1. **Contact Us Form (`src/pages/ContactUs.js#L78-L128`):**
   - Fields: `name` (`required`, `type="text"`), `email` (`required`, `type="email"`), `phone` (optional, `type="tel"` — no pattern validation), `message` (`required`, `<textarea rows="4">`).
   - Relies solely on native HTML5 browser validation.
   - No loading/submitting state or button disable (allows accidental double-submission).
2. **Wishing Generator Form (`src/pages/Wishing.js#L405-L440`):**
   - Controlled React state: `name`, `festival`, `language`.
   - Custom JS validation checks `.trim()` on all three fields and triggers browser `alert(...)` dialogs localized to Hindi or English.
   - No max-length constraint on `name`.

### State Management
- Strictly local component `useState` hooks (no Context API, Redux, Zustand, or React Query).
- No URL query-parameter state synchronization (notable gap in `Wishing.js`).

### UI/UX Implementation
- Consistent brand color palette centered on deep teal (`#0A524C` / `#0C6E6D`) with warm yellow/gold festive accents and `Great Vibes` cursive display typography.
- **Inconsistencies & rough edges:**
  - `HomePage.js` hero carousel shows Christmas imagery while cards showcase Hindu/Indian festivals.
  - `Wishing.js` injects an inline `<style>` tag redefining utility animations (`.animate-pulse`, `.animate-bounce`) that collide with Tailwind's built-in `.animate-pulse` and `.animate-bounce` classes!
  - `layout.js#L69` leaves an outdated comment `{/* Golden color for a festive look */}` without golden styling.
  - `HomePage.js#L218` uses `ml-2` without matching `mr-2` on the card grid container.
  - `public/index.html` loads Bootstrap 5.3.2 alongside Tailwind Play CDN, risking CSS reset/class conflicts.

### Responsive Design
- Breakpoints used: `sm`, `md`, `lg`, `xl`.
- Sidebar collapses to an off-canvas slide-out drawer below `md` with a fixed 48px mobile top header and backdrop overlay.
- Festival grid scales from 1 column (mobile) up to 5 columns (`xl`).
- `Wishing.js` includes media queries for `max-width: 640px` and `641px–768px`, and responsive widths on curtains.
- **Caveat:** `Wishing.js` root container (`src/pages/Wishing.js#L320`) lacks `overflow-hidden`, so off-screen animated curtains can trigger horizontal scrolling on smaller or desktop viewports.

### API Integration
- Single external SDK integration: `@emailjs/browser` (`emailjs.sendForm`) in `src/pages/ContactUs.js`.
- No `fetch` or `axios` calls anywhere in `src/`.

---

## 7. Database Analysis

- **Database Type & Configuration:** **None.** There is no database engine, ORM, ODM, schema file, migration script, or connection string anywhere in the repository.
- **Models / Schemas / Collections:** **None.**
- **Hardcoded In-Memory Data Structures:**
  1. `images` array (`src/pages/HomePage.js#L8-L18`) — 9 image URL strings.
  2. `cards` array (`src/pages/HomePage.js#L54-L175`) — 20 objects with shape `{ id: number, title: string, description: string, image: string }`.
  3. `festivals` array (`src/pages/Wishing.js#L40-L58`) — 17 string keys.
  4. `festivalLabels` object (`src/pages/Wishing.js#L60-L78`) — maps festival key to `{ en: string, hi: string }`.
  5. `festivalCurtainStyles` object (`src/pages/Wishing.js#L81-L167`) — maps festival key to `{ background: string, pattern: string, tieColor: string }`.
- **Relationships:** `festivalLabels` and `festivalCurtainStyles` are keyed by strings matching `festivals` in `Wishing.js`. There is no shared data module linking `HomePage.js` cards with `Wishing.js` festivals (for example, `"Gowardhan Puja"` vs `"Govardhan Puja / Annakut"`, and `HomePage.js` includes Karva Chauth, Teej, Dussehra, Ganga Dussehra, Maha Shivaratri, Balipratipada, Raksha Bandhan, Navratri which are absent in `Wishing.js`, while `Wishing.js` includes Christmas, Pongal, Guru Nanak Jayanti, DiwaliInAdvance which are absent in `HomePage.js`).
- **CRUD Operations:** None. Read-only hardcoded data in the browser.

---

## 8. Security Analysis

*(All credentials, IDs, keys, and personal contact values are redacted with placeholders.)*

| Area | Finding | Severity | Details & File Path |
|---|---|---|---|
| **Authentication Security** | Not implemented; broken stub present | Info / Medium (if relied upon) | `src/components/ProtectedRoute.js#L5` reads `localStorage.getItem("auth")` without validation, try/catch, or return JSX. Storing authorization roles solely in `localStorage` is client-editable and insecure if ever activated. |
| **Password Handling** | N/A | N/A | No user accounts, login forms, or password handling exist in the repo. |
| **Hardcoded Third-Party Credentials** | EmailJS IDs & public key hardcoded in source | Low–Medium | `src/pages/ContactUs.js#L13-L18` hardcodes `<EMAILJS_SERVICE_ID>`, `<EMAILJS_TEMPLATE_ID>`, and `<EMAILJS_PUBLIC_KEY>`. While EmailJS public keys are designed for client-side use, hardcoding makes rotation and environment separation harder and enables abuse if EmailJS origin allowlisting / rate limiting / CAPTCHA are not configured in the EmailJS dashboard. |
| **Environment Variables** | None used; `.env` not ignored by Git | Medium | No `.env` or `REACT_APP_*` variables are configured. `.gitignore` ignores `.env.local` and `.env.*.local`, **but does NOT ignore plain `.env`**. Also contains stray entries `y` and `y.pub` (`.gitignore#L7-L8`). |
| **API Security & Abuse Protection** | No rate limiting, CAPTCHA, or submit debouncing | Medium | `src/pages/ContactUs.js` submits directly to EmailJS with no disabled button state, honeypot, or CAPTCHA, exposing the mailbox quota to automated spam. |
| **CORS Configuration** | N/A (no backend) | N/A | Browser communicates directly with EmailJS and CDN hosts; CORS is enforced by those third parties. |
| **Input Validation & XSS** | Native HTML5 validation only; React auto-escapes JSX | Low | React escapes `{name}` and `{alertMessage}` automatically in JSX (mitigating basic DOM XSS). `shareMessage()` applies `encodeURIComponent`. No explicit length or phone format limits are enforced. `JSON.parse(localStorage.getItem("auth"))` in unused `ProtectedRoute.js` lacks `try/catch`. |
| **Third-Party CDN Integrity** | External scripts loaded without Subresource Integrity (`integrity`) hashes | Medium | `public/index.html#L18-L22` loads `https://cdn.tailwindcss.com` and Bootstrap `5.3.2` CSS/JS from jsDelivr without `integrity` or `crossorigin` attributes. A compromised CDN or MITM could execute arbitrary JavaScript. |
| **External Hotlinking & Privacy** | Third-party image/audio hosts receive user referrer/IP | Low | Multiple unowned stock/blog domains (`istockphoto.com`, `pexels.com`, `senseearth.co.uk`, `media.geeksforgeeks.org`, `cdn.pixabay.com`) are hotlinked directly. |
| **Hardcoded Contact Info** | Email & phone embedded in Footer | Low | `src/components/Footer.js#L28-L29` embeds `<CONTACT_EMAIL>` and `<CONTACT_PHONE>` directly in public source. |
| **Policy Accuracy Risk** | Privacy & Security page makes unverified claims | High (Compliance/Trust) | `src/pages/PrivacySecurity.js` asserts AES-256 encrypted backups, regional cloud DBs, MFA, RBAC, audit logging, and regular vulnerability scans—none of which exist in this codebase. |

---

## 9. Error & Bug Analysis

### Verified Failures (Executed Commands)
1. **Jest Test Suite Fails to Run (`npm test`)** — *Verified*
   - Command: `$env:CI = "true"; npm test -- --watchAll=false` (exit code `1`).
   - Exact error: `Cannot find module 'react-router-dom' from 'src/App.js'`.
   - **Root Cause:** `react-scripts` `5.0.1` bundles `jest` `27.4.3` / `jest-resolve` `27.4.2`, which does not properly resolve `react-router-dom` `7.9.3`'s Node `"exports"` map (`node_modules/react-router-dom/package.json#L25-L42`).
   - **Secondary Test Failure (masked by above):** `src/App.test.js#L4-L8` still contains the default CRA test searching for `/learn react/i`, which does not exist anywhere in the app.
2. **ESLint Warnings — CI Production Build Hazard** — *Verified*
   - Command: `npx eslint src` (exit code `0`, **0 errors, 14 warnings**).
   - Exact warnings reported:
     - `src/App.js:5:8` — `'ProtectedRoute' is defined but never used`
     - `src/components/ProtectedRoute.js:1:8, 2:10, 2:20, 5:11` — unused `React`, `Navigate`, `Outlet`, `auth`
     - `src/pages/AboutUs.js:1:16, 1:26, 1:37` — unused `useState`, `UseEffect` (**also wrong capitalization!**), `useRef`
     - `src/pages/ContactUs.js:3:10, 4:8` — unused `Link`, `HomePage`
     - `src/pages/Events.js:1:16, 1:26, 1:37` — unused `useState`, `UseEffect` (**also wrong capitalization!**), `useRef`
     - `src/pages/HomePage.js:48:11` — unused `handleDotClick`
   - **Impact:** In CI/hosting environments where `CI=true` (default on Netlify, Vercel, GitHub Actions), CRA (`react-scripts build`) promotes ESLint warnings to fatal build errors and aborts deployment!

### Code-Level Bugs & Incomplete Implementations
3. **Broken Tailwind CSS Build Configuration** (`package.json`, `src/index.css#L35-L37`)
   - `src/index.css` uses Tailwind v3 directives (`@tailwind base; @tailwind components; @tailwind utilities;`).
   - `package.json` installs `tailwindcss: ^4.1.14`, `postcss: ^8.5.6`, `autoprefixer: ^10.4.21`, with **no** `tailwind.config.js` or `postcss.config.js`.
   - `react-scripts` `5.0.1` internally pins `tailwindcss: ^3.0.2` and `postcss: ^8.4.4`.
   - Styling currently depends entirely on the runtime Play CDN script in `public/index.html#L18`, which fails offline and adds runtime overhead.
4. **Incomplete / Non-Functional `ProtectedRoute.js`** (`src/components/ProtectedRoute.js#L4-L7`)
   - Returns `undefined` and would crash/render nothing if mounted. `JSON.parse(localStorage.getItem("auth"))` also throws if malformed JSON is stored.
5. **Broken `Events.js` Stub** (`src/pages/Events.js`)
   - Only displays an empty heading; contains typo import `UseEffect`.
6. **Personalization Lost When Sharing Wishes** (`src/pages/Wishing.js#L252-L262`)
   - `shareMessage()` shares `window.location.href` (e.g., `/wishing`) without query parameters (`?name=...&festival=...&lang=...`). Recipients open a blank form rather than viewing the wish.
7. **Invalid Instagram Share Link** (`src/pages/Wishing.js#L523`)
   - `https://www.instagram.com/?url=...&caption=...` is not a supported Instagram web share endpoint.
8. **Deprecated Facebook Share `quote` Parameter** (`src/pages/Wishing.js#L515`)
   - Facebook's `sharer.php` ignores the `quote` query parameter.
9. **Potential EmailJS Template Variable Typo** (`src/pages/ContactUs.js#L84`)
   - Name input uses `name="form_name"` while email/phone use `from_email` / `from_phone`. If the EmailJS template expects `from_name`, the sender's name will be blank in emails. *(Cannot verify without EmailJS dashboard access.)*
10. **Horizontal Overflow & Curtain Stacking in `Wishing.js`** (`src/pages/Wishing.js#L320-L390`)
    - Parent container lacks `overflow-hidden`. Animated curtains (`z-20`) slide to `-100%` / `100%` and stay mounted, potentially creating horizontal scrollbars or overlapping the desktop sidebar (which has no `z-index` on `md+`).
11. **Non-Responsive Confetti Canvas** (`src/pages/Wishing.js#L200-L201`)
    - Canvas dimensions are set once when `showBanner` becomes `true`; resizing the window distorts/clips confetti.
12. **Truncated Sentence in `PrivacySecurity.js`** (`src/pages/PrivacySecurity.js#L121`)
    - Ends with `Contact us at` with no email or detail following it.
13. **Animation Class Name Collisions** (`src/pages/Wishing.js#L550-L551`)
    - Custom inline `.animate-pulse` and `.animate-bounce` override Tailwind's utility classes globally while `Wishing` is mounted.
14. **Full Page Reloads from Footer Links** (`src/components/Footer.js#L20-L23`)
    - Uses `<a href="...">` instead of React Router `<Link to="...">`.
15. **Missing 404 Route** (`src/App.js`)
    - Invalid paths render the layout shell with an empty `<Outlet />`.
16. **Duplicate Font Loading & Heavy Logo**
    - `Great Vibes` is loaded twice (`public/index.html#L23` and `src/pages/Wishing.js#L548`).
    - `public/logo.png` is `280,860` bytes (~274 KB) for a `w-32` (`128px`) sidebar logo.
17. **React 19 + CRA 5 Compatibility Risk**
    - `react@19.2.0` and `react-dom@19.2.0` are paired with unmaintained `react-scripts@5.0.1` (originally targeting React 18) and `@testing-library/user-event@13.5.0`. While ESLint ran cleanly, full production build behavior was **not** verified in this read-only audit.
18. **Stale Build Tooling Data Warnings** — *Verified*
    - `caniuse-lite` is 14 months old; `baseline-browser-mapping` is over 2 months old (reported by both `npm test` and `npx eslint src`).
19. **Extraneous / Unused Dependencies & Files**
    - Packages: `@sanskrit-coders/sanscript`, `lucide-react`, `styled-components`, `@testing-library/user-event`, unconfigured `tailwindcss`/`postcss`/`autoprefixer`.
    - Files: `src/components/Navbar.js`, `src/components/ProtectedRoute.js`, `src/pages/styles.js`, `src/App.css`, `src/logo.svg`.
20. **Lowercase Component Filename** (`src/components/layout.js`)
    - Inconsistent with PascalCase naming of other components (can cause issues on case-sensitive Linux build environments if mistyped in imports).
21. **Unverified External Asset Availability**
    - Third-party stock images (iStockPhoto, Pexels), blog images (SenseEarth, GeeksForGeeks), and Pixabay audio cannot be guaranteed to stay live or permit cross-origin hotlinking.

---

## 10. Testing Status

### Clearly Distinguished Verification Status

| Check / Feature | Method | Result | Notes |
|---|---|---|---|
| **Automated Unit Test (`src/App.test.js`)** | Executed `CI=true npm test -- --watchAll=false` | **FAILED** | 1 suite failed, 0 tests ran (`Cannot find module 'react-router-dom' from 'src/App.js'`). |
| **Static Lint Check (`src/`)** | Executed `npx eslint src` | **PASSED with Warnings** | Exit code `0`; **0 errors, 14 warnings** (`no-unused-vars`). |
| **Installed Packages & Git State** | Executed `npm ls --depth=0`, `git status`, `git log` | **VERIFIED** | Clean working tree, 20 commits, all declared packages installed. |
| **Production Build (`npm run build`)** | **NOT RUN** | **UNVERIFIED** | Skipped intentionally to respect read-only requirement (`npm run build` creates `build/`). |
| **Home Page Carousel & 20 Cards** | Code inspection only | **NOT TESTED** | Runtime rendering and external image loading not verified in a browser. |
| **Wishing Generator (EN/HI, Curtains, Confetti, Audio)** | Code inspection only | **NOT TESTED** | Runtime animation, autoplay audio, and mobile layout not verified in a browser. |
| **Social Sharing Buttons** | Code inspection only | **NOT TESTED** | WhatsApp intent looks valid; Instagram URL is invalid by spec; Facebook `quote` param is deprecated. |
| **Contact Us EmailJS Submission** | Code inspection only | **NOT TESTED** | Live email delivery and `form_name` template field mapping cannot be verified without network + EmailJS dashboard access. |
| **About Us / Privacy / Events Pages** | Code inspection only | **NOT TESTED** | Static JSX reviewed; browser rendering not verified. |

### Manual Verification Steps
1. Run `npm start` and open `http://localhost:3000` in Chrome/Firefox/Safari.
2. **Desktop & Mobile Layout:** Verify sidebar renders at `>=768px`, collapses to drawer below `768px`, opens via hamburger button, closes via `X` button / backdrop / link click.
3. **Home Page (`/`):** Confirm all 9 carousel images load, auto-advance every 3 seconds, loop seamlessly without jump, and all 20 festival cards load images cleanly across mobile/tablet/desktop widths.
4. **Wishing Page (`/wishing`):**
   - Submit empty form → verify alert text.
   - Select `Hindi` and submit without festival/name → verify Hindi alert text.
   - Generate a wish in English and Hindi → check curtain animation, horizontal overflow, sidebar z-index, confetti canvas (and window resize behavior), and audio playback (check console for autoplay errors).
   - Click **Create Another** → confirm form resets cleanly.
   - Inspect WhatsApp, Facebook, and Instagram share links.
5. **Contact Page (`/contact`):** Submit a test message with valid email and verify receipt in the destination inbox (specifically checking whether the sender name renders properly given `name="form_name"`).
6. **Footer Links:** Click each quick link and verify navigation target and whether a full page reload occurs.
7. **Invalid Route:** Visit `/nonexistent` to observe missing 404 page handling.
8. **Offline / Console Check:** Open DevTools Console & Network tabs to check for failed external image/audio/font requests, React warnings, and CSS conflicts between Tailwind CDN and Bootstrap CDN.

---

## 11. Deployment Analysis

- **Local Development Setup:** Runs via `npm start` (`react-scripts start`) serving at `http://localhost:3000` with hot reload. Verified environment: Node.js `v22.16.0`, npm `10.9.2`.
- **Production Configuration:** Standard CRA static SPA bundle output to `build/` via `npm run build` (`react-scripts build`). **No backend server required.**
- **Hosting & Deployment Requirements:** Any static host capable of SPA fallback routing (e.g., Netlify, Vercel, GitHub Pages with SPA redirect, Cloudflare Pages, Firebase Hosting, Nginx/Apache).
  - **Crucial:** Configure rewrite rule sending all unknown paths (e.g., `/wishing`, `/contact`, `/about`) to `/index.html`, otherwise refreshing any nested route returns HTTP 404.
- **Build Commands:**
  - Development: `npm start`
  - Production build: `npm run build`
  - Production build ignoring ESLint warnings in CI (temporary workaround only): `CI=false npm run build`
  - Tests: `npm test` (currently broken — see Section 9)
- **Environment Configuration:** No `.env` variables are currently read by the codebase. Moving EmailJS IDs to `REACT_APP_EMAILJS_SERVICE_ID`, `REACT_APP_EMAILJS_TEMPLATE_ID`, and `REACT_APP_EMAILJS_PUBLIC_KEY` is recommended before deployment.
- **Deployment Limitations & Risks:**
  1. **CI Build Failure:** Because `CI=true` treats the 14 ESLint warnings as errors, automated CI/CD builds on Netlify/Vercel/GitHub Actions will fail until warnings are fixed.
  2. **Runtime CDN Dependency:** Production relies on `cdn.tailwindcss.com` (explicitly marked by Tailwind as not intended for production), jsDelivr Bootstrap CDN, and Google Fonts CDN.
  3. **No Server-Side Rendering / Dynamic OG Meta Tags:** Sharing `/wishing` on WhatsApp or Facebook will show the generic `<title>React App</title>` and default CRA meta description rather than a festive preview card.
  4. **Third-Party Media Fragility:** All images and celebration audio are hotlinked externally rather than bundled or served from owned storage/CDN.
  5. **No Deployment Config Files:** Missing `vercel.json`, `netlify.toml`, `_redirects`, or GitHub Actions workflow.

---

## 12. Pending Work & Improvements

### Incomplete Features & Missing Functionality
- **Events Page (`src/pages/Events.js`):** Build actual upcoming events list/calendar with dates, descriptions, and optional link to `/wishing`.
- **Authentication / `ProtectedRoute.js`:** Either remove completely (if no accounts are planned) or implement a proper backend-backed authentication system.
- **Shareable Personalized Wish URLs:** Encode `name`, `festival`, and `lang` into query parameters (e.g., `/wishing?name=Rajesh&festival=Diwali&lang=hi`) so recipients immediately see the animated greeting!
- **404 Not Found Page:** Add a wildcard `<Route path="*" />`.
- **Active Nav Highlighting:** Switch sidebar `<Link>` to `<NavLink>` with active styling.
- **SEO & Branding Metadata:** Update `public/index.html` `<title>`, `<meta name="description">`, Open Graph tags, `public/manifest.json`, and `README.md`.
- **Policy Page Cleanup:** Rewrite `src/pages/PrivacySecurity.js` to accurately describe the static SPA + EmailJS data handling, and complete the truncated `"Contact us at"` line.

### Priority-Wise Improvements

**P0 — Critical / Blocking**
1. Fix the 14 ESLint warnings (including `UseEffect` typos) so CI production builds do not fail.
2. Fix `src/App.test.js` and Jest/Router compatibility (either migrate toolchain to **Vite + Vitest**, downgrade `react-router-dom` to v6, or add Jest `moduleNameMapper` configuration via CRACO/eject).
3. Replace Tailwind Play CDN + unconfigured Tailwind v4 + Bootstrap CDN with a single properly compiled CSS setup (recommended: migrate CRA 5 → **Vite** + Tailwind CSS v4).
4. Add missing `.env` entry to `.gitignore` and remove stray `y` / `y.pub` entries.

**P1 — High Impact**
5. Encode greeting state in URL query parameters in `src/pages/Wishing.js` so shared links actually display personalized wishes.
6. Fix `Wishing.js` UI bugs: add `overflow-hidden`, scope animation names to avoid colliding with Tailwind, handle window resize for confetti canvas, add mute/replay audio control, and replace invalid Instagram share intent with a "Copy Link" button / Web Share API (`navigator.share`).
7. Move EmailJS credentials into `REACT_APP_*` (or `VITE_*`) env vars, verify `form_name` vs `from_name`, add submit loading/disabled state, and configure EmailJS origin restrictions/rate limits.
8. Replace Christmas stock photos in `HomePage.js` carousel with festive Indian greeting banners matching the site identity.
9. Fix `PrivacySecurity.js` claims and truncated contact line.

**P2 — Medium / Nice to Have**
10. Convert `Footer.js` quick links from `<a href>` to React Router `<Link to>` and add `/about` and `/wishing`.
11. Make `HomePage.js` festival cards clickable (linking to `/wishing?festival=...`).
12. Render carousel pagination dots wired to `handleDotClick` plus prev/next controls and pause-on-hover.
13. Standardize `src/components/layout.js` filename to `Layout.js` and reconcile `"Gowardhan"` vs `"Govardhan"` and festival lists between `HomePage.js` and `Wishing.js` using a single `src/data/festivals.js` module.
14. Remove dead files (`Navbar.js`, `ProtectedRoute.js`, `styles.js`, `App.css`, `logo.svg`) and unused packages (`@sanskrit-coders/sanscript`, `lucide-react`, `styled-components`, outdated `@testing-library/user-event`).

### Recommended Architecture & Performance Optimizations
- **Migrate from CRA 5 (`react-scripts`) to Vite:** CRA is officially deprecated and struggles with React 19, Tailwind v4, and React Router v7 ESM exports. Vite provides faster builds, native Tailwind v4 support, and clean Vitest integration.
- **Centralize Festival Data:** Create `src/data/festivals.js` as a single source of truth for `HomePage`, `Wishing`, and `Events`.
- **Self-Host & Optimize Assets:** Download/license and optimize images (WebP/AVIF) and audio locally or in owned object storage; compress `public/logo.png` (currently 274 KB) and add `loading="lazy"` to below-the-fold card images in `HomePage.js`.
- **Remove Duplicate Font Import & Global CSS Bloat:** Remove Bootstrap 5.3.2 CDN if unused, and load both `Great Vibes` and `Poppins` once via `public/index.html` (removing `@import` in `Wishing.js`).
- **Route-Based Code Splitting:** Use `React.lazy` + `Suspense` for `/wishing` (heavy `framer-motion` import) and other pages.
- **Global Error Boundary:** Wrap the root app router in an `ErrorBoundary`, not just `Wishing.js`.
- **Enable SPA Hosting Config:** Commit `_redirects` / `netlify.toml` / `vercel.json` for deep-link refresh support.

---

## 13. Execution Instructions

*(This project is frontend-only; there is no backend server or database to start or connect.)*

### 1. Prerequisites
- **Node.js** `>= 20.0.0` (required by `react-router-dom@7.9.3`; locally verified on `v22.16.0`)
- **npm** (locally verified on `10.9.2`)

### 2. Install Dependencies
```powershell
cd "E:\Shubh Greeting\shubhgreeting-"
npm install
```

### 3. Configure Environment Variables
No environment variables are currently read by the project source code. No `.env` file is required to run locally right now.

### 4. Start the Frontend (Development Mode)
```powershell
npm start
```
Opens the development server at `http://localhost:3000`.

### 5. Start the Backend
Not applicable — this repository has **no backend server**.

### 6. Connect the Database
Not applicable — this repository has **no database**.

### 7. Other Project Scripts
- **Lint source files:**
  ```powershell
  npx eslint src
  ```
- **Run tests (currently fails due to Jest/Router v7 mismatch):**
  ```powershell
  npm test
  ```
  Single non-interactive run in PowerShell:
  ```powershell
  $env:CI = "true"; npm test -- --watchAll=false
  ```
- **Build for production (outputs static files to `build/`):**
  ```powershell
  npm run build
  ```
  *(Note: if `CI=true` is set in your environment, the build will fail until the 14 ESLint warnings are resolved.)*

---

## 14. Final Project Summary

| Category | Details |
|---|---|
| **Project Name** | Shubh Greetings (`shubhgreetings` v0.1.0) |
| **Frontend Status** | **Functional Prototype (Needs Cleanup)** — React 19 + React Router v7 SPA with 6 routed pages; 4 active UI pages (`HomePage`, `Wishing`, `AboutUs`, `ContactUs`), 1 static policy page (`PrivacySecurity`), 1 stub (`Events`). Styling relies on Tailwind Play CDN alongside unused Bootstrap CDN and unconfigured Tailwind v4 npm package. |
| **Backend Status** | **None** — No backend server or API layer exists in this repository. |
| **Database Status** | **None** — All data is hardcoded in JS arrays/objects inside `HomePage.js` and `Wishing.js`. |
| **Authentication Status** | **Not Implemented** — Only an unused, broken stub (`src/components/ProtectedRoute.js`) exists. |
| **API Status** | **Direct Client-Side Integration Only** — Uses `@emailjs/browser` (`sendForm`) for contact emails; external hotlinked images/audio; social URL share intents. Runtime delivery unverified. |
| **Security Status** | **Needs Attention** — Hardcoded EmailJS IDs/key (redacted), `.env` missing from `.gitignore`, no CAPTCHA/rate-limiting on contact form, external CDNs lack SRI hashes, and `PrivacySecurity.js` contains inaccurate security claims. |
| **Testing Status** | **Failing / Insufficient** — Verified `npm test` fails to run (`Cannot find module 'react-router-dom'`); only default CRA test exists. Verified `npx eslint src` passes with 0 errors and 14 warnings. Production build and browser runtime were not tested in this read-only audit. |
| **Deployment Status** | **Not Configured** — Static SPA deployable to Netlify/Vercel/etc., but lacks SPA rewrite config, SEO metadata, compiled Tailwind build, and will fail CI builds with `CI=true` due to ESLint warnings. |
| **Major Issues** | 1) Jest fails to resolve `react-router-dom@7.9.3`; 2) 14 ESLint warnings (including `UseEffect` typos); 3) Tailwind v4 / CRA 5 mismatch forcing Play CDN usage; 4) Shared wish URLs lose personalization & Instagram share link is invalid; 5) Inaccurate `PrivacySecurity.js` claims & truncated text; 6) Christmas carousel images mismatch Indian festival brand; 7) Unverified `form_name` EmailJS field. |
| **Pending Tasks** | Fix ESLint warnings & Jest/Vite migration; compile Tailwind properly and remove Bootstrap CDN; implement `Events.js` & 404 route; add query-param personalization & Web Share/Copy Link in `Wishing.js`; move EmailJS IDs to env vars; rewrite `PrivacySecurity.js`; replace carousel images & optimize `logo.png`; clean dead files/deps; update `index.html`, `manifest.json`, and `README.md`. |
