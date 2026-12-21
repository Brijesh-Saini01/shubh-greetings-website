# Shubh Greetings — Complete Technology Modernization & Migration Roadmap

> **Document Date:** 2026-12-19
> **Current Repository:** `E:\Shubh Greeting\shubhgreeting-` (`master`, 20 commits, HEAD `8a0a2c2`)
> **Target Platforms:** Web (Next.js App Router), Android & iOS (Expo / React Native + Expo Router)
> **Scope:** Analysis, architecture, database/API design, and migration planning only. **No existing project files were modified, deleted, or overwritten; no packages were installed; no new application or database has been created.**
> **Status Legend:** `IMPLEMENTED` (present in current code), `UNVERIFIED` (code exists, runtime/live integration not verified), `BROKEN` (verified failure or non-functional code), `MISSING` (does not exist today), `PROPOSED` (planned for target architecture).

---

## Executive Summary & Verified Stable Technology Stack

Shubh Greetings is currently a **frontend-only Create React App (CRA 5) prototype** featuring 4 functional UI pages, 1 static policy page, 1 stub page, and 0 backend/database/auth infrastructure. While the core concept and bilingual (English/Hindi) festive wish generator provide a solid foundation, CRA 5 is deprecated, automated tests fail to run, styling depends on the Tailwind Play CDN, and there is no mobile app or shareable greeting persistence.

### Target Production-Stable Stack (Verified — No Beta Releases)

| Layer | Technology | Target Stable Version | Notes / Compatibility |
|---|---|---|---|
| **Monorepo / Build** | Turborepo + pnpm | `turbo ^2.11.x` (`2.11.17`), `pnpm ^12.x` | Workspaces with task caching & shared TS packages |
| **Runtime** | Node.js LTS | `>= 22.13.x` (local verified: `v22.16.0`) | Required by Expo SDK 58 and `@supabase/supabase-js` v2.x |
| **Language** | TypeScript | `7.1.x` (`7.1.2`) *(check peer deps)* | Native Go compiler (`tsgo`). Verify compatibility with Expo SDK 58 & ESLint plugins at scaffold time; pin `6.0.x` if any plugin requires JS API compatibility |
| **Web Framework** | Next.js (App Router) | `16.5.x` (`16.5.3`) | Active LTS; Turbopack bundler, Server Components, Route Handlers, Metadata / OG image generation |
| **React (Web & Shared)** | React / React DOM | `19.3.x` (`19.3.0`) | Aligned with Expo SDK 58's React 19.3.0 |
| **Web Styling** | Tailwind CSS | `4.3.x` (`4.3.5`) | CSS-first config (`@import "tailwindcss";` + `@theme`), zero Play CDN |
| **Web Animations** | Framer Motion | `12.x` (currently `12.23.22`) | Curtain reveal, micro-interactions, respects `prefers-reduced-motion` |
| **Mobile Framework** | Expo SDK (Stable) | **SDK 58** *(NOT SDK 59 Beta)* | Ships React Native `0.88`, React `19.3.0`, React Native Web `0.21.0` |
| **Mobile Navigation** | Expo Router | `~58.0.0` | File-based routing mirroring Next.js App Router mental model |
| **Mobile Styling** | NativeWind / StyleSheet | NativeWind stable for SDK 58 *(or RN StyleSheet + shared tokens)* | Validate SDK 58 compatibility before adopting; fallback is typed `StyleSheet` consuming `packages/shared` tokens |
| **Mobile Animations** | `react-native-reanimated` + `react-native-confetti-cannon` / Skia | SDK 58–compatible via `npx expo install` | 60fps native curtain & confetti animations |
| **Backend / BaaS** | Supabase | Hosted Cloud / Local CLI (PostgreSQL) | Managed Postgres, Auth, Storage, RLS, Edge Functions |
| **Supabase SDKs** | `@supabase/supabase-js`, `@supabase/ssr` | `^2.120.x` (`2.120.1`), `^0.12.x` (`0.12.7`) | `@supabase/ssr` handles HttpOnly cookie sessions in Next.js 16 |
| **State Management** | Zustand | `^5.1.x` (`5.1.0`) | Lightweight cross-platform client state (auth UI, editor draft, language) |
| **Forms** | React Hook Form + `@hookform/resolvers` | `^7.94.x` (`7.94.0`) | Shared pattern across Web & Mobile (`Controller`) |
| **Validation** | Zod | `^4.6.x` (`4.6.7`) | Shared schemas in `packages/validation` (client + server) |
| **Email Service** | Resend *(via Supabase Edge Function or Next.js Route Handler)* | Stable REST/SDK | Replaces client-side EmailJS; keeps API keys strictly server-side |
| **Version Control** | Git & GitHub | Existing repo (`developer-rajesh01/shubhgreeting-`) | Add branch protection, PR checks, GitHub Actions CI |

> **Important Version Safety Note:** Expo SDK **59** is currently in beta and is explicitly **excluded**. This roadmap targets **Expo SDK 58** (latest stable). Always install Expo native dependencies using `npx expo install` so native versions match SDK 58.

---

## Phase 1: Existing Project Inspection (Verified Against Source Code)

Findings from `PROJECT_COMPLETE_ANALYSIS_REPORT.md` were cross-verified directly against all files in `src/` and `public/`.

### 1.1 Existing Pages & Components

| Path | Lines | Actual Source Status | Verified Findings |
|---|---|---|---|
| `src/App.js` | 36 | `IMPLEMENTED` | `BrowserRouter` + 6 nested routes (`/`, `/about`, `/contact`, `/privacy`, `/events`, `/wishing`) inside `<Layout />`. Unused import `ProtectedRoute` on line 5. **Missing:** 404 wildcard route, global `ErrorBoundary`. |
| `src/index.js` | 17 | `IMPLEMENTED` | `ReactDOM.createRoot` mounting `<App />` in `React.StrictMode`. `reportWebVitals()` invoked with no callback (no-op). |
| `src/components/layout.js` | 186 | `IMPLEMENTED` (`UNVERIFIED` runtime) | Lowercase filename. Persistent desktop sidebar (`w-64`, `#0A524C`), fixed mobile header (`md:hidden`), slide-out drawer with backdrop, independent `h-screen overflow-y-auto` scroll containers, `<Outlet />`, `<Footer />`. **Missing:** active link highlighting (`NavLink`). |
| `src/components/Footer.js` | 40 | `IMPLEMENTED` | 3-column gradient teal footer (`#06403B` → `#3F6668` → `#2E4D4F`). Uses raw `<a href>` (causes full-page reloads), omits `/about` and `/wishing`, hardcodes `<CONTACT_EMAIL>` and `<CONTACT_PHONE>` (redacted). |
| `src/components/Navbar.js` | 63 | `IMPLEMENTED` (Unused) | Legacy fixed sidebar replaced by `layout.js`. Contains typo `"Shubh1 Greetings"`. |
| `src/components/ProtectedRoute.js` | 9 | `BROKEN` (Unused) | Stub reading `JSON.parse(localStorage.getItem("auth"))` with no `try/catch` and returning `undefined`. Unused imports: `React`, `Navigate`, `Outlet`. |
| `src/pages/HomePage.js` | 245 | `IMPLEMENTED` (`UNVERIFIED` runtime) | Auto-sliding 9-image carousel (`3000ms` interval, cloned-slide loop via `transitionend`) + 20 hardcoded Indian festival cards. **Bugs/Issues:** all 9 carousel slides are Christmas stock photos; `handleDotClick` (lines 48–51) is unused; cards are non-interactive; `ml-2` without `mr-2`. |
| `src/pages/Wishing.js` | 585 | `IMPLEMENTED` (`UNVERIFIED` runtime) | Local `ErrorBoundary`, 17 festivals, EN/HI labels, gradient curtains (Framer Motion), HTML5 Canvas confetti, Pixabay MP3 audio, WhatsApp/Facebook/Instagram share links. **Bugs/Issues:** shared URL drops `name`/`festival`/`lang`; Instagram web share URL is invalid; Facebook `quote` param is deprecated; parent lacks `overflow-hidden`; confetti canvas ignores window resize; inline `<style>` overrides Tailwind `.animate-pulse`/`.animate-bounce`; duplicates Google Fonts `@import`; `"Gowardhan"` spelling mismatch vs `"Govardhan"`; festival list diverges from `HomePage.js`; `@sanskrit-coders/sanscript` commented out. |
| `src/pages/Events.js` | 13 | `BROKEN` / Incomplete Stub | Renders only `<h2>Upcoming Events</h2>`. Contains unused/typo import `UseEffect` alongside unused `useState`, `useRef`. |
| `src/pages/AboutUs.js` | 83 | `IMPLEMENTED` (`UNVERIFIED` runtime) | Static brand mission, vision, "Why Choose Us" list, and external SenseEarth Diwali image. Contains unused/typo import `UseEffect` alongside unused `useState`, `useRef`. |
| `src/pages/ContactUs.js` | 138 | `IMPLEMENTED` (`UNVERIFIED` runtime) | Uncontrolled form (`useRef`) calling `emailjs.sendForm` with hardcoded `<EMAILJS_SERVICE_ID>`, `<EMAILJS_TEMPLATE_ID>`, `<EMAILJS_PUBLIC_KEY>`. 10s toast alert. **Issues:** input uses `name="form_name"` (likely typo for `from_name`), no submit loading/disabled state, no CAPTCHA/rate limiting, unused `Link`/`HomePage` imports, GeeksForGeeks external image. |
| `src/pages/PrivacySecurity.js` | 128 | `IMPLEMENTED` (Inaccurate Content) | Claims cloud databases, AES-256 backups, MFA, RBAC, audit logs, and vulnerability scans—**none exist in the current repo**. Truncated ending `"Contact us at"` (line 121). Uses `ShubhGreetings` (no space). |
| `src/pages/styles.js` | 96 | Unused | `styled-components` definitions never imported anywhere. |
| `src/App.css`, `src/logo.svg` | 38 / — | Unused | Default CRA boilerplate. |
| `src/index.css` | 37 | `BROKEN` Build Config | Uses Tailwind v3 directives (`@tailwind base/components/utilities`) while `package.json` installs Tailwind `^4.1.14` with no `tailwind.config.js` or `postcss.config.js`. Unused `.carousel-img` rule. |
| `src/App.test.js` | 8 | `BROKEN` (Verified) | Fails under `CI=true npm test -- --watchAll=false`: `Cannot find module 'react-router-dom' from 'src/App.js'`. Also asserts non-existent `/learn react/i`. |

### 1.2 Existing Assets, Styling, Config & Dependencies
- **Public assets:** `favicon.ico` (3.8 KB), `logo.png` (**274 KB** — needs optimization for mobile/web), `logo192.png` (5.3 KB), `logo512.png` (9.6 KB), `manifest.json` (default CRA `"React App"`), `robots.txt` (permissive).
- **External hotlinked media (no ownership guarantee):** `media.istockphoto.com` (16 images), `images.pexels.com` (13 images), `senseearth.co.uk` (1 image), `media.geeksforgeeks.org` (1 image), `cdn.pixabay.com` (1 audio MP3).
- **`public/index.html`:** Loads Tailwind Play CDN (`cdn.tailwindcss.com`), Bootstrap 5.3.2 CSS/JS CDN (unused, risks Preflight conflict), Google Font `Great Vibes`, and still uses `<title>React App</title>`.
- **`.gitignore`:** Missing plain `.env` ignore rule; contains stray entries `y` and `y.pub`.
- **Verified ESLint status:** `npx eslint src` exits `0` with **0 errors, 14 warnings** (`no-unused-vars`).
- **Unused packages in `package.json`:** `@sanskrit-coders/sanscript`, `lucide-react`, `styled-components`, `@testing-library/user-event` (`v13.5.0` mismatched with RTL `v16`), plus unconfigured `tailwindcss`/`postcss`/`autoprefixer`.

### 1.3 Status Breakdown Summary
- **Implemented:** Routing shell, Home carousel + 20 cards, Wishing EN/HI generator + animations + WhatsApp link, About Us, Footer, Contact form wiring.
- **Unverified:** Live EmailJS email delivery & `form_name` template mapping, production `npm run build`, external media hotlink reliability, autoplay audio behavior across browsers, responsive mobile layout in a real browser.
- **Broken:** `npm test` (Jest 27 vs Router v7 ESM `exports`), `ProtectedRoute.js`, Tailwind v4 npm build config, Instagram web share link, personalized URL sharing, `PrivacySecurity.js` truncated line & claims.
- **Missing:** Backend/API, PostgreSQL database, real Auth/Profiles, Saved Greetings, Events data/UI, Admin Dashboard, 404 page, SEO/OG metadata, Android & iOS apps, CI/CD configs.

---

## Phase 2: Migration Mapping (Existing → Modernized Architecture)

> No existing feature is removed without explicit approval. Unused legacy files are flagged as **Candidate to Deprecate (Approval Required)**.

| Existing File / Feature | Existing Functionality | New Technology | New Destination Path(s) | Required Modifications | Dependencies | Complexity |
|---|---|---|---|---|---|---|
| `src/App.js` (routing) | 6 client-side routes under `Layout` | Next.js App Router & Expo Router | `apps/web/src/app/layout.tsx`, `apps/mobile/src/app/_layout.tsx` | Convert to file-based routes; add `not-found.tsx`, global `error.tsx`, auth route groups `(auth)` and `(app)` | `next`, `expo-router` | Medium |
| `src/components/layout.js` | Desktop sidebar + mobile drawer + top bar | React Server/Client Components + Tailwind v4 / Expo Tabs + Drawer | `apps/web/src/components/layout/AppShell.tsx`, `Sidebar.tsx`, `MobileHeader.tsx`; `apps/mobile/src/app/(tabs)/_layout.tsx` | Rename PascalCase; add active route highlighting; fix nested scroll issues; add auth menu (Sign In / Profile) | `lucide-react`, `@expo/vector-icons`, Zustand | Medium |
| `src/components/Footer.js` | 3-column footer + links + contact | Next.js `<Link>` + Tailwind v4 | `apps/web/src/components/layout/Footer.tsx` | Replace `<a href>` with `<Link>`; add `/about` & `/wishing`; move contact details to `packages/shared/src/constants.ts`; update brand copy | `next/link`, `packages/shared` | Low |
| `src/pages/HomePage.js` (Carousel) | 9 auto-sliding images (currently Christmas photos) | Next.js RSC + Client Carousel / RN `FlatList` pager | `apps/web/src/app/page.tsx`, `apps/web/src/components/home/HeroCarousel.tsx`; `apps/mobile/src/components/home/HeroCarousel.tsx` | Replace Christmas photos with owned Indian festival banners in Supabase Storage; render `handleDotClick` dots + prev/next + pause-on-hover | Supabase Storage, `greeting_categories` / featured banners | Medium |
| `src/pages/HomePage.js` (20 Festival Cards) | Hardcoded `cards` array rendered in 1–5 col grid | Supabase DB + Next.js `Image` / Expo `Image` | `apps/web/src/components/home/CategoryGrid.tsx`; `apps/mobile/src/app/(tabs)/index.tsx` | Seed 20 categories into `greeting_categories` table; make cards clickable → `/categories/[slug]` or `/wishing?category=[slug]` | `packages/api`, `packages/types`, Supabase | Medium |
| `src/pages/Wishing.js` (Wish Form & EN/HI Labels) | 17 festivals, EN/HI selector, sender name, `alert()` validation | React Hook Form + Zod + Zustand + DB Templates | `packages/validation/src/wish.schema.ts`, `packages/shared/src/i18n/`; `apps/web/src/app/wishing/page.tsx`; `apps/mobile/src/app/(tabs)/create.tsx` | Replace `alert()` with inline RHF + Zod errors; reconcile `"Gowardhan"` → `"Govardhan"` and merge festival lists; add recipient name & custom message fields | `react-hook-form`, `zod`, `zustand`, `packages/api` | High |
| `src/pages/Wishing.js` (Curtain & Confetti Animation) | Framer Motion curtains, Canvas confetti, Pixabay audio | Web: Framer Motion + Canvas / Mobile: Reanimated + Lottie/Confetti + `expo-av`/`expo-audio` | `apps/web/src/components/wishing/GreetingPlayer.tsx`; `apps/mobile/src/components/wishing/GreetingPlayer.tsx` | Add `overflow-hidden`, resize observer on canvas, reduced-motion support, audio mute/replay toggle, self-hosted audio in Supabase Storage; scope animation class names | `framer-motion`, `react-native-reanimated`, `expo-audio` | High |
| `src/pages/Wishing.js` (Social Sharing) | WhatsApp, Facebook (`quote`), broken Instagram URL | Persisted short slug URL `/w/[slug]` + dynamic OG image + Web Share API / RN `Share` | `apps/web/src/app/w/[slug]/page.tsx`, `apps/web/src/app/w/[slug]/opengraph-image.tsx`; `apps/mobile/src/components/sharing/ShareSheet.tsx` | Save wish to `personalized_wishes` returning shareable `slug`; fix Instagram with Copy Link / Save Image / Native Share Sheet; dynamic OG card for WhatsApp/FB previews | `next/og`, `expo-sharing`, `expo-clipboard`, `react-native-view-shot` | High |
| `src/pages/Wishing.js` (`ErrorBoundary`) | Local class error boundary | Next.js `error.tsx` + global RN ErrorBoundary | `apps/web/src/app/error.tsx`, `apps/mobile/src/components/ErrorBoundary.tsx` | Promote to app-wide error handling with recovery button | Next.js, React | Low |
| `src/pages/ContactUs.js` | EmailJS browser form + toast | RHF + Zod + Next.js Route Handler / Edge Function + Postgres + Resend | `apps/web/src/app/contact/page.tsx`, `apps/web/src/app/api/contact/route.ts`; `apps/mobile/src/app/contact.tsx` | Remove client EmailJS keys; fix `form_name` → `senderName`; persist to `contact_messages`; send email server-side via Resend; add rate limiting + Turnstile/honeypot; add loading state | `react-hook-form`, `zod`, Resend, Supabase | Medium |
| `src/pages/AboutUs.js` | Static brand mission & vision | Next.js RSC + RN ScrollView | `apps/web/src/app/about/page.tsx`, `apps/mobile/src/app/about.tsx` | Remove unused `UseEffect`/`useState`/`useRef`; migrate image to Supabase Storage; add Hindi toggle support | `packages/shared`, Supabase Storage | Low |
| `src/pages/Events.js` | Stub heading only | Supabase `events` table + Calendar/List UI | `apps/web/src/app/events/page.tsx`, `apps/mobile/src/app/(tabs)/events.tsx` | Implement real upcoming/past festival events list, filtering, countdown, and "Create Wish" CTA | `packages/api`, Supabase `events` | Medium |
| `src/pages/PrivacySecurity.js` | Inaccurate static claims, truncated line | Next.js RSC + RN ScrollView (Markdown/JSON copy) | `apps/web/src/app/privacy/page.tsx`, `apps/mobile/src/app/privacy.tsx` | Rewrite accurately to reflect Supabase Auth, RLS, Storage, Contact form retention, account deletion rights; fix truncated ending | `packages/shared` | Low |
| `src/components/ProtectedRoute.js` | Broken `localStorage` stub | Supabase Auth + Next.js Proxy/Middleware + Expo Router Guard | `apps/web/src/middleware.ts` *(or `proxy.ts` per Next 16)*; `apps/mobile/src/app/(auth)/_layout.tsx` | Replace completely with real session-verified auth guards | `@supabase/ssr`, `@supabase/supabase-js` | Medium |
| `public/logo.png` & external images | 274 KB PNG + 31 hotlinked assets | Optimized WebP/PNG + Supabase Storage CDN | `apps/web/public/`, `apps/mobile/assets/`, Supabase buckets `brand-assets`, `templates` | Compress logo; obtain licensed/original images; eliminate hotlinking to iStock/GeeksForGeeks/SenseEarth | Supabase Storage, `sharp` | Medium |
| `public/index.html` & `manifest.json` | Default CRA metadata + Play CDN + Bootstrap CDN | Next.js Metadata API + `manifest.ts` + Expo `app.json` | `apps/web/src/app/layout.tsx`, `apps/web/src/app/manifest.ts`, `apps/mobile/app.json` | Remove Bootstrap & Tailwind Play CDN; configure SEO metadata, favicons, PWA icons, app icons & splash screen | Next.js 16, Expo SDK 58 | Low |
| `src/index.css` & `src/App.css` | Broken Tailwind v3 directives + unused CRA CSS | Tailwind CSS v4 CSS-first config | `apps/web/src/app/globals.css` | Replace with `@import "tailwindcss";` + `@theme` brand tokens | `tailwindcss` v4 | Low |
| `src/components/Navbar.js` | Unused legacy sidebar | — | **Candidate to Deprecate (Approval Required)** | Superseded by `AppShell`/`Sidebar` | — | Low |
| `src/pages/styles.js` | Unused `styled-components` | — | **Candidate to Deprecate (Approval Required)** | Replaced by Tailwind v4 & RN StyleSheet | — | Low |
| `src/logo.svg`, `src/App.test.js` | Unused CRA logo & broken test | Vitest + Playwright + Jest Expo | `apps/web/tests/`, `apps/mobile/__tests__/` | Replace with real unit, component, and E2E tests | Vitest, Testing Library, Playwright | Medium |
| `@sanskrit-coders/sanscript` | Commented out in `Wishing.js` | Optional future transliteration feature | Hold / **Confirm before removing** | Decide whether Roman→Devanagari transliteration is desired in v2 | — | Low |

---

## Phase 3: New Scalable Monorepo Architecture

```text
shubh-greetings/
├── .github/
│   └── workflows/                  # CI pipelines (lint, typecheck, test, web build, EAS triggers)
├── apps/
│   ├── web/                        # Next.js 16 (App Router) + React 19.3 + Tailwind v4
│   │   ├── public/                 # Static brand assets (favicon, compressed logo, robots.txt)
│   │   ├── src/
│   │   │   ├── app/                # File-based routing (App Router)
│   │   │   │   ├── (marketing)/    # Public pages: /, /about, /events, /contact, /privacy
│   │   │   │   ├── (auth)/         # /login, /register, /forgot-password, /reset-password, /verify
│   │   │   │   ├── (dashboard)/    # Protected: /profile, /saved, /my-wishes
│   │   │   │   ├── admin/          # Role-protected admin panel (categories, templates, events, messages)
│   │   │   │   ├── categories/     # /categories, /categories/[slug]
│   │   │   │   ├── wishing/        # /wishing (editor + live preview)
│   │   │   │   ├── w/[slug]/       # Public shareable wish page + opengraph-image.tsx
│   │   │   │   ├── api/            # Server Route Handlers (/api/contact, /api/wishes, /api/og, /api/auth/callback)
│   │   │   │   ├── layout.tsx      # Root layout, fonts (next/font), metadata, providers
│   │   │   │   ├── globals.css     # Tailwind v4 @import + @theme design tokens
│   │   │   │   ├── error.tsx       # App-wide error boundary
│   │   │   │   └── not-found.tsx   # Custom 404 page
│   │   │   ├── components/         # Web-specific UI components (layout, home, wishing, editor, sharing, auth, ui)
│   │   │   ├── lib/                # Web Supabase SSR clients (server.ts, browser.ts, middleware.ts)
│   │   │   └── stores/             # Web-bound Zustand stores (optional wrapper over shared factories)
│   │   ├── next.config.ts
│   │   ├── tsconfig.json
│   │   └── package.json
│   └── mobile/                     # Expo SDK 58 + React Native 0.88 + Expo Router
│       ├── assets/                 # App icon, adaptive icon, splash screen, local fallback fonts/sounds
│       ├── src/
│       │   ├── app/                # Expo Router file-based screens
│       │   │   ├── (tabs)/         # Bottom tabs: index (Home), categories, create (Wish), events, profile
│       │   │   ├── (auth)/         # login, register, forgot-password, reset-password
│       │   │   ├── w/[slug].tsx    # Deep-linked shareable wish viewer
│       │   │   ├── category/[slug].tsx
│       │   │   ├── saved.tsx
│       │   │   ├── about.tsx
│       │   │   ├── contact.tsx
│       │   │   ├── privacy.tsx
│       │   │   └── _layout.tsx     # Root providers, auth listener, deep-link handler
│       │   ├── components/         # Native UI components (Reanimated curtains, ShareSheet, cards)
│       │   └── lib/                # Expo Supabase client using expo-secure-store adapter
│       ├── app.json                # Expo config (bundle ID, scheme: shubhgreetings://, permissions)
│       ├── eas.json                # EAS Build profiles (development, preview APK, production AAB/IPA)
│       ├── tsconfig.json
│       └── package.json
├── packages/
│   ├── types/                      # Pure TypeScript domain types + generated Supabase Database types
│   │   └── src/
│   │       ├── database.types.ts   # Generated via `supabase gen types typescript`
│   │       └── domain.ts           # Category, Template, Wish, Event, Profile, ApiResult
│   ├── validation/                 # Shared Zod v4 schemas (auth, profile, wish, contact, event, admin)
│   │   └── src/
│   │       ├── auth.schema.ts
│   │       ├── wish.schema.ts
│   │       ├── contact.schema.ts
│   │       ├── profile.schema.ts
│   │       └── event.schema.ts
│   ├── shared/                     # Platform-agnostic constants, design tokens, i18n, helpers (NO DOM/RN imports)
│   │   └── src/
│   │       ├── theme/tokens.ts     # Brand colors, typography scale, spacing, radii
│   │       ├── i18n/               # EN & HI UI strings and greeting message builders
│   │       ├── utils/              # Slug generator, date formatters, share URL builders
│   │       └── constants.ts        # App name, supported languages, social links, contact config
│   └── api/                        # Typed Supabase data-access layer + platform-agnostic Zustand store factories
│       └── src/
│           ├── client.ts           # Factory accepting any SupabaseClient instance
│           ├── services/           # categories, templates, wishes, saved, events, profiles, contact
│           └── stores/             # editorStore, authUiStore, preferencesStore factories
├── supabase/
│   ├── config.toml                 # Local Supabase CLI configuration
│   ├── migrations/                 # Versioned SQL migrations (tables, indexes, triggers, RLS policies)
│   ├── seed.sql                    # Initial 20 categories, starter templates, sample upcoming events
│   └── functions/                  # Optional Deno Edge Functions (send-contact-email, cleanup-expired)
├── docs/                           # Architecture decisions (ADRs), API docs, runbooks, store checklists
├── .env.example                    # Placeholder environment variable template (committed)
├── .gitignore                      # Ignores .env, .env.*, build artifacts, node_modules, native creds
├── package.json                    # Root pnpm workspace scripts
├── pnpm-workspace.yaml             # Declares apps/* and packages/*
├── turbo.json                      # Build/lint/typecheck/test dependency pipeline
└── tsconfig.base.json              # Shared strict TypeScript compiler defaults
```

### Package Dependency Graph

```mermaid
flowchart TD
    Web["apps/web (Next.js 16)"] --> Api["packages/api"]
    Web --> Validation["packages/validation"]
    Web --> Shared["packages/shared"]
    Web --> Types["packages/types"]

    Mobile["apps/mobile (Expo SDK 58)"] --> Api
    Mobile --> Validation
    Mobile --> Shared
    Mobile --> Types

    Api --> Validation
    Api --> Shared
    Api --> Types

    Validation --> Types
    Supabase["supabase (Migrations + RLS + Functions)"] -. "generates types" .-> Types
```

### Folder Responsibility Summary
- **`apps/web`:** Next.js App Router frontend, SEO, SSR, dynamic OG images, server-only API routes, and Admin Dashboard.
- **`apps/mobile`:** Native Android & iOS experience using Expo Router, `expo-secure-store`, native share sheet, haptics, and deep links.
- **`packages/types`:** Single source of truth for TS interfaces and auto-generated Postgres types. Zero runtime dependencies.
- **`packages/validation`:** Shared Zod schemas guaranteeing identical validation rules on Web, Mobile, and server handlers.
- **`packages/shared`:** Design tokens, EN/HI localization dictionaries, festival message templates, URL builders, and formatting utilities (strictly runtime-agnostic — no `window`, `document`, or `react-native` imports).
- **`packages/api`:** Encapsulated repository functions (`getCategories()`, `createWish()`, `toggleSavedGreeting()`, etc.) accepting an injected `SupabaseClient` so Web uses `@supabase/ssr` and Mobile uses `@supabase/supabase-js` + `expo-secure-store` identically.
- **`supabase`:** Database source of truth — reproducible migrations, RLS policies, seed data, and Edge Functions.
- **`docs`:** Architectural records, testing guides, privacy policy drafts, and App Store / Play Store submission checklists.

---

## Phase 4: Database Planning (PostgreSQL / Supabase Schema Design)

> **Design Only:** No database, table, or migration has been created yet.

### Entity-Relationship Diagram

```mermaid
erDiagram
    AUTH_USERS ||--|| USER_PROFILES : "has profile"
    USER_PROFILES ||--o{ PERSONALIZED_WISHES : "creates"
    USER_PROFILES ||--o{ SAVED_GREETINGS : "bookmarks"
    USER_PROFILES ||--o{ CONTACT_MESSAGES : "optionally submits"
    GREETING_CATEGORIES ||--o{ GREETING_TEMPLATES : "contains"
    GREETING_CATEGORIES ||--o{ PERSONALIZED_WISHES : "categorizes"
    GREETING_CATEGORIES ||--o{ EVENTS : "relates to"
    GREETING_TEMPLATES ||--o{ PERSONALIZED_WISHES : "styles"
    GREETING_TEMPLATES ||--o{ SAVED_GREETINGS : "saved template"
    PERSONALIZED_WISHES ||--o{ SAVED_GREETINGS : "saved wish"

    USER_PROFILES {
        uuid id PK, FK
        text full_name
        text avatar_url
        text preferred_language
        text role
    }
    GREETING_CATEGORIES {
        uuid id PK
        text slug UK
        text name_en
        text name_hi
        boolean is_active
    }
    GREETING_TEMPLATES {
        uuid id PK
        uuid category_id FK
        text slug UK
        jsonb curtain_style
        text default_message_en
        text default_message_hi
    }
    PERSONALIZED_WISHES {
        uuid id PK
        text share_slug UK
        uuid user_id FK
        uuid category_id FK
        uuid template_id FK
        text sender_name
        text language
        boolean is_public
    }
    SAVED_GREETINGS {
        uuid id PK
        uuid user_id FK
        uuid template_id FK
        uuid wish_id FK
    }
    CONTACT_MESSAGES {
        uuid id PK
        uuid user_id FK
        text sender_name
        text sender_email
        text status
    }
    EVENTS {
        uuid id PK
        uuid category_id FK
        text slug UK
        date event_date
        boolean is_published
    }
```

### 4.1 Users (`auth.users`)
Managed entirely by **Supabase Authentication** (do **not** create a duplicate custom password table).
- Key columns provided by Supabase: `id (uuid PK)`, `email`, `encrypted_password`, `email_confirmed_at`, `created_at`, `last_sign_in_at`, `raw_user_meta_data`.

### 4.2 Helper Function & Triggers (Design)
- `public.handle_updated_at()` — `BEFORE UPDATE` trigger setting `new.updated_at = now()`.
- `public.handle_new_user()` — `AFTER INSERT ON auth.users` trigger auto-creating a `public.user_profiles` row with default `role = 'user'`.
- `public.is_admin()` — `SECURITY DEFINER` SQL helper checking `EXISTS (SELECT 1 FROM public.user_profiles WHERE id = auth.uid() AND role = 'admin')` to keep RLS policies clean and recursion-free.

### 4.3 Table Structures

#### `public.user_profiles`
| Column | Type | Constraints | Notes |
|---|---|---|---|
| `id` | `uuid` | `PK`, `REFERENCES auth.users(id) ON DELETE CASCADE` | 1:1 with Supabase Auth user |
| `full_name` | `text` | `NOT NULL DEFAULT ''`, `CHECK (char_length(full_name) <= 100)` | Display name |
| `avatar_url` | `text` | Nullable | Supabase Storage path/URL |
| `preferred_language` | `text` | `NOT NULL DEFAULT 'en'`, `CHECK (preferred_language IN ('en', 'hi'))` | Synced across web & mobile |
| `role` | `text` | `NOT NULL DEFAULT 'user'`, `CHECK (role IN ('user', 'admin'))` | **Immutable by non-admin** |
| `is_active` | `boolean` | `NOT NULL DEFAULT true` | Account status |
| `created_at` | `timestamptz` | `NOT NULL DEFAULT now()` | |
| `updated_at` | `timestamptz` | `NOT NULL DEFAULT now()` | Auto-updated via trigger |

- **Indexes:** PK on `id`; index on `role` where `role = 'admin'`.

#### `public.greeting_categories`
Stores the 20 existing festivals from `HomePage.js` plus additions from `Wishing.js` (single unified catalog, fixing `"Gowardhan"` vs `"Govardhan"`).
| Column | Type | Constraints | Notes |
|---|---|---|---|
| `id` | `uuid` | `PK DEFAULT gen_random_uuid()` | |
| `slug` | `text` | `UNIQUE NOT NULL` | e.g., `diwali`, `holi`, `christmas` |
| `name_en` | `text` | `NOT NULL` | English festival name |
| `name_hi` | `text` | `NOT NULL` | Hindi festival name (Devanagari) |
| `description_en` | `text` | `NOT NULL DEFAULT ''` | Short card description (EN) |
| `description_hi` | `text` | `NOT NULL DEFAULT ''` | Short card description (HI) |
| `cover_image_url` | `text` | Nullable | Supabase Storage path |
| `banner_image_url` | `text` | Nullable | Hero/carousel image |
| `is_featured` | `boolean` | `NOT NULL DEFAULT false` | Shown in homepage carousel |
| `is_active` | `boolean` | `NOT NULL DEFAULT true` | Soft toggle |
| `sort_order` | `integer` | `NOT NULL DEFAULT 0` | Display ordering |
| `created_at` | `timestamptz` | `NOT NULL DEFAULT now()` | |
| `updated_at` | `timestamptz` | `NOT NULL DEFAULT now()` | |

- **Indexes:** Unique on `slug`; composite index `(is_active, sort_order)`; partial index on `is_featured WHERE is_featured = true`.

#### `public.greeting_templates`
Stores visual themes (curtain gradients, tie colors, patterns, audio, default EN/HI messages) previously hardcoded in `Wishing.js`.
| Column | Type | Constraints | Notes |
|---|---|---|---|
| `id` | `uuid` | `PK DEFAULT gen_random_uuid()` | |
| `category_id` | `uuid` | `NOT NULL REFERENCES public.greeting_categories(id) ON DELETE RESTRICT` | |
| `slug` | `text` | `UNIQUE NOT NULL` | e.g., `diwali-royal-gold` |
| `title_en` | `text` | `NOT NULL` | |
| `title_hi` | `text` | `NOT NULL` | |
| `default_message_en` | `text` | `NOT NULL` | Supports `{{sender}}` / `{{recipient}}` tokens |
| `default_message_hi` | `text` | `NOT NULL` | Devanagari message template |
| `preview_image_url` | `text` | Nullable | Card thumbnail in gallery/editor |
| `background_image_url` | `text` | Nullable | Optional background artwork |
| `audio_url` | `text` | Nullable | Self-hosted MP3 in Supabase Storage |
| `theme_config` | `jsonb` | `NOT NULL DEFAULT '{}'::jsonb` | `{ curtainColors: string[], tieColor, textGradient, confettiPalette }` |
| `is_premium` | `boolean` | `NOT NULL DEFAULT false` | Future monetization flag |
| `is_active` | `boolean` | `NOT NULL DEFAULT true` | |
| `created_at` | `timestamptz` | `NOT NULL DEFAULT now()` | |
| `updated_at` | `timestamptz` | `NOT NULL DEFAULT now()` | |

- **Indexes:** Unique on `slug`; `(category_id, is_active)`; GIN index on `theme_config` only if queried dynamically (optional).

#### `public.personalized_wishes`
Persists generated greetings so shared links (`/w/[slug]`) actually render the sender's personalized animation and message.
| Column | Type | Constraints | Notes |
|---|---|---|---|
| `id` | `uuid` | `PK DEFAULT gen_random_uuid()` | |
| `share_slug` | `text` | `UNIQUE NOT NULL` | Short URL-safe nanoid (e.g., 10 chars) |
| `user_id` | `uuid` | `REFERENCES public.user_profiles(id) ON DELETE SET NULL` | Nullable to support guest wish creation |
| `category_id` | `uuid` | `NOT NULL REFERENCES public.greeting_categories(id) ON DELETE RESTRICT` | |
| `template_id` | `uuid` | `NOT NULL REFERENCES public.greeting_templates(id) ON DELETE RESTRICT` | |
| `sender_name` | `text` | `NOT NULL`, `CHECK (char_length(sender_name) BETWEEN 1 AND 80)` | |
| `recipient_name` | `text` | Nullable, `CHECK (char_length(recipient_name) <= 80)` | New optional personalization field |
| `custom_message` | `text` | Nullable, `CHECK (char_length(custom_message) <= 500)` | Overrides default template message if set |
| `language` | `text` | `NOT NULL`, `CHECK (language IN ('en', 'hi'))` | |
| `is_public` | `boolean` | `NOT NULL DEFAULT true` | Public link readable via `share_slug` |
| `view_count` | `integer` | `NOT NULL DEFAULT 0`, `CHECK (view_count >= 0)` | Incremented via server RPC |
| `share_count` | `integer` | `NOT NULL DEFAULT 0`, `CHECK (share_count >= 0)` | Incremented via server RPC |
| `expires_at` | `timestamptz` | Nullable | Optional cleanup for anonymous wishes |
| `created_at` | `timestamptz` | `NOT NULL DEFAULT now()` | |
| `updated_at` | `timestamptz` | `NOT NULL DEFAULT now()` | |

- **Indexes:** Unique on `share_slug`; `(user_id, created_at DESC)`; `(category_id, created_at DESC)`; partial index on `expires_at WHERE expires_at IS NOT NULL`.

#### `public.saved_greetings`
Allows authenticated users to bookmark templates or created wishes.
| Column | Type | Constraints | Notes |
|---|---|---|---|
| `id` | `uuid` | `PK DEFAULT gen_random_uuid()` | |
| `user_id` | `uuid` | `NOT NULL REFERENCES public.user_profiles(id) ON DELETE CASCADE` | |
| `template_id` | `uuid` | `REFERENCES public.greeting_templates(id) ON DELETE CASCADE` | |
| `wish_id` | `uuid` | `REFERENCES public.personalized_wishes(id) ON DELETE CASCADE` | |
| `notes` | `text` | Nullable, `CHECK (char_length(notes) <= 200)` | Optional personal label |
| `created_at` | `timestamptz` | `NOT NULL DEFAULT now()` | |

- **Table Constraint:** `CHECK ((template_id IS NOT NULL) <> (wish_id IS NOT NULL))` (XOR: exactly one reference per row).
- **Indexes:** Unique partial `(user_id, template_id) WHERE template_id IS NOT NULL`; unique partial `(user_id, wish_id) WHERE wish_id IS NOT NULL`; index `(user_id, created_at DESC)`.

#### `public.contact_messages`
Replaces pure client-side EmailJS dispatch with audited persistence + server-side email delivery.
| Column | Type | Constraints | Notes |
|---|---|---|---|
| `id` | `uuid` | `PK DEFAULT gen_random_uuid()` | |
| `user_id` | `uuid` | `REFERENCES public.user_profiles(id) ON DELETE SET NULL` | Nullable for guest visitors |
| `sender_name` | `text` | `NOT NULL`, `CHECK (char_length(sender_name) BETWEEN 1 AND 100)` | Fixes legacy `form_name` typo |
| `sender_email` | `text` | `NOT NULL`, `CHECK (char_length(sender_email) <= 254)` | Validated further by Zod |
| `sender_phone` | `text` | Nullable, `CHECK (char_length(sender_phone) <= 20)` | Optional |
| `subject` | `text` | Nullable, `CHECK (char_length(subject) <= 150)` | Optional categorization |
| `message` | `text` | `NOT NULL`, `CHECK (char_length(message) BETWEEN 1 AND 2000)` | |
| `source_platform` | `text` | `NOT NULL DEFAULT 'web'`, `CHECK (source_platform IN ('web', 'android', 'ios'))` | Analytics / triage |
| `status` | `text` | `NOT NULL DEFAULT 'new'`, `CHECK (status IN ('new', 'in_progress', 'resolved', 'spam'))` | Admin workflow |
| `admin_notes` | `text` | Nullable | Visible only to admins |
| `created_at` | `timestamptz` | `NOT NULL DEFAULT now()` | |
| `updated_at` | `timestamptz` | `NOT NULL DEFAULT now()` | |

- **Indexes:** `(status, created_at DESC)`; `sender_email`.

#### `public.events`
Powers the currently stubbed `Events` page with real upcoming & past festivals.
| Column | Type | Constraints | Notes |
|---|---|---|---|
| `id` | `uuid` | `PK DEFAULT gen_random_uuid()` | |
| `category_id` | `uuid` | `REFERENCES public.greeting_categories(id) ON DELETE SET NULL` | Links event to greeting templates |
| `slug` | `text` | `UNIQUE NOT NULL` | e.g., `diwali-2027` |
| `title_en` | `text` | `NOT NULL` | |
| `title_hi` | `text` | `NOT NULL` | |
| `description_en` | `text` | `NOT NULL DEFAULT ''` | |
| `description_hi` | `text` | `NOT NULL DEFAULT ''` | |
| `event_date` | `date` | `NOT NULL` | Primary festival date |
| `end_date` | `date` | Nullable | For multi-day festivals (Navratri, Diwali) |
| `image_url` | `text` | Nullable | Supabase Storage path |
| `is_featured` | `boolean` | `NOT NULL DEFAULT false` | Highlighted banner |
| `is_published` | `boolean` | `NOT NULL DEFAULT false` | Draft vs public |
| `created_at` | `timestamptz` | `NOT NULL DEFAULT now()` | |
| `updated_at` | `timestamptz` | `NOT NULL DEFAULT now()` | |

- **Indexes:** Unique on `slug`; `(is_published, event_date ASC)`; `category_id`.

### 4.4 Row Level Security (RLS) Policy Matrix

**RLS must be `ENABLED` on every single table in `public`.**

| Table | `SELECT` | `INSERT` | `UPDATE` | `DELETE` |
|---|---|---|---|---|
| `user_profiles` | Owner (`auth.uid() = id`) or `is_admin()` | Trigger only (no client insert) | Owner (`auth.uid() = id`) **with check** preventing `role` change; or `is_admin()` | `is_admin()` (account deletion via server/auth API) |
| `greeting_categories` | Public (`is_active = true`) or `is_admin()` | `is_admin()` | `is_admin()` | `is_admin()` |
| `greeting_templates` | Public (`is_active = true`) or `is_admin()` | `is_admin()` | `is_admin()` | `is_admin()` |
| `personalized_wishes` | Public if `is_public = true` (served by `share_slug`), Owner (`auth.uid() = user_id`), or `is_admin()` | Authenticated (`auth.uid() = user_id`) OR via rate-limited server API for guests (service role) | Owner (`auth.uid() = user_id`) or `is_admin()` | Owner (`auth.uid() = user_id`) or `is_admin()` |
| `saved_greetings` | Owner (`auth.uid() = user_id`) | Owner (`auth.uid() = user_id`) | Owner (`auth.uid() = user_id`) | Owner (`auth.uid() = user_id`) |
| `contact_messages` | `is_admin()` only *(never public or arbitrary users!)* | Via server API (`/api/contact`) with rate limit + CAPTCHA (or limited anon insert) | `is_admin()` | `is_admin()` |
| `events` | Public (`is_published = true`) or `is_admin()` | `is_admin()` | `is_admin()` | `is_admin()` |

> **Security note on counters:** `view_count` and `share_count` must **not** be directly updatable by anonymous clients via `UPDATE`. Expose narrow `SECURITY DEFINER` RPCs (e.g., `increment_wish_view(p_slug text)`) or call them from server Route Handlers with basic deduplication.
> **Privilege escalation prevention:** Add a `BEFORE UPDATE` trigger (or column-level `REVOKE UPDATE (role)`) ensuring non-admins cannot set `role = 'admin'` on `user_profiles`.

---

## Phase 5: Authentication Planning (Unified Web + Android + iOS)

All three platforms authenticate against the **exact same Supabase Auth project** and `public.user_profiles` table.

### 5.1 Core Auth Flows

| Flow | Mechanism | Web Implementation | Mobile Implementation |
|---|---|---|---|
| **Registration** | `supabase.auth.signUp({ email, password, options: { data: { full_name }, emailRedirectTo } })` | `/register` form (RHF + Zod); redirects to `/verify` notice | `(auth)/register` screen; `emailRedirectTo` uses deep link `shubhgreetings://auth/callback` |
| **Email Verification** | Mandatory confirmation enabled in Supabase Auth settings | Click link → `/api/auth/callback` exchanges PKCE code for HttpOnly cookies | Deep link opens app → `exchangeCodeForSession(code)` |
| **Login** | `supabase.auth.signInWithPassword({ email, password })` | `/login` form; sets HttpOnly cookies via `@supabase/ssr` | `(auth)/login`; stores session securely in `expo-secure-store` |
| **Logout** | `supabase.auth.signOut()` | Clears session cookies + resets Zustand store + redirects `/` | Clears `expo-secure-store` + resets Zustand store + navigates `(tabs)` |
| **Password Reset** | `resetPasswordForEmail(email, { redirectTo })` → `updateUser({ password })` | `/forgot-password` → email link → `/reset-password` | Deep link opens `(auth)/reset-password` screen |
| **Profile Management** | `user_profiles` read/update + avatar upload to `avatars/{user_id}/` | `/profile` (name, language EN/HI, avatar) | `(tabs)/profile` (same shared Zod schema & API package) |
| **Account Deletion** | Server route / Edge Function verifying user JWT and calling Admin `deleteUser` | Button with confirmation dialog on `/profile` | **Mandatory for iOS App Store compliance** (`Guideline 5.1.1(v)`) |
| **Guest Experience** | Browse categories, events, and create wishes without forced login | Immediate access; prompted to sign in to *save* favorites | Same frictionless browsing & creation |

### 5.2 Shared Auth Session Flow Diagram

```mermaid
sequenceDiagram
    participant W as Web (Next.js 16)
    participant M as Mobile (Expo SDK 58)
    participant SA as Supabase Auth
    participant DB as PostgreSQL (RLS)

    Note over W,M: Both share the same Supabase project & user_profiles
    W->>SA: signInWithPassword(email, password)
    SA-->>W: JWT Access + Refresh Token (HttpOnly Cookie via @supabase/ssr)
    M->>SA: signInWithPassword(email, password)
    SA-->>M: JWT Access + Refresh Token (Encrypted in expo-secure-store)

    W->>DB: SELECT * FROM saved_greetings (with JWT)
    DB-->>W: RLS returns rows where user_id = auth.uid()
    M->>DB: SELECT * FROM saved_greetings (with JWT)
    DB-->>M: Identical RLS-filtered rows across platforms
```

### 5.3 Protected Routes & Session Management
- **Web (`apps/web`):**
  - Use `@supabase/ssr` with `middleware.ts` (or `proxy.ts` per Next.js 16 convention) to refresh expired tokens and protect `/profile`, `/saved`, `/my-wishes`, and `/admin`.
  - **Never trust `getSession()` alone on the server** — always call `supabase.auth.getUser()` for authoritative JWT verification in Server Components and Route Handlers.
  - Admin routes additionally verify `user_profiles.role === 'admin'`.
- **Mobile (`apps/mobile`):**
  - Custom storage adapter wrapping `expo-secure-store` (encrypted Keychain on iOS / Keystore on Android — **never** plain `AsyncStorage` for tokens).
  - Listen to `AppState` changes to `supabase.auth.startAutoRefresh()` when foregrounded and `stopAutoRefresh()` when backgrounded.
  - Root `_layout.tsx` guards `(dashboard)`/`saved` screens via `<Redirect href="/(auth)/login" />`.
- **Password Policy & Hardening:** Minimum 8 characters (Zod + Supabase config), breached-password check enabled (Supabase Pro/security setting), rate limits on auth endpoints, generic error messages preventing email enumeration.

---

## Phase 6: UI/UX Modernization Plan

### 6.1 Brand Design System (`packages/shared/src/theme/tokens.ts`)
- **Color Palette (evolving existing brand identity):**
  - Primary Teal: `#0A524C` (deep heritage teal), `#0C6E6D` (interactive accent), `#E6F4F3` (soft surface tint)
  - Festive Gold: `#D4A017` / `#F5C542` (highlights, CTAs, dark accents)
  - Neutrals: `#FAF9F6` (warm ivory canvas), `#FFFFFF` (cards), `#1A202C` (primary text), `#4A5568` (secondary text)
  - Semantic: Success `#15803D`, Warning `#B45309`, Error `#B91C1C`
  - Dark Mode Tokens: `#0B1A19` background, `#112725` surface, `#F2EFE9` text (ready for phase 2 toggle).
- **Typography:**
  - Display / Brand Script: `Great Vibes` (`next/font/google` on Web, `expo-font` on Mobile)
  - Body & UI (Latin): `Poppins`
  - Body & UI (Devanagari / Hindi): `Noto Sans Devanagari` *(critical fix: existing app lacks a dedicated Hindi font)*
- **Motion & Accessibility:**
  - WCAG 2.1 AA contrast ratios, 44px minimum tap targets, keyboard navigation, semantic headings, `aria-label` on icon buttons, and respect `prefers-reduced-motion` / RN `AccessibilityInfo.isReduceMotionEnabled()`.

### 6.2 Screen-by-Screen Modernization Plan

| Screen | Web Route | Mobile Route | Key UI/UX Upgrades |
|---|---|---|---|
| **Premium Homepage** | `/` | `/(tabs)/index` | Full-bleed Indian festival hero carousel (dots, arrows, swipe, pause-on-hover), "Quick Create Wish" CTA strip, Featured upcoming event countdown card, 20 festival category cards with lazy-loaded WebP images and hover/press transitions |
| **Modern Navigation** | Persistent shell | Bottom tabs + stack | Web: collapsible slim/full sidebar (`>=1024px`), drawer (`<1024px`), top utility bar (EN/HI switcher, search, Login/Avatar menu). Mobile: 5 clean tabs (Home, Categories, Create, Events, Profile) |
| **Category Pages** | `/categories`, `/categories/[slug]` | `/(tabs)/categories`, `/category/[slug]` | Search bar, region/season filter chips, festival cultural summary (EN/HI), grid of associated greeting templates + direct "Personalize" button |
| **Greeting Creation Editor** | `/wishing` | `/(tabs)/create` | Step-by-step / split-pane editor (desktop: form left, live preview right; mobile: tabbed Edit/Preview). Choose language, category, template, sender name, optional recipient name, custom or preset message, audio toggle |
| **Greeting Preview / Viewer** | `/w/[slug]` | `/w/[slug]` | Full-screen immersive stage with `overflow-hidden`, 60fps curtains, responsive confetti, audio play/mute/replay control, "Create Your Own Wish" viral CTA |
| **Personalized Wish Forms** | Embedded in `/wishing` | Embedded in `/create` | Inline Zod validation (replacing browser `alert()`), character counters, quick-insert bilingual wish suggestions, save draft in Zustand |
| **Sharing Interface** | Modal / drawer on `/w/[slug]` | Bottom sheet (`ShareSheet`) | Working WhatsApp, Facebook (clean URL + OG preview), X/Twitter, Telegram, **Copy Link with toast**, **Download Greeting Card Image (PNG)** for Instagram Stories/Posts, and Native OS Share Sheet (`navigator.share` / RN `Share`) |
| **Contact Page** | `/contact` | `/contact` | Clean 2-column layout (Web): support details + validated form (Name, Email, Phone, Subject, Message), spinner/disabled submit state, toast feedback, privacy note |
| **About Page** | `/about` | `/about` | Brand story, mission, platform features (Web + Mobile), authentic Indian festival photography, CTA to start creating |
| **Events Page** | `/events` | `/(tabs)/events` | Upcoming festival timeline/cards sorted by date, month filter, EN/HI toggle, countdown badge, one-tap "Send Wish for This Festival" |
| **Privacy & Security Page** | `/privacy` | `/privacy` | Accurate, plain-language policy detailing Supabase storage, cookie usage, email handling, user data export/deletion instructions, working contact link |
| **Auth & Profile Screens** | `/login`, `/register`, `/forgot-password`, `/reset-password`, `/profile`, `/saved` | `/(auth)/*`, `/(tabs)/profile`, `/saved` | Clean centered cards, show/hide password toggle, inline errors, saved templates/wishes grid, edit name/avatar/language, logout, delete account |

### 6.3 Responsive Breakpoints
- **Mobile (`< 640px` / native phones):** Single-column cards, stacked editor/preview tabs, bottom tab navigation on native, compact mobile header + drawer on web.
- **Tablet (`640px – 1023px`):** 2–3 column category grid, collapsible sidebar/drawer, side-by-side modal dialogs.
- **Desktop (`>= 1024px` – `1440px+`):** Persistent sidebar + 4–5 column festival grid (`max-w-7xl` centered reading widths for text pages), split-pane live greeting editor.

---

## Phase 7: API Architecture

**Principle:** Use **typed Supabase PostgREST queries protected by RLS** (via `packages/api`) for standard CRUD reads/writes. Use **Next.js Route Handlers / Supabase Edge Functions** whenever secrets, server-side rate limiting, dynamic image generation, guest writes, or privileged admin actions are required.

### 7.1 Endpoint Specification Matrix

| Domain | Operation | Method / Mechanism | Path / RPC | Request Payload | Success Response | Auth Requirement |
|---|---|---|---|---|---|---|
| **Auth** | Register / Login / Logout / Reset | Supabase Auth SDK | `auth.signUp`, `signInWithPassword`, `signOut`, `resetPasswordForEmail` | `{ email, password, fullName? }` | `{ user, session }` (or confirmation notice) | Public / Authenticated (logout) |
| **Auth** | PKCE Callback (Web) | `GET` Route Handler | `/api/auth/callback?code=...` | Query param `code` | `302` Redirect with HttpOnly cookies | Public (PKCE code) |
| **Auth** | Delete Own Account | `DELETE` Route Handler | `/api/account` | `{ confirmation: "DELETE" }` | `200 { deleted: true }` | **Authenticated** (JWT verified via `getUser()`) |
| **Profiles** | Get / Update Own Profile | Supabase SDK (`packages/api`) | `user_profiles` `SELECT` / `UPDATE` | `{ full_name?, preferred_language?, avatar_url? }` | `200 { profile }` | **Authenticated** (Owner RLS) |
| **Profiles** | Upload Avatar | Supabase Storage | Bucket `avatars/{uid}/avatar.webp` | Multipart image (`<= 2MB`, image MIME) | `{ path, publicUrl }` | **Authenticated** (Storage RLS: owner folder only) |
| **Categories** | List Active Categories | Supabase SDK / RSC | `greeting_categories` `SELECT` | Filters: `featured?`, `q?` | `200 { categories[] }` | Public (active only) |
| **Categories** | Get Category by Slug | Supabase SDK / RSC | `greeting_categories` `SELECT` | `slug` | `200 { category }` / `404` | Public |
| **Categories** | Admin CRUD | Supabase SDK / API | `greeting_categories` `POST/PATCH/DELETE` | Category Zod schema | `201/200/204` | **Admin only** |
| **Templates** | List Templates by Category | Supabase SDK / RSC | `greeting_templates` `SELECT` | `categoryId?`, `active=true` | `200 { templates[] }` | Public (active only) |
| **Templates** | Admin CRUD + Asset Upload | Supabase SDK / API | `greeting_templates` + Storage `templates` | Template Zod schema | `201/200/204` | **Admin only** |
| **Wishes** | Create Personalized Wish | `POST` Route Handler | `/api/wishes` | `{ categoryId, templateId, senderName, recipientName?, customMessage?, language }` | `201 { id, shareSlug, shareUrl }` | Public (rate-limited for guests) or Authenticated (sets `user_id`) |
| **Wishes** | Get Wish by Share Slug | Supabase SDK / RSC | `personalized_wishes` `SELECT` | `share_slug` | `200 { wish + template + category }` / `404` | Public (`is_public = true`) or Owner |
| **Wishes** | List My Created Wishes | Supabase SDK | `personalized_wishes` `SELECT` | Pagination `limit`, `offset` | `200 { wishes[], total }` | **Authenticated** (Owner RLS) |
| **Wishes** | Delete Own Wish | Supabase SDK | `personalized_wishes` `DELETE` | `id` | `204` | **Authenticated** (Owner) or **Admin** |
| **Sharing** | Record View / Share | `POST` RPC | `rpc('increment_wish_view' / 'increment_wish_share')` | `{ p_slug: string }` | `204` | Public (server-validated, throttled) |
| **Sharing** | Dynamic OG Card Image | `GET` Next.js Metadata | `/w/[slug]/opengraph-image` | `slug` | `200 image/png` (`1200×630`) | Public (`is_public = true`) |
| **Saved** | List / Save / Unsave | Supabase SDK | `saved_greetings` `SELECT/INSERT/DELETE` | `{ templateId? \| wishId?, notes? }` | `200/201/204` | **Authenticated** (Owner RLS) |
| **Contact** | Submit Contact Inquiry | `POST` Route Handler | `/api/contact` | `{ senderName, senderEmail, senderPhone?, subject?, message, sourcePlatform, captchaToken? }` | `201 { id, message: "Received" }` | Public (rate-limited + Turnstile/honeypot); triggers Resend email server-side |
| **Contact** | Admin Triage Messages | Supabase SDK | `contact_messages` `SELECT/PATCH/DELETE` | `{ status?, admin_notes? }` | `200 { messages[] }` | **Admin only** |
| **Events** | List Published Events | Supabase SDK / RSC | `events` `SELECT` | `upcoming=true`, `month?`, `categoryId?` | `200 { events[] }` | Public (`is_published = true`) |
| **Events** | Admin CRUD | Supabase SDK | `events` `POST/PATCH/DELETE` | Event Zod schema | `201/200/204` | **Admin only** |

### 7.2 Standard Error Response Format (Route Handlers)
```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Please enter your name.",
    "fields": { "senderName": ["Required"] }
  }
}
```
Standard HTTP status codes: `400` validation, `401` unauthenticated, `403` forbidden (non-admin), `404` not found, `429` rate-limited, `500` unexpected server error (no stack traces leaked).

---

## Phase 8: 10-Phase Migration Roadmap

| Phase | Tasks | Dependencies | Expected Deliverables | Acceptance Criteria |
|---|---|---|---|---|
| **1. Project Foundation & Architecture** | Initialize Turborepo + pnpm monorepo (`shubh-greetings`); scaffold `apps/web` (Next.js 16 + Tailwind v4), `apps/mobile` (Expo SDK 58 + Expo Router), and `packages/*`; configure strict TS, ESLint, Prettier, `.gitignore` (add `.env`, remove stray `y`/`y.pub`), GitHub Actions CI | Node >= 22.13, pnpm 12, Git | Working empty monorepo building cleanly; shared `tokens.ts`, `types`, `validation`, `api` skeletons | `pnpm install`, `pnpm typecheck`, `pnpm lint`, `pnpm build` pass with 0 errors and 0 warnings in CI |
| **2. Database & Authentication** | Initialize Supabase CLI + Dev/Prod projects; author versioned SQL migrations (7 tables, indexes, triggers, RLS policies, `is_admin()`, counter RPCs); write `seed.sql` (20+ festivals reconciled, templates, sample events); generate `database.types.ts`; implement web `@supabase/ssr` & mobile `expo-secure-store` auth flows | Phase 1 | Applied schema, RLS test suite, working Register/Login/Logout/Reset/Verify on both Web & Mobile | All RLS negative tests pass (users cannot read others' saved items/contact messages or escalate `role`); same login works on Web + Mobile |
| **3. Web Application Development** | Build `AppShell` (Sidebar, Mobile Drawer, Footer with `<Link>`), design tokens, `next/font` (`Great Vibes`, `Poppins`, `Noto Sans Devanagari`), Homepage (owned festival hero carousel + clickable category grid), `/categories/[slug]`, `/events`, `/about`, `/privacy` (accurate policy), `/login`, `/register`, `/profile`, `/saved`, `error.tsx`, `not-found.tsx` | Phases 1–2 | Feature-complete responsive Next.js web app (desktop, tablet, mobile) | Zero Bootstrap/Play CDN; Lighthouse Perf/A11y/SEO >= 90 on core pages; Hindi text renders cleanly; no 404 on refresh |
| **4. Mobile Application Development** | Build Expo Router tab layout, Home carousel & grid, Categories, Events, About, Contact, Privacy, Auth screens + deep linking (`shubhgreetings://`), Profile, Saved Greetings, push-notification readiness config, splash & icons | Phases 1–3 (shared packages proven) | Runnable Android & iOS Expo dev builds sharing `packages/*` with Web | Smooth navigation on Android emulator & iOS simulator; auth tokens stored in `expo-secure-store`; offline error states handled |
| **5. Greeting Functionality** | Build unified RHF + Zod wish editor & live preview on Web & Mobile; implement template selector, EN/HI toggle, sender/recipient/custom message, curtain & confetti animations (`overflow-hidden`, resize-safe, reduced-motion), self-hosted audio with mute/replay, Save to Favorites, persist via `/api/wishes` | Phases 2–4 | End-to-end greeting creator & player on Web & Mobile | Creating a wish generates a unique `share_slug` in DB; no console errors/overflow; audio works gracefully if autoplay blocked; Hindi & English messages validated |
| **6. Sharing Functionality** | Implement public `/w/[slug]` web viewer & mobile deep-link viewer; build dynamic `1200×630` OG image generator (`/w/[slug]/opengraph-image`); fix WhatsApp/Facebook links; add Copy Link, Web Share API / RN `Share`, and PNG card download (`html-to-image` / `react-native-view-shot`) for Instagram | Phase 5 | Rich link previews & multi-channel sharing across Web, Android, iOS | Pasting `/w/[slug]` into WhatsApp/Facebook shows custom title/description/image; recipient sees exact personalized greeting & animation |
| **7. Contact & Email Functionality** | Build `/api/contact` Route Handler / Edge Function validating with Zod, enforcing IP rate limit & Turnstile/honeypot, saving to `contact_messages`, and sending formatted email + optional auto-reply via **Resend**; update Web & Mobile Contact forms (loading state, inline errors, toast) | Phases 2–4, Resend domain DNS | Secure server-side contact pipeline replacing EmailJS | Zero EmailJS keys in client bundle; message stored in DB & email delivered; spam/rate-limit returns `429`; `senderName` renders accurately |
| **8. Admin Dashboard** | Build `/admin` in `apps/web` protected by `role = 'admin'` + RLS; CRUD UI for `greeting_categories`, `greeting_templates` (with Supabase Storage uploads), `events`, `contact_messages` triage, and basic wish/share count analytics | Phases 2–7 | Operational admin portal with zero direct DB edits required | Non-admin gets `403` and cannot mutate data even via direct API calls; admin can publish a new event/template visible immediately on Web & Mobile |
| **9. Testing & Bug Fixing** | Unit/schema tests (Vitest for `packages/*`), component tests (RTL + Vitest / `jest-expo`), Supabase RLS integration tests (`pgTAP` or SQL harness), E2E Web flows (Playwright: browse → create wish → share → contact → auth → save), mobile device QA (Android & iOS), accessibility & security audit | Phases 3–8 | Passing automated test suites + QA sign-off | 0 critical/high bugs; Vitest + Playwright green in CI; verified on real Android & iOS devices (not just simulators) |
| **10. Deployment** | Deploy `apps/web` (Vercel), configure Supabase Prod + backups + domain, upload optimized assets to Supabase Storage, configure Resend DNS (`SPF`/`DKIM`), build Android preview APK & Play Store AAB via EAS, build iOS TestFlight/App Store IPA via EAS, set monitoring (Sentry) & privacy analytics | Phase 9 | Live Web app, Android APK/Play Store release, iOS App Store release | HTTPS everywhere, valid OG previews, live auth/email/storage verified, crash reporting active, store listings approved |

### Testing Strategy Summary
- **Shared Logic & Validation:** Vitest unit tests in `packages/validation`, `packages/shared`, `packages/api`.
- **Web Components & Pages:** Vitest + React Testing Library (no CRA/Jest ESM incompatibility).
- **Web E2E:** Playwright against preview deploy + seeded test Supabase instance.
- **Database & RLS:** Automated Supabase test script verifying anon, user-A, user-B, and admin access boundaries for every table.
- **Mobile:** `jest-expo` + React Native Testing Library for components; Maestro (or manual device matrix) for E2E flows on Android & iOS.
- **Performance & Accessibility:** Lighthouse CI on Web; React Native Performance Monitor on mid-range Android devices.

---

## Phase 9: Deployment Planning

### 9.1 Web Application (`apps/web`)
- **Recommended Host:** **Vercel** (first-party Next.js 16 App Router, Turbopack, Edge/Node Route Handlers, `next/og`, preview deployments per PR). Alternatives: Netlify, Cloudflare Workers/Pages (with OpenNext), or self-hosted Docker (`output: 'standalone'`).
- **Setup:** Root directory `apps/web`, build command `pnpm --filter web build`, custom domain with automatic TLS, security headers configured in `next.config.ts`.

### 9.2 Mobile — Android APK & Google Play Store (`apps/mobile`)
- **Tool:** **EAS Build** (`expo-cli` / `eas-cli`).
- **Internal Testing APK:** Configure `preview` profile in `eas.json` with `"android": { "buildType": "apk" }` for direct sideload testing.
- **Google Play Store Production:**
  - `production` profile with `"buildType": "app-bundle"` (`.aab`).
  - Enable **Play App Signing**; store keystore securely in EAS Credentials (never commit `.jks` or passwords).
  - Configure Android App Links (`assetlinks.json` hosted at `https://<DOMAIN>/.well-known/assetlinks.json`).
  - Prepare store listing: 512×512 icon, feature graphic, screenshots, Data Safety form, privacy policy URL (`/privacy`), and account deletion disclosure.

### 9.3 Mobile — iOS App Store (`apps/mobile`)
- **Requirements:** Apple Developer Program membership, **EAS Build** (`production` iOS profile generating `.ipa`), App Store Connect record.
- **Steps:**
  - Test internally and externally via **TestFlight** first.
  - Configure Universal Links (`apple-app-site-association` at `https://<DOMAIN>/.well-known/apple-app-site-association`).
  - Complete **App Privacy Nutrition Labels** (email, name, messages, optional crash logs).
  - Ensure **in-app Account Deletion** works end-to-end (Apple Guideline 5.1.1(v) mandatory check) and demo reviewer credentials are provided in App Store Connect if needed.
  - Use **EAS Submit** to automate uploads to Play Store & App Store Connect.

### 9.4 Database (Supabase Cloud)
- Maintain separate environments: **Local (`supabase start`)**, **Staging**, and **Production**.
- Apply schema exclusively through versioned `supabase db push` migrations in CI/CD (never ad-hoc prod dashboard edits).
- Enable daily automated backups (and **Point-in-Time Recovery (PITR)** on Pro plan for production).
- Monitor query performance, slow queries, and Postgres connection pooling (Supavisor).

### 9.5 Image & Audio Storage (Supabase Storage)
- **Buckets:**
  - `brand-assets` (public read, admin write) — logo, hero banners, About images.
  - `templates` (public read, admin write) — template thumbnails, backgrounds, self-hosted celebration audio MP3s.
  - `avatars` (authenticated write to `auth.uid()/*`, restricted read/public CDN) — user profile avatars (`<= 2MB`, WebP/JPEG/PNG).
- **Optimization:** Upload compressed WebP/AVIF assets, enable Supabase Image Transformations (or Next.js `<Image>` optimization) for responsive thumbnails, set long `Cache-Control` headers (`immutable` with versioned filenames), and verify licensing for every image/audio file (eliminating current external hotlinks).

### 9.6 Environment Variables Matrix (Placeholders Only)

| Variable | Scope | Platform | Purpose |
|---|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Public | Web | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Public (RLS-enforced) | Web | Supabase publishable/anon key |
| `SUPABASE_SERVICE_ROLE_KEY` | **Server Secret ONLY** | Web API / Edge Functions | Privileged admin operations (guest wish insert, account deletion) |
| `RESEND_API_KEY` | **Server Secret ONLY** | Web API / Edge Functions | Server-side email dispatch |
| `CONTACT_NOTIFICATION_EMAIL` | Server Config | Web API / Edge Functions | Recipient inbox for contact submissions |
| `TURNSTILE_SECRET_KEY` | **Server Secret ONLY** | Web API | Bot protection verification |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | Public | Web | Turnstile widget key |
| `NEXT_PUBLIC_SITE_URL` | Public | Web | Canonical URL for OG tags & share links |
| `EXPO_PUBLIC_SUPABASE_URL` | Public | Mobile (EAS Secrets/Env) | Supabase project URL |
| `EXPO_PUBLIC_SUPABASE_ANON_KEY` | Public (RLS-enforced) | Mobile (EAS Secrets/Env) | Supabase publishable/anon key |
| `EXPO_PUBLIC_WEB_URL` | Public | Mobile (EAS Secrets/Env) | Canonical share/API base URL |
| `SENTRY_DSN` / `SENTRY_AUTH_TOKEN` | Public / Build Secret | Web & Mobile | Error monitoring & source maps |

> **Never prefix secrets (`SERVICE_ROLE_KEY`, `RESEND_API_KEY`, `TURNSTILE_SECRET_KEY`) with `NEXT_PUBLIC_` or `EXPO_PUBLIC_`.**

### 9.7 Production Security Checklist
- [ ] RLS enabled and verified on **100%** of tables in `public` and Storage buckets.
- [ ] Non-admin `role` escalation blocked at database trigger/grant level.
- [ ] `SUPABASE_SERVICE_ROLE_KEY` and `RESEND_API_KEY` stored only in server secrets; absent from client bundles.
- [ ] `.env` and `.env.*` ignored in Git; pre-commit secret scanning enabled (e.g., GitHub Secret Scanning / gitleaks).
- [ ] HTTP security headers set on Web (`Content-Security-Policy`, `Strict-Transport-Security`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`).
- [ ] No third-party Play CDN or unverified external `<script>` tags without SRI.
- [ ] Rate limiting + Turnstile/honeypot active on `/api/contact` and guest `/api/wishes`.
- [ ] Automated email verification, SPF/DKIM/DMARC DNS records for Resend, and generic auth error messages.
- [ ] Accurate `/privacy` policy reviewed against real data flows (including account deletion & data retention).
- [ ] Regular automated dependency vulnerability scanning (Dependabot / `pnpm audit`).
- [ ] Error tracking (Sentry) and uptime monitoring configured before launch.

---

## Appendix: Open Decisions Requiring Owner Approval Before Phase 1
1. **Unused legacy files:** Approve deprecation/removal of `Navbar.js`, `ProtectedRoute.js`, `styles.js`, `App.css`, and `logo.svg` in the new monorepo.
2. **Transliteration (`@sanskrit-coders/sanscript`):** Confirm whether Roman-to-Devanagari typing transliteration should be built in a future release or dropped.
3. **Guest wish retention:** Decide whether guest-created `personalized_wishes` persist indefinitely or expire (e.g., 90 days after creation).
4. **Repository strategy:** Confirm whether to build the new monorepo in a **new Git branch** inside `shubhgreeting-` or in a **new repository** while archiving the CRA prototype.
5. **Email provider & domain:** Confirm custom domain name (required for Resend DNS, Universal Links, Android App Links, and OG share URLs).
6. **Media licensing:** Replace all 29 hotlinked iStockPhoto/Pexels URLs, 2 blog images, and 1 Pixabay MP3 with verified licensed/original assets before Phase 3.
