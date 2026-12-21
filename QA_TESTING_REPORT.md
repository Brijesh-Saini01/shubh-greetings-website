# QA Testing Report — Shubh Greetings

**Audit Date:** 2026-12-21  
**Project Path:** `E:\Shubh Greeting\shubhgreeting-`  
**App Version:** `0.1.0` (React `19.2.0`, `react-router-dom` `7.9.3`, `react-scripts` `5.0.1`)  
**Production Readiness Verdict:** **READY WITH CONDITIONS**

---

## 1. Executive Summary

A real automated test, browser QA, static security, privacy, accessibility, and build audit was performed across the Shubh Greetings frontend application prior to production deployment.

| Metric | Count | Notes |
| --- | ---: | --- |
| **Total Test Cases** | **48** | Full matrix in [DETAILED_TEST_CASES.md](DETAILED_TEST_CASES.md) |
| **PASS** | **35** | Verified by Jest, Playwright headless Chromium, static scan, or build |
| **FAIL** | **2** | Pre-existing Jest ESM config issue (`App.test.js`) + 8 regional nav labels still legacy |
| **BLOCKED** | **3** | Offline sandbox blocks `npm audit`, live EmailJS delivery, and live GA4 Realtime |
| **NOT TESTED** | **8** | Physical devices, audible speaker output, native OS share sheets, Lighthouse, screen readers |

### Jest Automated Test Suite Summary
- Command: `$env:CI = 'true'; npm test -- --watchAll=false`
- Result: **9 test suites passed, 1 failed (10 total); 62/62 executed tests passed.**
- Only failing suite: `src/App.test.js` (`Cannot find module 'react-router-dom'` — pre-existing `react-router-dom` v7 ESM resolution issue under `react-scripts` 5.0.1 Jest).
- Security fix retest (`src/pages/Celebrations.test.js`, `src/utils/wishLinkCodec.test.js`): **2/2 suites passed, 11/11 tests passed.**

### Playwright E2E Audit Summary (`qa_audit.py`)
- Executed against freshly rebuilt `build/` (`main.fb1d35b5.js`, `206.837d6881.chunk.js`).
- **All 10 routes** (`/`, `/about`, `/contact`, `/privacy`, `/events`, `/wishing`, `/celebrations`, `/custom-wishes`, `/settings`, `/nonexistent-404`):
  - `brokenImgs`: **0** (after replacing external hotlinked Diwali image in `src/pages/AboutUs.js`)
  - `imgsNoAlt`: **0**
  - `unlabeledBtns`: **0**
  - `unlabeledInputs`: **0**
  - `extLinksNoRel`: **0**
  - `overflowX`: **0**
  - `appConsoleErrors`: **0** (offline Google Fonts `ERR_NAME_NOT_RESOLVED` filtered separately)
  - `pageErrors`: **0**
- **Responsive Overflow Matrix:** 6 routes × 2 viewports (`mobile` 390×844, `tablet` 768×1024) = **12/12 passed with `overflowX: 0`**.
- **Security Probes:** XSS via URL parameters safely escaped (`xssTriggered: false`); raw `.svg` upload rejected (`svgRejected: true`).
- **Contact Us Negative Validation:** Empty submit produced 4 inline errors; invalid email + short message produced 2 specific errors.

---

## 2. Test Environment

| Component | Details |
| --- | --- |
| Operating System | Windows (PowerShell 5.1) |
| Node.js / npm | `v22.16.0` / `10.9.2` |
| Framework / Bundler | React `19.2.0`, `react-scripts` `5.0.1`, CRA Webpack |
| Headless Browser | Playwright for Python (headless Chromium) |
| Network Mode | Offline sandbox (no outbound access to `registry.npmjs.org`, Google Fonts, EmailJS, or GA4) |
| Static Assets Verified | `build/audio.mpeg` (`459474` bytes), **89** local festival asset folders under `public/assets/festivals/` |

---

## 3. Issues Found & Fixed During QA

1. **Broken / External Hotlinked Image on `/about` (`src/pages/AboutUs.js:93`)** — *Fixed & Retested*
   - Initial Playwright audit caught `brokenImgs: ["https://senseearth.co.uk/wp-content/uploads/2021/05/diwali-festival.jpeg"]`.
   - Replaced with local asset `${process.env.PUBLIC_URL || ""}/assets/festivals/diwali/card.svg`.
   - Rebuilt (`npm run build`, exit code 0) and re-ran `qa_audit.py`: `/about` now reports `brokenImgs: []`.
2. **File Upload Hardening (`src/utils/celebrationImage.js`)** — *Fixed & Retested*
   - Added `ALLOWED_EXTENSIONS = /\.(jpe?g|png|webp)$/i` and `MAX_IMAGE_DIMENSION = 10000` pixel-flood guard.
   - Verified via `Celebrations.test.js` (spoofed `.svg`/`.html` extensions rejected) and Playwright (`.svg` upload rejected with toast).
3. **Compressed Link Decompression Cap (`src/utils/wishLinkCodec.js`)** — *Fixed & Retested*
   - Added streaming `MAX_DECOMPRESSED_BYTES = 16384` cap inside `inflateRawBytes()`.
   - Verified via `wishLinkCodec.test.js` retest.
4. **Privacy Policy Accuracy (`src/pages/PrivacySecurity.js`)** — *Fixed & Retested*
   - Updated policy to accurately document `localStorage`, `IndexedDB` (with delete option in *My Saved Wishes*), consent-gated optional GA4 (`sg-analytics-consent`, zero-PII), local assets/audio, Google Fonts, EmailJS, and Telegram sharing.
   - Verified via Playwright `/privacy` route audit.

---

## 4. Automated vs. Manual Testing Distinction

- **Automated (executed in this environment):** Jest unit/integration tests (9 passing suites, 62 tests), Playwright headless Chromium audits (10 routes, 12 responsive checks, Festival Wishing 10-state machine, compact share links, Custom Wishes Creator photo modal, XSS/SVG probes, Contact Us negative validation, GA4 unconfigured smoke check), static regex security scans, and CRA production build.
- **Manual / Blocked (NOT marked PASS):** Live `npm audit` against npm registry, live EmailJS email delivery, live GA4 Realtime data ingestion, physical iOS/Android touch gestures, audible speaker playback, native OS share sheets, cross-browser Firefox/Safari/Edge checks, Lighthouse Core Web Vitals, screen reader audits (NVDA/VoiceOver), and multi-megabyte near-8 MB image upload stress testing in a real browser.

---

## 5. Known Limitations & Remaining Failures

1. **`src/App.test.js` fails (`TC-HOME-04`, Medium):** `react-scripts` 5.0.1 Jest cannot resolve `react-router-dom` v7 ESM exports without a Jest `moduleNameMapper` or mock.
2. **Legacy regional nav labels (`TC-HOME-05`, Low):** In `src/data/translations.js`, EN (`line 14`) and HI (`line 222`) use `"Custom Wishes Creator"` / `"कस्टम विशेज़ क्रिएटर"`, while 8 other regional languages (lines 412, 579, 723, 867, 1011, 1155, 1299, 1443) still show the older Birthday & Anniversary wording.
3. **Frontend-only short URLs:** Share links use compact encoded query parameters (`?g=u.*` / `?g=d.*`) rather than database-backed `/g/abc123` short IDs because the app has no backend.
4. **Festival download tracking unused:** `festival_greeting_downloaded` exists in `src/utils/analytics.js`, but the Festival Wishing UI currently has no card download button.
5. **Jest jsdom noise (Low):** `FestivalParticles.js` (`HTMLCanvasElement.getContext`) and `festivalAudio.js` (`HTMLMediaElement.pause`) emit expected jsdom warnings/errors during unit tests.
6. **Build tool notices:** `baseline-browser-mapping` is >2 months old and `caniuse-lite` is 14 months old (non-blocking warnings during `npm run build`).

---

## 6. Evidence References

- Playwright audit output: `scratch/qa/qa_results.json` (executed against `build/` from `npm run build`)
- Production build log: `npm run build` exited with code `0` (`main.fb1d35b5.js`, `main.c8739a85.css`)
- Jest full suite: `$env:CI = 'true'; npm test -- --watchAll=false` (9 passed / 1 failed / 62 tests passed)
- Security retest: `$env:CI = 'true'; npm test -- src/pages/Celebrations.test.js src/utils/wishLinkCodec.test.js` (2/2 suites, 11/11 tests passed)
- Companion reports: [DETAILED_TEST_CASES.md](DETAILED_TEST_CASES.md), [SECURITY_AUDIT_REPORT.md](SECURITY_AUDIT_REPORT.md), [PERFORMANCE_REPORT.md](PERFORMANCE_REPORT.md), [PRE_DEPLOYMENT_CHECKLIST.md](PRE_DEPLOYMENT_CHECKLIST.md)
