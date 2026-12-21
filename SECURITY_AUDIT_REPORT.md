# Security Audit Report — Shubh Greetings

**Audit Date:** 2026-12-21  
**Scope:** Full frontend source (`src/`), `public/index.html`, `package.json`, `.gitignore`, `.env.example`, and built bundle (`build/`).  
**Overall Security Posture:** No Critical or High code vulnerabilities were found in the static audit or automated browser probes. Four Medium findings were **fixed and retested**; one Medium item (`npm audit`) is **BLOCKED** offline and **must** be executed on a networked machine before production launch.

> **Important:** Zero findings from static scans does **not** prove total security. Complete dependency auditing, hosting HTTP security headers, and EmailJS abuse protections before public release.

---

## 1. Findings Summary

| Severity | Total | Fixed & Retested | Blocked | Open / Informational |
| --- | ---: | ---: | ---: | ---: |
| **Critical** | 0 | 0 | 0 | 0 |
| **High** | 0 | 0 | 0 | 0 |
| **Medium** | 5 | 4 | 1 | 0 |
| **Low** | 4 | 0 | 0 | 4 |
| **Total** | **9** | **4** | **1** | **4** |

---

## 2. Detailed Security Findings

### `SEC-01` — Uploaded Image Extension & Pixel-Flood Validation Gap
- **Severity:** Medium
- **Status:** **FIXED & RETESTED**
- **Location:** `src/utils/celebrationImage.js:17-69`
- **Evidence (before fix):** `validateUploadedImageFile()` checked MIME type and file size (8 MB), but did not verify file extension against an allowlist or guard against extreme pixel dimensions (decompression/memory flood) after decode.
- **Impact:** A crafted file with a spoofed `image/jpeg` MIME type and `.svg`/`.html` extension could bypass extension expectations, and a small compressed image with huge dimensions could exhaust browser canvas memory.
- **Fix Applied:** Added `ALLOWED_EXTENSIONS = /\.(jpe?g|png|webp)$/i` in `validateUploadedImageFile()` and `MAX_IMAGE_DIMENSION = 10000` check inside `compressImageFile()`. Object URLs are safely revoked in a `finally` block (`URL.revokeObjectURL(objectUrl)`).
- **Retest Evidence:** `src/pages/Celebrations.test.js` (spoofed `.svg`/`.html` tests passed) and Playwright `qa_results.json` (`svgRejected: true`, toast shown).
- **Residual Risk:** Client-side validation cannot inspect raw magic bytes; if a backend upload endpoint is ever added in the future, re-validate server-side.

### `SEC-02` — Unbounded Decompression Output in Compact Share Links
- **Severity:** Medium
- **Status:** **FIXED & RETESTED**
- **Location:** `src/utils/wishLinkCodec.js:108-134`
- **Evidence (before fix):** `inflateRawBytes()` piped `DecompressionStream('deflate-raw')` directly to `new Response(stream).arrayBuffer()` without a maximum byte cap.
- **Impact:** A specially crafted tiny `?g=d.<payload>` URL could expand into tens or hundreds of megabytes in browser memory (client-side DoS / tab crash).
- **Fix Applied:** Replaced unbounded buffering with a `stream.getReader()` loop enforcing `MAX_DECOMPRESSED_BYTES = 16384` (16 KB); exceeding the limit cancels the stream and throws safely.
- **Retest Evidence:** `src/utils/wishLinkCodec.test.js` retest passed; invalid links fall back gracefully to the Wishing form.
- **Residual Risk:** Low.

### `SEC-03` — Outdated Privacy Policy Omitted Local Data & Consent Disclosures
- **Severity:** Medium
- **Status:** **FIXED & RETESTED**
- **Location:** `src/pages/PrivacySecurity.js`
- **Evidence (before fix):** Privacy Policy did not disclose `IndexedDB` photo storage, Custom Wishes Creator draft retention/deletion controls, consent-gated optional GA4 (`sg-analytics-consent`), or Telegram sharing.
- **Impact:** Inaccurate privacy disclosures create compliance and user-trust risk.
- **Fix Applied:** Updated `/privacy` to accurately describe `localStorage`, `IndexedDB` (with deletion instructions via *My Saved Wishes*), consent-gated zero-PII GA4, local festival assets/audio, Google Fonts, EmailJS, and social sharing platforms.
- **Retest Evidence:** Verified in Playwright `qa_results.json` (`/privacy` loaded cleanly with updated content).
- **Residual Risk:** Ensure any future third-party service additions are reflected in `PrivacySecurity.js`.

### `SEC-04` — External Hotlinked Image on About Us Page
- **Severity:** Medium
- **Status:** **FIXED & RETESTED**
- **Location:** `src/pages/AboutUs.js:93`
- **Evidence (before fix):** Initial Playwright audit flagged `brokenImgs: ["https://senseearth.co.uk/wp-content/uploads/2021/05/diwali-festival.jpeg"]`.
- **Impact:** Third-party hotlink creates availability risk (broken image), exposes visitor IP/referrer to an unowned domain, and contradicted `PrivacySecurity.js` ("Festival imagery and greeting audio are served locally with the app").
- **Fix Applied:** Replaced with local asset `${process.env.PUBLIC_URL || ""}/assets/festivals/diwali/card.svg`.
- **Retest Evidence:** Rebuilt (`npm run build`, exit 0) and re-ran Playwright `qa_audit.py`: `/about` now reports `brokenImgs: []`.
- **Residual Risk:** None for this image; Google Fonts remain an intentional external HTTPS dependency documented in `PrivacySecurity.js`.

### `SEC-05` — Dependency Vulnerability Audit (`npm audit`)
- **Severity:** Medium (Unverified Risk)
- **Status:** **BLOCKED**
- **Location:** `package.json` / `package-lock.json`
- **Evidence:** Running `npm audit --omit=dev` failed with `getaddrinfo ENOTFOUND registry.npmjs.org` inside the offline sandbox.
- **Impact:** Unknown CVEs may exist in transitive production packages (note `react-scripts` 5.0.1 bundles older webpack/babel tooling and `caniuse-lite` is 14 months old).
- **Recommended Fix:** Run `npm audit --omit=dev` and `npm audit` on a networked machine before production deployment; remediate any Critical/High advisories safely without breaking CRA builds.

### `SEC-06` — Production Source Maps Generated in `build/`
- **Severity:** Low
- **Status:** **OPEN**
- **Location:** `build/static/js/*.map` (e.g., `main.fb1d35b5.js.map` = `3,241,734` bytes), `build/static/css/main.c8739a85.css.map` (`230,217` bytes)
- **Impact:** Exposes unminified source structure and comments to anyone inspecting production URLs (not a secret leak since no secrets are present, but unnecessary overhead and easier reverse engineering).
- **Recommended Fix:** Set `GENERATE_SOURCEMAP=false` in the production build command/CI environment unless source maps are uploaded privately to an error tracker.

### `SEC-07` — EmailJS Public Client Identifiers & Automated Spam Risk
- **Severity:** Low (Informational)
- **Status:** **OPEN / INFORMATIONAL**
- **Location:** `src/components/sections/ContactSection.js:29-33` (`EMAILJS_CONFIG`)
- **Evidence:** Fallback public client identifiers (`service_l2guqeh`, `template_vj26xd4`, `a3eKMYL1t-hj3jceN`) exist in client code, overrideable via `REACT_APP_EMAILJS_*` environment variables.
- **Impact:** These are browser-public identifiers (not private API keys/secrets). However, frontend validation and `submittingRef` duplicate-click prevention **cannot** stop automated bots from calling the EmailJS API directly.
- **Recommended Fix:** In the EmailJS dashboard, enforce allowed origin/domain restrictions, rate limiting, and CAPTCHA protection. Never expose EmailJS private keys in `.env` or frontend code.

### `SEC-08` — Unused Legacy Client-Side Auth Component
- **Severity:** Low
- **Status:** **OPEN**
- **Location:** `src/components/ProtectedRoute.js`
- **Evidence:** Reads `window.localStorage.getItem("auth")` to gate routes. Not imported or mounted anywhere in `src/App.js`.
- **Impact:** No current runtime impact since it is unmounted, but if reused later it would provide zero real security (client-side `localStorage` is trivially editable).
- **Recommended Fix:** Delete the unused file or replace with real server-validated session auth before ever mounting it.

### `SEC-09` — Hosting-Level Security Headers Not Yet Configured
- **Severity:** Low (Informational)
- **Status:** **OPEN / INFORMATIONAL**
- **Location:** `public/index.html` / Hosting / CDN configuration
- **Evidence:** Because this is a CRA static SPA, HTTP security headers (`Content-Security-Policy`, `Strict-Transport-Security`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, `frame-ancestors`) are not set in React code.
- **Recommended Fix:** Configure headers at the hosting/CDN layer (Vercel/Netlify/Nginx/Cloudflare), allowing only required origins (`'self'`, `https://fonts.googleapis.com`, `https://fonts.gstatic.com`, `https://api.emailjs.com`, and if GA4 is enabled `https://www.googletagmanager.com` / `https://*.google-analytics.com`).

---

## 3. Security Areas Passed (Clean Scans)

- **XSS & DOM Injection:** Zero occurrences of `dangerouslySetInnerHTML`, `innerHTML`, `outerHTML`, `document.write`, `eval(`, `new Function`, or `javascript:` across `src/`. URL payload XSS probe (`<img src=x onerror=window.__xss=1>` & `<script>`) rendered escaped literal text with `window.__xss` falsy.
- **Reverse Tabnabbing (`target="_blank"`):** All 6 external links (`CelebrationFullScreen.js` L295/312/329, `FullScreenGreeting.js` L1302/1326/1363) include `rel="noopener noreferrer"`; Playwright confirmed `extLinksNoRel: 0`.
- **Secrets & Environment Hygiene:** `.env` is ignored in `.gitignore`; `.env.example` contains empty `REACT_APP_GA_MEASUREMENT_ID=`. Zero private keys/secrets found in `src/` or `public/`.
- **Console Logging:** Audited `console.*` calls in `src/` — limited to `ErrorBoundary.js`, audio failure diagnostics (`festivalAudio.js`), and EmailJS auth diagnostic (`ContactSection.js:277`) with zero tokens, user names, emails, or message bodies logged.
- **GA4 Privacy & Zero-PII:** `src/utils/analytics.js` uses a strict `ALLOWED_PARAM_KEYS` allowlist, strips query/hash strings, rejects `@`, `data:`, `sender=`, `msg=`, enforces Consent Mode v2 (denied by default), and skips `localhost` traffic. Verified by `analytics.test.js`.
- **Local Storage / IndexedDB Hygiene:** Stores theme, preferences, analytics consent flag, and user-created custom wishes/photos locally only; users can delete saved designs (which also triggers `deleteAssetsByPrefix` cleanup in IndexedDB).
