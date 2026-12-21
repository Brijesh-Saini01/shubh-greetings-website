# Pre-Deployment Checklist — Shubh Greetings

**Audit Date:** 2026-12-21  
**Final Recommendation:** **READY WITH CONDITIONS**  
*(Do **not** deploy automatically until the required pre-release items below are verified on a networked machine/staging environment.)*

---

## 1. Release Blockers & Required Conditions (Before Go-Live)

- [ ] **Run `npm audit --omit=dev` on a networked machine** (`SEC-05` / `TC-SEC-03` — blocked offline in sandbox). Review and remediate any Critical or High vulnerabilities before deploying publicly.
- [ ] **Configure production `.env` (do NOT commit `.env`):**
  - Set real `REACT_APP_GA_MEASUREMENT_ID=G-XXXXXXXXXX` if enabling GA4 (`.env.example` template is ready; `.env` is already in `.gitignore`).
  - Verify `REACT_APP_GA_DEBUG` is unset or `false` in production.
  - Optionally override `REACT_APP_EMAILJS_*` environment variables if using a separate production EmailJS service/template.
- [ ] **Configure EmailJS Dashboard Protections** (`SEC-07`):
  - Confirm `greetingshubh@gmail.com` Gmail OAuth connection is active (no `invalid_grant`).
  - Enable allowed origins/domains, rate limiting, and CAPTCHA to mitigate automated spam.
  - Submit one real test inquiry from staging and confirm email delivery (`TC-CNT-04`).
- [ ] **Configure Hosting / CDN Rules & Security Headers** (`SEC-09`):
  - Enable SPA fallback rewrite (`/*` → `/index.html`, HTTP 200) for deep links like `/wishing?g=...`, `/custom-wishes`, `/events`, `/contact`, `/privacy`.
  - Enforce HTTPS + HSTS.
  - Set `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`, and a tested `Content-Security-Policy`.
- [ ] **Verify GA4 Realtime After Deploy** (`TC-PRV-03`):
  - Accept consent banner on live HTTPS domain, navigate routes, trigger greeting events, and confirm exactly 1 `page_view` per route and zero PII (no names, emails, query strings, or data URLs) in GA4 Realtime/DebugView.

---

## 2. Recommended Follow-Up Improvements (Non-Blocking)

- [ ] **Fix `src/App.test.js` Jest ESM resolution** (`TC-HOME-04`): Add `moduleNameMapper` or mock for `react-router-dom` v7 under `react-scripts` 5.0.1 so all 10/10 Jest suites pass.
- [ ] **Disable public source maps on deploy** (`SEC-06`): Run `GENERATE_SOURCEMAP=false npm run build` in CI/CD if you prefer not to ship `3.24 MB` `.map` files.
- [ ] **Update remaining 8 regional language nav labels** (`TC-HOME-05`): Translate `"Custom Wishes Creator"` for Gujarati, Punjabi, Marathi, Bengali, Tamil, Telugu, Kannada, and Malayalam entries in `src/data/translations.js`.
- [ ] **Remove unused `src/components/ProtectedRoute.js`** (`SEC-08`) to avoid confusion with future real auth.
- [ ] **Optional Google Fonts optimization**: Load regional `Noto Sans` script fonts on demand instead of fetching all 10 font families on first load.
- [ ] **Update browser mapping dev metadata** (non-blocking build warnings): `baseline-browser-mapping` and `caniuse-lite`.

---

## 3. Manual Post-Deploy Verification Checklist

- [ ] Open a freshly generated **compact Festival Wishing link** (`?g=u.*` and Hindi/emoji `?g=d.*`) on both iOS Safari and Android Chrome.
- [ ] Confirm **audible `audio.mpeg` playback** starts at curtain opening, pauses on tab switch/background, and stops on *Create Another*.
- [ ] Test WhatsApp, Telegram, Facebook, Copy Link, and native OS share sheet on real mobile devices.
- [ ] Test **Custom Wishes Creator** touch drag/pinch-zoom, near-8 MB photo upload, PNG/JPG export parity, and *My Saved Wishes* reopen/delete flow.
- [ ] Run **Lighthouse** (mobile & desktop) on deployed HTTPS URL to establish real LCP, INP, and CLS baselines.
- [ ] Spot-check keyboard navigation, focus rings, and screen reader (NVDA / VoiceOver) announcements.
- [ ] Confirm cross-browser rendering in Firefox, Safari, and Edge.

---

## 4. Items Already Verified Ready

- [x] Production build compiles cleanly (`npm run build`, exit code `0`, `156.5 kB` gzip main bundle).
- [x] Zero broken images across all 10 routes (including `/about` after local Diwali asset fix).
- [x] Zero horizontal overflow across 10 desktop routes + 12 mobile/tablet viewport checks.
- [x] Zero unsafe HTML/JS sinks (`dangerouslySetInnerHTML`, `innerHTML`, `eval(`, etc.) and all 6 `target="_blank"` anchors include `rel="noopener noreferrer"`.
- [x] XSS URL parameter probe safely escaped (`xssTriggered: false`).
- [x] Image upload security hardens MIME + extension allowlist + `10000`px dimension cap + 8 MB size cap + `.svg`/`.html` rejection verified.
- [x] Compact wish codec enforces `16384`-byte streaming decompression cap + graceful fallback on corrupt links + legacy URL compatibility.
- [x] Privacy Policy accurately documents `localStorage`, `IndexedDB` + delete flow, consent-gated GA4, EmailJS, Google Fonts, and Telegram sharing.
- [x] Contact Us inline validation verified (empty submit = 4 errors; invalid email & short message verified).
- [x] `.env` excluded by `.gitignore`; zero secrets committed in repo.
- [x] Automated accessibility DOM baseline passed (`imgsNoAlt: 0`, `unlabeledBtns: 0`, `unlabeledInputs: []` across all 10 routes).
- [x] `prefers-reduced-motion` respected across CSS & JS animations.
