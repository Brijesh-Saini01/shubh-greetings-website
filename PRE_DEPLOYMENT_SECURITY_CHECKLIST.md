# Shubh Greetings — Pre-Deployment Security & Performance Checklist

**Target:** Cloudflare Workers Static Assets (`wrangler.jsonc`, `"directory": "./build"`, `"not_found_handling": "single-page-application"`)

---

## Verified Locally (Before Deploy)
- [x] `npm run build` compiles cleanly (0 errors, 0 warnings).
- [x] `build/_headers` and `build/theme-init.js` exist in the production output.
- [x] No inline `<script>` or inline `onload=` handlers remain in `build/index.html`.
- [x] Strict CSP (`script-src 'self' https://www.googletagmanager.com`, no `'unsafe-inline'`/`'unsafe-eval'`) tested across all 8 routes in Chromium — **0 CSP violations, 0 JS page errors**.
- [x] All `target="_blank"` external links include `rel="noopener noreferrer"`.
- [x] Zero `dangerouslySetInnerHTML`, `innerHTML`, `eval()`, `new Function()`, or `javascript:` calls in `src/`.
- [x] `.env*` files are excluded in `.gitignore` (`!.env.example` allowed); no secrets committed to Git.
- [x] `celebrationImage.js` validates MIME, extension, size (8 MB), dimensions (10,000px), AND binary magic bytes (JPEG/PNG/WebP).
- [x] `celebrationStorage.js` restricts IndexedDB asset offloading to raster `data:image/(jpeg|jpg|png|webp);base64,` URLs.
- [x] `wishLinkCodec.js` and `celebrationLinkCodec.js` enforce length caps, decompression-bomb limits, fatal UTF-8 decode, allowlists, and graceful invalid-link handling.
- [x] `ContactSection.js` includes honeypot field, 15s client-side cooldown, and explicit length validation.
- [x] `audio.mpeg` uses `preload="none"` and smart `visibilitychange`/`blur`/`focus`/`pagehide` pause/resume preserving playback position.
- [x] **10 / 10 runnable Jest suites passed (71 / 71 tests)** (`src/App.test.js` has pre-existing CRA 5 / `react-router-dom` v7 ESM resolution failure).

---

## Action Items Required on Hosting / Dashboards (Manual)
- [ ] **Deploy manually when ready:** `npm run build && npx wrangler deploy` *(not executed automatically)*.
- [ ] **Verify live HTTP response headers** on the deployed URL (`curl -I https://shubh-greetings-website.greetingshubh.workers.dev/`): confirm `Content-Security-Policy`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy`, `Strict-Transport-Security`, and `Cache-Control`.
- [ ] **Test live integrations under CSP:**
  - Google Fonts loading (including Devanagari & one on-demand Indic script such as Gujarati/Tamil).
  - Contact Us form submission via EmailJS (`connect-src https://api.emailjs.com`).
  - Optional GA4 (only after clicking Accept on consent banner, if `REACT_APP_GA_MEASUREMENT_ID` is set).
- [ ] **EmailJS Dashboard hardening:** Restrict allowed origins/domains, enable rate limiting, and consider CAPTCHA/Turnstile to protect email quota from direct API abuse.
- [ ] **Verify direct deep links on production:** `/wishing`, `/wishing?g=...`, `/celebrations?c=...`, `/events`, `/contact`, `/about`, `/settings`, `/privacy`.
- [ ] **Audition `audio.mpeg` in real desktop & mobile browsers:** verify tab switch pauses at current timestamp and returning resumes smoothly.
- [ ] **Run Lighthouse** on the live HTTPS production URL for final production FCP/LCP/TBT/CLS verification.
- [ ] **Approve dependency cleanup (optional follow-up):** remove unused `@sanskrit-coders/sanscript`, `styled-components`, `framer-motion`, `lucide-react`, and evaluate upgrading `react-router-dom` to `>=7.18.5`.
- [ ] **Optional future upgrade for 6-char `/g/Ab3X9k` short URLs & crawler OG previews:** add a Cloudflare Worker entrypoint (`main`) + KV namespace if desired.
