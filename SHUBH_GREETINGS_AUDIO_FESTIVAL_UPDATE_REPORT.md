# Shubh Greetings — Audio Fix, Name Field Removal, Dynamic Upcoming Festival & Expanded Indian Events Report

> **Date:** 2026-12-19
> **Repository:** `E:\Shubh Greeting\shubhgreeting-` (`master`)
> **Scope:** Hardened audio playback controller, removed Recipient/Sender Name fields completely from the Wishing flow, built a centralized `Asia/Kolkata` date-aware Indian Festival Calendar (**69 unique entries** across 8 categories), upgraded Home to dynamically showcase the next upcoming festival, and added instant search + 9 category filters to Events. Existing vertical Home → Events → Contact layout, themes, social sharing, and Contact Us functionality were preserved intact.

---

## 1. Root Cause of the Audio Problem

1. **Primary Root Cause — Missing Audio File:** A full recursive workspace search (`*.mpeg`, `*.mp3`, `*.wav`, `*.ogg`, `*.m4a` excluding `node_modules`) confirmed that **`public/static/audio.mpeg` does NOT exist** anywhere in `E:\Shubh Greeting\shubhgreeting-` (nor does `public/static/` or `public/audio.mpeg`). Without the actual file on disk, the browser receives HTTP 404 when attempting playback.
2. **Secondary Timing Bug Fixed:** In `Wishing.js`, `festivalAudio.start()` previously ran *after* `setSearchParams(...)`, and `FullScreenGreeting.js` previously had a `useEffect` cleanup that stopped playback during React 19 `StrictMode` double-mounts in development.

*(Per instructions, **no replacement or fake audio file was created**.)*

---

## 2. Exact Audio Fix & File Path

- **Expected File Path (save your song here):**
  ```text
  E:\Shubh Greeting\shubhgreeting-\public\static\audio.mpeg
  ```
  *(Served at `/static/audio.mpeg` in Create React App; `src/utils/festivalAudio.js` also falls back to `/audio.mpeg` if placed at `public/audio.mpeg`.)*
- **Fixes Applied in `src/utils/festivalAudio.js`:**
  - Single persistent HTML5 `Audio` instance (`loop=true`, `preload="auto"`, `volume=0.7`, `playsinline`) — zero overlapping playback instances and zero repeated downloads.
  - `festivalAudio.start()` is now invoked **synchronously at the very start** of the **Update** button click handler in `src/pages/Wishing.js`, before `setSearchParams` or `setFullScreenOpen`, preserving browser user-gesture permission.
  - Does not restart if already playing (`!audio.paused && !audio.ended`).
  - Stops cleanly (`pause()` + `currentTime = 0`) on **Create Another**, **Close `X`**, `Escape`, browser Back (`popstate`), or page unmount.
  - Zero Replay, Sound On/Off, or sound settings UI anywhere.
  - Logs explicit `[Shubh Greetings Audio]` console errors if the file is missing or playback is rejected (never silently pretends audio is playing).
  - Returns honest status: `playing`, `blocked`, `error`, or `unsupported`.

---

## 3. Recipient & Sender Name Removal Details

Completely removed **Recipient Name** and **Sender Name** from:
- **`src/pages/Wishing.js`:** Removed both `<input>` fields, `name`/`recipient` state, validation rules, required checks, display placeholders, and `name`/`recipient` URL query parameters. Primary button label updated to **Update** (Hindi: **अपडेट**).
- **`src/components/FullScreenGreeting.js`:** Removed `senderName`, `recipientName`, salutation (`Dear ...`), sign-off (`With love, ...`), and related URL/share-message dependencies.
- **`src/data/festivalMessages.js`:** Simplified to `getDefaultFestivalMessage(festivalKey, language)` and `buildShareMessage({ message, url })`.
- **Shared Link Format:**
  ```text
  <ORIGIN>/wishing?festival=<FESTIVAL_NAME>&lang=<en|hi>&view=full[&msg=<CUSTOM_MESSAGE>]
  ```
  Opening a shared link renders **directly in full screen** with the selected festival and exact message (no form flash, no names required).

---

## 4. Festivals Added (69 Unique Entries, 62 Local SVG Artworks)

Created centralized data module `src/data/festivalCalendar.js` with verified 2026–2027 dates, bilingual English/Hindi names & messages, regional aliases, search keywords, and **provisional** markers on lunar/moon-sighting-dependent dates:

- **National (5):** New Year's Day, Republic Day, Independence Day, Gandhi Jayanti, Children's Day.
- **Hindu (33+):** Lohri, Makar Sankranti, Pongal, Basant Panchami, Maha Shivratri, Holika Dahan, Holi, Chaitra Navratri, Gudi Padwa, Ugadi, Cheti Chand, Ram Navami, Hanuman Jayanti, Akshaya Tritiya, Ganga Dussehra, Rath Yatra, Guru Purnima, Nag Panchami, Raksha Bandhan, Janmashtami, Hartalika Teej, Ganesh Chaturthi, Onam, Navratri, Durga Puja, Dussehra / Vijayadashami, Karwa Chauth, Dhanteras, Choti Diwali, Diwali, Govardhan Puja *(aliases: Annakut, Balipratipada, Padwa)*, Bhai Dooj, Chhath Puja, Tulsi Vivah, Dev Diwali.
- **Sikh (4):** Guru Gobind Singh Jayanti, Hola Mohalla, Baisakhi, Guru Nanak Jayanti.
- **Muslim (4, provisional moon-sighting):** Eid al-Fitr, Eid al-Adha, Muharram, Milad-un-Nabi.
- **Christian (3):** Christmas, Good Friday, Easter.
- **Jain (3):** Mahavir Jayanti, Paryushan, Samvatsari.
- **Buddhist (1):** Buddha Purnima.
- **Regional & Preserved Special Occasions (14):** Rajasthan Foundation Day, Gangaur, Bihu, Vishu, Thrissur Pooram, Teej, Mysuru Dasara, Hornbill Festival, plus preserved Valentine's Day, Mother's Day, Father's Day, Friendship Day, Birthday, and Anniversary.

Generated **27 new crisp local festival SVG artworks** (total **62 SVG files** under `public/assets/festivals/<slug>/card.svg`).

---

## 5. How Automatic Upcoming-Festival Selection Works

Implemented inside `src/data/festivalCalendar.js` using **`Asia/Kolkata` timezone**:
- `getTodayInIndia(referenceDate)` formats the current date in `Asia/Kolkata` as `YYYY-MM-DD`.
- `getNextOccurrence(festival, referenceDate)`:
  - Reads year-specific `datesByYear` (verified 2026/2027 dates) and fixed Gregorian `fixedMonthDay` values (rolling automatically to the next year when passed).
  - Returns `countdown: "Today"` (`isToday: true`) when the festival matches today's date in India.
  - Never returns an expired date as upcoming.
  - Returns `"Date to be announced"` (`TBA`) cleanly if a variable lunar festival has no date configured for future years — **never invents dates**.
- `getNextUpcomingFestival()` returns the nearest valid upcoming festival (prioritizing `"Today"`).
- `src/pages/HomePage.js` renders this dynamically inside the Hero section with its name, formatted date, countdown badge, category, provisional badge (if applicable), **`Create Greeting`** button (links to `/wishing?festival=...`), and **`Preview Full Screen`** button.

---

## 6. How Event Search & Category Filters Work

Updated `src/components/sections/EventsSection.js` (used both vertically on `/` and standalone on `/events`):
- **Instant Search Bar:** Searches across `name`, `nameHi`, `aliases` (e.g., *Rakhi*, *Deepavali*, *Pujo*, *Bakrid*, *Gurpurab*, *Vesak*, *Uttarayan*), `category`, `region`, `description`, and `keywords`. Includes a **clear-search `X` button** and live result counter (`Showing X of 69 festivals`).
- **9 Category Filters (combined with search):** `All Events`, `Hindu`, `Sikh`, `Muslim`, `Christian`, `Jain`, `Buddhist`, `National`, `Regional`.
- **Empty State:** Shows a clean `"No events found"` card with a **Show All Events** reset button.
- **Event Cards:** Display festival artwork, festival name (EN + HI), formatted Indian date, countdown pill, provisional note (where lunar/moon-sighting applies), category badge, region, short description, click-for-full-screen preview, and **Create Greeting** button.

---

## 7. Tests & Build Actually Executed

| Check | Command | Status | Exact Result |
|---|---|---|---|
| **Unit Tests** | `CI=true npm test -- --watchAll=false src/data/festivals.test.js src/data/festivalMessages.test.js src/context/ThemeContext.test.js` | **Passed** | **3/3 suites, 11/11 tests passed** (`36.941 s`) |
| **Unique IDs & Artwork Check** | Inside `festivals.test.js` | **Passed** | All 69 IDs unique; all 69 entries point to existing SVG files in `public/` |
| **Asia/Kolkata Rollover Tests** | Inside `festivals.test.js` | **Passed** | Verified Future (`2026-12-19` → Christmas `In 6 days`), Today (`2026-12-25` → Christmas `Today`), and Passed (`2026-12-26` → rolls to New Year's Day `2027-01-01`) |
| **Search & Filter Tests** | Inside `festivals.test.js` | **Passed** | Verified `Deepavali`, `Rakhi`, `Bakrid` (Muslim), `Gurpurab` (Sikh), `Vesak` (Buddhist), and zero-results empty search |
| **Name-Free Wishing & Audio Src** | Inside `festivalMessages.test.js` | **Passed** | Verified warm default EN/HI messages, name-free share text, and `/static/audio.mpeg` path |
| **Strict Production Build** | Clear `.eslintcache` + `CI=true npm run build` | **Passed** | **`Compiled successfully.` — 0 errors, 0 warnings** (`1m 50s`) |

### Production Bundle Sizes (After Gzip)
- `build/static/js/main.ce8062df.js`: **`116.46 kB`** *(still **-13.41 kB / -10.3%** smaller than original `129.87 kB` baseline!)*
- `build/static/css/main.7e2054f7.css`: **`10.77 kB`**
- `build/static/js/894.6eaf5812.chunk.js` *(Wishing route)*: **`2.91 kB`** (**-490 B** smaller!)
- Remaining lazy chunks: `1.76 kB`, `1.45 kB`, `1.17 kB`, `582 B`, `456 B`, `439 B`

---

## 8. Remaining Limitations & Unverified Items

1. **Missing `public/static/audio.mpeg` file:** Save your actual song file to `E:\Shubh Greeting\shubhgreeting-\public\static\audio.mpeg` (and rebuild for production) to verify live audible playback. Live audio/autoplay behavior could not be verified in this terminal without the file and browser audio hardware.
2. **Future lunar festival dates (2028+):** Lunar/moon-sighting festivals currently contain verified 2027 schedules and display `"Date to be announced"` once passed until 2028+ dates are added to `datesByYear` in `src/data/festivalCalendar.js`.
3. **Browser-specific autoplay limits:** Direct shared links opened without a prior user click may be blocked by Chrome/iOS Safari autoplay rules; the existing silent one-time `pointerdown` fallback unlocks playback on the recipient's first tap without adding unwanted sound buttons.
4. **Legacy `App.test.js`:** Remains blocked by the pre-existing CRA 5 Jest 27 vs `react-router-dom@7.9.3` ESM `exports` issue.
5. **Interactive visual browser QA:** Visually verify all 8 themes, responsive breakpoints (320px–1440px), smooth scrolling, search input typing, and live audio after placing `audio.mpeg`.
