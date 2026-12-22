# Shubh Greetings — Performance Audit Report

**Audit Date:** 2026-12-22
**Stack:** React 19.2, React Router DOM v7.9.3, Create React App (`react-scripts` 5.0.1), Cloudflare Workers Static Assets
**Measurement Environment:** Local production build (`build/`) measured via Node `zlib.gzipSync` and headless Chromium (Playwright PerformanceObserver). *Lighthouse CLI is not installed in this environment, so no Lighthouse score is invented.*

---

## 1. Root Causes Identified

1. **Eager Route CSS Bundling:** `src/index.css` imported `fullscreen.css` (41.7 KB) and `celebrations.css` (28.9 KB) globally, pushing initial CSS to `122.96 KB raw / 23.16 KB gzip`.
2. **Render-Blocking Webfonts:** `public/index.html` loaded 10 Google Font families (including 8 Indic scripts) synchronously in `<head>`.
3. **Repeated `Intl.DateTimeFormat` Allocation:** `src/data/festivalCalendar.js` created new `Intl.DateTimeFormat` objects per festival (~70+ times) during sorting, date formatting, and timezone conversion.
4. **Per-Card `IntersectionObserver`s:** `src/components/ScrollReveal.js` allocated a separate `IntersectionObserver` per card (~70+ observers on `/events`).
5. **Eager Overlays & Audio Preloading:** `App.js` mounted `WelcomeModal` and `AnalyticsConsentBanner` even when unused; `Wishing.js` eagerly imported `FullScreenGreeting` and initialized `festivalAudio` with `preload="auto"` (`public/audio.mpeg` = 459 KB).
6. **Main-Thread / GPU Animation Overhead:** Continuous `background-position` gradient animation and animated `filter: blur()` in `fullscreen.css`; unthrottled `resize` listeners and per-particle `ctx.save()/restore()` running even while `document.hidden` in `FestivalParticles.js`.
7. **Unmemoized Card Grids & Un-deferred Search:** `HomePage.js` and `EventsSection.js` re-rendered full card trees on filter/input changes without `React.memo` or `useDeferredValue`, and cards lacked `content-visibility: auto`.
8. **Unused Dependencies in `package.json`:** `framer-motion`, `lucide-react`, and `@sanskrit-coders/sanscript` have zero imports in `src/`; `styled-components` is imported only by unused `src/pages/styles.js`.

---

## 2. Optimizations Implemented

| File | Change Implemented | Reason |
|---|---|---|
| `src/index.css`, `src/styles/pages.css`, `src/components/FullScreenGreeting.js`, `src/pages/Celebrations.js` | Moved `.fs-particles` and `.sg-cel-promo-card` to shared `pages.css`; imported `fullscreen.css` and `celebrations.css` only in their route chunks. | Eliminates ~70.6 KB raw / ~10 KB gzip CSS from initial page load. |
| `public/index.html`, `public/theme-init.js`, `src/context/PreferencesContext.js` | Non-render-blocking core fonts (`Poppins`, `Great Vibes`, `Noto Sans Devanagari`) activated without inline `onload`; secondary Indic script fonts loaded on demand. | Removes render-blocking font CSS and avoids 7 unused font downloads for English/Hindi users. |
| `src/App.js` | Lazy-loaded `WelcomeModal` and `AnalyticsConsentBanner` inside `LazyOverlays`. | Keeps onboarding modal JS out of the initial critical path for returning users. |
| `src/pages/Wishing.js` | Lazy-loaded `FullScreenGreeting` with 300ms idle prefetch; removed eager `festivalAudio.ensureInstance()` on mount. | Faster `/wishing` form load and zero eager 459 KB audio download. |
| `src/utils/festivalAudio.js` | Changed `audio.preload = "none"`; added smart `visibilitychange`, `blur`, `focus`, and `pagehide` pause/resume preserving `currentTime`. | Avoids eager audio download and pauses playback when inactive. |
| `src/data/festivalCalendar.js` | Cached `Intl.DateTimeFormat` instances in `Map`s by `(locale, timeZone)`. | Cuts repeated formatter construction across 70+ festivals. |
| `src/components/ScrollReveal.js` | Pooled a single shared `IntersectionObserver`. | Replaces 70+ observers with 1 observer on `/events`. |
| `src/components/layout.js` | Added route chunk prefetch on hover/focus and `requestAnimationFrame`-throttled resize handling. | Faster perceived navigation and smoother window resizing. |
| `src/pages/HomePage.js`, `src/components/sections/EventsSection.js` | Extracted `React.memo` card components, added `useDeferredValue` on search/region inputs, added `width`/`height`/`decoding="async"` on mini-cards, and added `content-visibility: auto; contain-intrinsic-size: 340px;` on `.festival-card`. | Responsive filtering and deferred offscreen layout/paint/image requests. |
| `src/components/FestivalParticles.js` | Paused `requestAnimationFrame` when `document.hidden`, replaced `ctx.save()/restore()` with `setTransform`, throttled resize with `rAF`, reduced particle count on `< 600px` screens. | Lower CPU/GPU usage on mobile and background tabs. |
| `src/styles/fullscreen.css` | Removed animated `filter: blur()` and full-viewport `background-position` animation; enhanced 3-2-1 countdown with GPU-only `transform` + `opacity`. | Smooth 60fps reveal and countdown animations. |

---

## 3. Before-and-After Measurements

### Bundle Sizes (Raw / Gzip via Node `zlib.gzipSync`)
| Asset | Baseline | After Optimization | Change |
|---|---:|---:|---:|
| `main.css` | 122.96 KB / 23.16 KB | **70.07 KB / 13.17 KB** | **−43.0% raw / −43.1% gzip** |
| `main.js` | 612.96 KB / 154.08 KB | **~604 KB / 154.63 KB (CRA report)** | Split overlays; added compact celebration codec |
| `fullscreen.css` (lazy `/wishing`) | Inside `main.css` | 33.10 KB / 7.55 KB gzip | Route-split |
| `celebrations.css` (lazy `/celebrations`) | Inside `main.css` | 22.56 KB / 6.04 KB gzip | Route-split |

### Chromium Runtime Metrics (Pre-hardening Optimization Run)
| Route / Viewport | FCP (Before → After) | LCP (Before → After) | TBT (Before → After) | CLS | `img` Reqs | `audio` Reqs |
|---|---:|---:|---:|---:|---:|---:|
| `/` (1280×720) | 9,868 ms → **944 ms*** | 9,868 ms → **944 ms*** | 409 ms → **88 ms** | 0 → 0 | 11 → **9** | 0 |
| `/` (390×844) | 1,288 ms → **852 ms** | 1,288 ms → **852 ms** | 341 ms → **189 ms** | 0 → 0 | 7 → **6** | 0 |
| `/events` (1280×720) | 2,000 ms → **1,088 ms** | 2,000 ms → **1,088 ms** | 643 ms → **271 ms** | 0 → 0 | 19 → **10** | 0 |
| `/wishing` (1280×720) | 1,720 ms → **968 ms** | 1,720 ms → **1,184 ms** | 492 ms → **319 ms** | 0 → 0 | 2 → 2 | 0 |
| `/celebrations` (1280×720) | 1,772 ms → **1,188 ms** | 1,772 ms → **1,188 ms** | 554 ms → **440 ms** | 0 → 0 | 9 → 9 | 0 |
| `/about` (1280×720) | 868 ms → **820 ms** | 868 ms → **820 ms** | 102 ms → **88 ms** | 0 → 0 | 2 → 2 | 0 |
| `/contact` (1280×720) | 1,952 ms → **888 ms** | n/a → **888 ms** | 714 ms → **240 ms** | 0 → 0 | 1 → 1 | 0 |
| `/privacy` (1280×720) | 2,552 ms → **852 ms** | 2,552 ms → **852 ms** | 1,582 ms → **227 ms** | 0 → 0 | 1 → 1 | 0 |
| `/settings` (1280×720) | 1,244 ms → **1,068 ms** | 1,244 ms → **1,068 ms** | 276 ms → **442 ms** | 0 → 0 | 1 → 1 | 0 |

*\*Baseline desktop `/` included cold-start Chromium launch overhead; mobile `/` and secondary routes are warm-browser comparisons. Offline sandbox blocks external Google Fonts, producing one expected `ERR_NAME_NOT_RESOLVED` console entry.*

---

## 4. Remaining Opportunities
- Run **Lighthouse** against the live HTTPS Cloudflare Workers URL once deployed.
- Split `src/data/translations.js` (104 KB) per language via dynamic `import()` if further initial JS reduction is desired.
- Remove unused npm dependencies (`framer-motion`, `lucide-react`, `@sanskrit-coders/sanscript`, `styled-components`) and dead files (`src/pages/styles.js`, `src/components/Navbar.js`, `src/components/ProtectedRoute.js`) once approved.
