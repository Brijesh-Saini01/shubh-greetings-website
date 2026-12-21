# Performance Report — Shubh Greetings

**Audit Date:** 2026-12-21  
**Build Command:** `npm run build` (`react-scripts` 5.0.1, exit code `0`)  
**Measurement Environment:** Windows, Node.js `v22.16.0`, Playwright headless Chromium (1280×800), local Python `http.server` on `127.0.0.1` (offline sandbox; Google Fonts blocked offline).

> **Honesty Note:** Lighthouse / Core Web Vitals scores (LCP, INP, CLS, Performance/SEO scores) and throttled 3G/4G network benchmarks were **NOT** executed in this offline sandbox and are **not** fabricated below. All timings and byte sizes are real measured outputs from `npm run build`, PowerShell `Get-ChildItem`, and Playwright `performance.getEntriesByType('navigation')`.

---

## 1. Production Build Bundle Sizes

Exact sizes from the latest clean build (`task-540`, after fixing `AboutUs.js`):

| File | Raw Size (bytes) | Gzip Size (CRA) | Role / Notes |
| --- | ---: | ---: | --- |
| `build/static/js/main.fb1d35b5.js` | 627,672 | **156.5 kB** | Core app bundle (`HomePage` eager, React, Router, Framer Motion, libs) |
| `build/static/js/961.69a3b8bc.chunk.js` | 177,664 | **40.31 kB** | Lazy-loaded route/studio chunk |
| `build/static/js/67.61c88427.chunk.js` | 153,534 | **32.45 kB** | Lazy-loaded route/feature chunk |
| `build/static/css/main.c8739a85.css` | 125,911 | **23.54 kB** | Global + studio + fullscreen styles |
| `build/static/js/593.5efca0ec.chunk.js` | 18,368 | **5.68 kB** | Lazy chunk |
| `build/static/js/675.fa2d26ce.chunk.js` | 7,746 | **2.71 kB** | Lazy chunk |
| `build/static/js/453.6bde96d0.chunk.js` | 4,481 | **1.76 kB** | Lazy chunk |
| `build/static/js/37.542e5da1.chunk.js` | 3,977 | **1.5 kB** | Lazy chunk |
| `build/static/js/202.531d3983.chunk.js` | 5,139 | **1.48 kB** | Lazy chunk |
| `build/static/js/206.837d6881.chunk.js` | 3,249 | **1.42 kB** | Lazy chunk (`AboutUs` — `-18 B` after local SVG fix) |
| `build/static/js/900.a99d1249.chunk.js` | 1,007 | **541 B** | Lazy chunk |
| `build/static/js/main.fb1d35b5.js.map` | 3,241,734 | — | Source map (not loaded by normal visitors; omit via `GENERATE_SOURCEMAP=false` if desired) |
| `build/static/css/main.c8739a85.css.map` | 230,217 | — | CSS source map |

### Notable Static Assets (`build/`)
- `build/audio.mpeg`: **459,474 bytes** (~448.7 kB) — loaded lazily when opening the Festival Wishing experience.
- `build/logo512.png`: **161,558 bytes**
- `build/logo.png`: **61,699 bytes**
- `build/logo192.png`: **32,275 bytes**
- `build/favicon.ico`: **14,116 bytes**
- `build/assets/festivals/`: **89** local festival folders containing lightweight SVG card artwork (`card.svg`).

---

## 2. Measured Route Load Timings & DOM Size (`127.0.0.1` Local Server)

Collected from `scratch/qa/qa_results.json` (Playwright headless Chromium, `1280×800`, `wait_until="networkidle"` + 300 ms settle):

| Route | TTFB (ms) | DOMContentLoaded (ms) | Load Event (ms) | Wall Wait (ms)* | DOM Nodes | Images (`broken`) |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| `/` | 157 | 369 | 369 | 1,844 | 475 | 21 (0) |
| `/about` | 2 | 80 | 81 | 1,723 | 244 | 5 (0) |
| `/contact` | 2 | 59 | 59 | 3,014 | 344 | 4 (0) |
| `/privacy` | 2 | 111 | 114 | 983 | 238 | 4 (0) |
| `/events` | 7 | 123 | 124 | 1,629 | **1,569** | **73** (0) |
| `/wishing` | 3 | 56 | 59 | 1,449 | 334 | 5 (0) |
| `/celebrations` | 5 | 89 | 89 | 1,490 | 453 | 23 (0) |
| `/custom-wishes` | 2 | 47 | 48 | 952 | 453 | 23 (0) |
| `/settings` | 3 | 66 | 67 | 1,001 | 317 | 4 (0) |
| `/nonexistent-404` | 3 | 56 | 57 | 934 | 207 | 4 (0) |

*\*`wallMs` includes Playwright `networkidle` timeout/settling plus a fixed 300 ms wait after load, and offline DNS failures for Google Fonts. Real-world CDN latency will differ.*

---

## 3. Identified Bottlenecks & Optimization Opportunities

1. **Large Google Fonts Request (`public/index.html:64-67`)**
   - Loads 10 font families (`Great Vibes`, `Poppins`, and 8 `Noto Sans` Indic scripts) in a single stylesheet URL.
   - On slow mobile networks, requesting unused script families adds DNS/CSS/font payload overhead. Consider loading Indic script fonts lazily only when a non-Latin language is active, or subsetting weights.
2. **`/events` DOM Density (1,569 nodes, 73 images)**
   - Highest DOM and image count in the app. All images are local SVGs and loaded with 0 broken images, though adding category pagination or virtualization could improve low-end mobile scroll performance if the catalog grows further.
3. **Core Main Bundle (`156.5 kB` gzip)**
   - Healthy for a React 19 + Router v7 + Framer Motion app, though heavy studio/config code is already nicely split into lazy chunks (`40.31 kB` & `32.45 kB` gzip). Route-level lazy loading (`React.lazy` in `src/App.js`) keeps secondary pages off the critical initial path.
4. **Build Source Maps (`3.24 MB` `.js.map`)**
   - Increases deploy artifact size (even if browsers don't fetch `.map` unless DevTools is open). Set `GENERATE_SOURCEMAP=false` for production deploys if source maps are not needed.
5. **Untested Real-World Performance Areas**
   - Real-device animation FPS (curtains, particles, envelope reveal) on low-end Android phones.
   - Live multi-megabyte (4–8 MB) photo cropping & PNG/JPG export time in Custom Wishes Creator.
   - Throttled 3G/4G Lighthouse LCP/INP/CLS measurements over HTTPS with HTTP/2 & Brotli/Gzip CDN compression.
   - Memory profiling during repeated photo uploads/replaces and repeated Greeting replays.
