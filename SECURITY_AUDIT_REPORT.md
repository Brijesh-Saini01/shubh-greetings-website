# Shubh Greetings — Security Audit Report

**Audit Date:** 2026-12-22
**Scope:** Full frontend source (`src/`), `public/`, `wrangler.jsonc`, `.gitignore`, `.env.example`, Git history (last 20 commits & `.env*` history), and `npm audit`.

---

## 1. Executive Summary

| Severity | Count | Status |
|---|---:|---|
| **Critical** | 0 in app code *(4 transitive in `react-scripts` build chain)* | Documented in `DEPENDENCY_VULNERABILITY_REPORT.md` |
| **High** | 0 in app code *(41 in npm audit, incl. `react-router-dom` & unused `@sanskrit-coders/sanscript`)* | Documented in `DEPENDENCY_VULNERABILITY_REPORT.md` |
| **Medium** | 4 in app/deployment config | **3 Fixed**, 1 advisory (hardcoded public EmailJS IDs) |
| **Low** | 4 in app code | **3 Fixed**, 1 informational (`localStorage` client privacy) |

---

## 2. Detailed Findings

### A. Secrets & Sensitive Information
- **Source scan:** No private keys, OAuth secrets, bearer tokens, Firebase/Supabase keys, or passwords found in `src/`.
- **Git history scan:** Checked `.env*`, `*secret*`, and `*credential*` across all history; only `.env.example` (empty `REACT_APP_GA_MEASUREMENT_ID=`) is tracked.
- **`.gitignore`:** Properly ignores `.env`, `.env*`, `*.log`, `build`, and `node_modules` while allowing `!.env.example`.
- **[Medium / Informational] Public EmailJS Identifiers:** `src/components/sections/ContactSection.js` defines fallback `serviceId`, `templateId`, and `publicKey` directly in frontend JS. These are intentionally public browser identifiers (not private keys), though hardcoding them makes rotation require a code release. *Recommendation:* move to `REACT_APP_EMAILJS_*` environment variables at build time and enforce allowed origins + rate limits in the EmailJS dashboard.

### B. Input Validation, XSS & File Uploads
- **DOM Injection Scan:** Zero occurrences of `dangerouslySetInnerHTML`, `innerHTML`, `outerHTML`, `document.write`, `eval()`, `new Function()`, `javascript:`, or `window.open()` in `src/`.
- **External Links:** All 6 `target="_blank"` anchor tags (in `FullScreenGreeting.js` and `CelebrationFullScreen.js`) include `rel="noopener noreferrer"`.
- **[Low — Fixed] File Upload Spoofing:** `celebrationImage.js` previously validated MIME type, extension (blocking `.svg`/`.html`), 8 MB size limit, and 10,000×10,000px dimension limit, but did not inspect file magic bytes. **Fixed** by adding `verifyImageMagicBytes()` checking `JPEG` (`FF D8 FF`), `PNG` (`89 50 4E 47 ...`), and `WebP` (`RIFF....WEBP`) headers before decoding.
- **[Low — Fixed] IndexedDB Data URL Allowlist:** `celebrationStorage.js` checked `startsWith("data:image/")`, which theoretically allowed `data:image/svg+xml`. **Fixed** with strict `^data:image/(jpeg|jpg|png|webp);base64,` allowlist.

### C. Shared Greeting URL Security
- **Audited:** `src/utils/wishLinkCodec.js` and new `src/utils/celebrationLinkCodec.js`.
- **Protections already present:** Base64URL character allowlist, `MAX_CODE_LEN`, fatal UTF-8 decode, JSON object/array check, control-character stripping, `MAX_DECOMPRESSED_BYTES = 16384` decompression-bomb guard, and graceful invalid-link UI fallback.
- **[Low — Fixed] Unvalidated Celebration Codec Fields:** `celebrationLinkCodec.js` initially passed `backgroundId`, `animation`, `style`, `language`, and `occasionDate` through without allowlist checks. **Fixed** with strict `Set` allowlists and `/^\d{4}-\d{2}-\d{2}$/` date validation.
- **Privacy note:** Shared URLs intentionally contain only greeting metadata (occasion, names, message, style) chosen by the user to share. Uploaded photos stay local in IndexedDB and are never put into URLs.

### D. Browser & Cloudflare Deployment Security Headers
- **[Medium — Fixed] Missing `public/_headers`:** No CSP, `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`, `HSTS`, or cache-control headers existed for Cloudflare Workers Static Assets. **Fixed** by adding `public/_headers` (copied to `build/_headers`).
- **[Medium — Fixed] Inline `<script>` & `onload=` Handler:** `public/index.html` contained an inline theme-init script and an inline `onload` attribute, which prevented enforcing a strict CSP without `'unsafe-inline'`. **Fixed** by extracting `public/theme-init.js`, enabling a strict `script-src 'self' https://www.googletagmanager.com` CSP with **zero** `'unsafe-inline'` and **zero** `'unsafe-eval'`.
- **Verified:** Tested all 8 routes in headless Chromium with the exact CSP header — **0 CSP violations, 0 page errors**.

### E. Abuse Prevention (Contact Form)
- **[Medium — Fixed] No Bot Honeypot or Cooldown:** `ContactSection.js` guarded only simultaneous clicks. **Fixed** by adding an invisible honeypot field, 15-second client-side submission cooldown, and explicit JS length validation matching HTML `maxLength` attributes.
- **Server-side Limitation:** Frontend cooldown/honeypot cannot stop automated API abuse directly against EmailJS. Configure allowed domains, reCAPTCHA/Turnstile, and rate limits in the EmailJS dashboard.

### F. Privacy & Analytics
- `src/utils/analytics.js` enforces Consent Mode v2 (opt-in via `AnalyticsConsentBanner`), strict parameter allowlist stripping PII/emails/data URLs/query strings, and disables tracking on localhost.
- `src/pages/PrivacySecurity.js` accurately matches actual `localStorage`, `IndexedDB`, EmailJS, Google Fonts, and consent-based GA4 behavior.
- Note: `localStorage` and `IndexedDB` hold no passwords, tokens, or auth secrets.

---

## 3. Remaining Risks & Limitations Requiring Hosting / Backend Action
1. **Deployed security headers** could not be probed from the offline sandbox — verify headers after deploying to Cloudflare Workers.
2. **True server-side rate limiting & CAPTCHA** on the Contact form require EmailJS dashboard settings or a Cloudflare Worker proxy.
3. **True 6-char `/g/Ab3X9k` short links & crawler OG previews** require a Cloudflare Worker script + KV store (static `wrangler.jsonc` assets alone cannot resolve random IDs across devices).
4. **Dependency advisories** (especially `react-router-dom` and `react-scripts` toolchain) require explicit approval before upgrading/uninstalling — see `DEPENDENCY_VULNERABILITY_REPORT.md`.
