# Shubh Greetings — Active Tab Audio Control, Wishing Form Order & Greeting Presentation Report

> **Date:** 2026-12-19
> **Repository:** `E:\Shubh Greeting\shubhgreeting-` (`master`)
> **Scope:** Implemented Page Visibility API (`visibilitychange`) active-tab pause/resume for `public/audio.mpeg`, reordered the Wishing form to the exact **Sender Name → Festival Name → Greeting Message → Update** sequence with mandatory trimmed Sender Name validation, refined Full-Screen Greeting order (artwork → message → sender → social sharing → Create Another), and verified uniqueness of all 69 festival messages. Unrelated features (fixed left sidebar, scrollable right panel, themes, festival search, upcoming festival hero, Contact Us) were preserved intact.

---

## 1. Active Tab Audio Control (`src/utils/festivalAudio.js`)

- **Audio File:** Uses the single existing file `public/audio.mpeg` (automatically copied to `build/audio.mpeg`, `459,474` bytes, served at `/audio.mpeg`).
- **Tab Visibility Handling (`Page Visibility API`):**
  - Attaches singleton `visibilitychange`, `pagehide`, and `beforeunload` listeners once on initialization.
  - **Tab hidden / browser minimized (`document.hidden === true`):** Calls `audio.pause()` and sets `pausedByVisibility = true` **without resetting `audio.currentTime`**.
  - **Tab returns (`document.hidden === false`):** If `shouldPlay && pausedByVisibility`, resumes playback from the exact paused position (`audio.play()`) without restarting from `0`.
  - **Tab closed (`pagehide` / `beforeunload`), `Create Another`, `Close X`, `Escape`, Back (`popstate`), or unmount:** Calls `stop()` (`shouldPlay = false`, `pausedByVisibility = false`, `audio.pause()`, `audio.currentTime = 0`).
  - **Single instance:** Reuses one `window.Audio` instance (`loop=true`, `preload="auto"`, `volume=0.7`, `playsinline`).
  - **Zero UI controls:** No Replay, Sound On/Off, or sound settings controls anywhere.
  - **Graceful rejection handling:** Catches rejected `play()` promises (`NotAllowedError` etc.) without uncaught errors or fake playback claims.

---

## 2. Wishing Form Field Order & Validation (`src/pages/Wishing.js`)

Exact enforced vertical order:
1. **`Your Name *`** (Hindi: `आपका नाम *`) — **Mandatory**, `required`, trims spaces, rejects empty or whitespace-only input with inline alert (`"Please enter your name."` / `"कृपया अपना नाम दर्ज करें।"`).
2. **`Select Festival *`** (Hindi: `त्योहार चुनें *`) — Grouped dropdown with all **69** Indian festivals across `National`, `Hindu`, `Sikh`, `Muslim`, `Christian`, `Jain`, `Buddhist`, and `Regional`.
3. **`Your Message`** (Hindi: `आपका संदेश`) — Auto-populates the selected festival's default message; editable textarea (`maxLength={320}`) that preserves custom edits when switching festivals, with a `"Restore festival default"` button.
4. **`Update`** button (Hindi: `अपडेट`) — Validates inline, calls `festivalAudio.start()` synchronously inside the click gesture, updates shareable URL params, and opens full-screen greeting immediately.

*(No Recipient Name field exists anywhere in the Wishing flow.)*

---

## 3. Festival Greeting Messages (`src/data/festivalCalendar.js` & `src/data/festivalMessages.js`)

- All **69** festivals have **unique** English and Hindi default messages (verified automatically by unit test: `new Set(enMsgs).size === enMsgs.length` and `new Set(hiMsgs).size === hiMsgs.length`).
- Natural, warm, culturally tailored wording covering happiness, health, success, peace, love, and togetherness.
- `getSenderSignOff` formats `"With love and best wishes, [Sender Name]"` (Hindi: `"सप्रेम शुभकामनाओं सहित, [Sender Name]"`) and omits duplication if the sender's name already appears inside the message.

---

## 4. Full-Screen Greeting Order & Shared Links (`src/components/FullScreenGreeting.js`)

Display order inside the zero-scrollbar full-screen presentation:
1. Festival artwork image & title (with full-bleed animated festival background & particles).
2. Greeting message (`.fs-message-card` — clean message text).
3. Sender's name (`.fs-sender` positioned directly beneath the message card).
4. Social sharing icon row (WhatsApp, Facebook, Instagram, Telegram, Copy Link, Native Share when supported).
5. **Create Another** button.

*(No Recipient Name, Replay, or Sound On/Off controls.)*

**Shared link format:**
```text
<ORIGIN>/wishing?festival=<FESTIVAL>&lang=<en|hi>&view=full&sender=<SENDER>[&msg=<CUSTOM_MESSAGE>]
```
Opening a shared link renders the full-screen greeting directly with the exact festival, sender name, and custom/default message (zero form flash).

---

## 5. Build & Test Results

| Check | Command | Status | Exact Result |
|---|---|---|---|
| **Unit Tests** | `CI=true npm test -- --watchAll=false src/data/festivals.test.js src/data/festivalMessages.test.js src/context/ThemeContext.test.js` | **Passed** | **3/3 suites, 14/14 tests passed** (`20.472 s`) |
| **Tab Visibility Pause/Resume Test** | Inside `festivalMessages.test.js` | **Passed** | Verified pause keeps `currentTime = 42.5`, resume replays from `42.5`, `stop()` resets to `0` & blocks resume |
| **Message Uniqueness Test** | Inside `festivalMessages.test.js` | **Passed** | All 69 English & 69 Hindi messages confirmed unique |
| **Strict Production Build** | Clear `.eslintcache` + `CI=true npm run build` | **Passed** | **`Compiled successfully.` — 0 errors, 0 warnings** (`1m 20s`) |

### Production Bundle Sizes (After Gzip)
- `build/static/js/main.d5796e8f.js`: **`111.56 kB`**
- `build/static/css/main.1f385796.css`: **`11.74 kB`**
- `build/static/js/894.c9935fd4.chunk.js` *(Wishing chunk)*: **`3.16 kB`**
- Other lazy chunks: `4.56 kB`, `1.92 kB`, `1.76 kB`, `1.45 kB`, `1.17 kB`, `582 B`

---

## 6. Remaining Browser Limitations & Manual Checks

Because this terminal environment does not run an interactive browser with speakers, please run a quick live browser test (`npm start` or `npx serve -s build`):

1. **Tab-Switch Audio Resumption:** Verify in desktop Chrome, Android Chrome, and iOS Safari — note that mobile OS browsers occasionally block automatic audio resume after returning from backgrounded apps until the next user tap (handled gracefully without throwing or adding unwanted controls).
2. **Direct Shared Links:** Chrome/Safari autoplay policies may block initial playback on a shared link opened cold with no prior click; the existing one-time silent `pointerdown` listener starts playback on the recipient's first tap.
3. **Form Validation:** Confirm clicking **Update** with empty or whitespace-only `Your Name` displays the inline error and prevents launching full screen.
4. **Live Visual Check:** Verify artwork → message → sender → share icons → **Create Another** spacing on both narrow mobile (`320px–414px`) and desktop (`1024px–1440px`) viewports.
