import React from "react";
import { act, fireEvent, render, screen } from "@testing-library/react";

jest.mock(
  "react-router-dom",
  () => ({
    useNavigate: () => jest.fn(),
  }),
  { virtual: true }
);

import { PreferencesProvider } from "../context/PreferencesContext";
import { PREFERENCES_STORAGE_KEY } from "../data/preferencesConfig";
import { festivalAudio } from "../utils/festivalAudio";
import { decodeWishCode } from "../utils/wishLinkCodec";
import FullScreenGreeting, { GREETING_STAGES } from "./FullScreenGreeting";

function renderGreeting(props, { country = "IN", nowIso = "2026-12-20T04:00:00Z" } = {}) {
  jest.useFakeTimers();
  jest.setSystemTime(new Date(nowIso));
  window.localStorage.setItem(
    PREFERENCES_STORAGE_KEY,
    JSON.stringify({
      language: props.language === "Hindi" ? "hi" : "en",
      country,
      hasCompletedOnboarding: true,
    })
  );

  return render(
    <PreferencesProvider>
      <FullScreenGreeting
        isOpen
        showCloseButton={false}
        onCreateAnother={jest.fn()}
        {...props}
      />
    </PreferencesProvider>
  );
}

function advanceTimersStep(ms) {
  act(() => {
    jest.advanceTimersByTime(ms);
  });
}

function advanceToFinalGreeting() {
  const revealBtn = screen.getByRole("button", { name: /click to open|देखने के लिए क्लिक करें/i });
  fireEvent.click(revealBtn);
  // HIDE_INITIAL_TEXT (950)
  advanceTimersStep(960);
  // COUNTDOWN_3_2_1: 3 (1250) -> 2 (1250) -> 1 (1250)
  advanceTimersStep(1260);
  advanceTimersStep(1260);
  advanceTimersStep(1260);
  // CLOSED_CURTAINS (720) -> CURTAINS_OPENING (2500)
  advanceTimersStep(730);
  advanceTimersStep(2520);
  // MESSAGE_COVER_APPEARS (1080) -> ENVELOPE_OPENING (1220)
  // -> MESSAGE_CARD_EMERGES (1420) -> MESSAGE_CARD_EXPANDS (1400) -> FINAL_FESTIVAL_GREETING
  advanceTimersStep(1100);
  advanceTimersStep(1240);
  advanceTimersStep(1440);
  advanceTimersStep(1420);
}

function openRevealStage(props, options) {
  const utils = renderGreeting(props, options);
  advanceToFinalGreeting();
  return utils;
}

afterEach(() => {
  jest.useRealTimers();
  jest.restoreAllMocks();
  window.localStorage.clear();
  festivalAudio.stop();
  delete window.matchMedia;
});

test("executes exact strict sequence without skipping or overlapping any stage", () => {
  const unlockSpy = jest
    .spyOn(festivalAudio, "unlock")
    .mockResolvedValue({ status: "unlocked" });
  const startSpy = jest
    .spyOn(festivalAudio, "start")
    .mockResolvedValue({ status: "playing" });
  const customMsg = "May your life glow with peace, prosperity, and endless happiness.";

  renderGreeting({
    festivalKey: "Diwali",
    senderName: "Aarav",
    customMessage: customMsg,
    language: "English",
  });

  const dialog = screen.getByRole("dialog");

  // Stage 1: INITIAL_SCREEN (no curtains, no countdown, no greeting message, no music)
  expect(dialog).toHaveAttribute("data-stage", GREETING_STAGES.INITIAL_SCREEN);
  expect(dialog.querySelector(".fs-curtain-stage")).not.toBeInTheDocument();
  expect(dialog.querySelector(".fs-countdown-panel")).not.toBeInTheDocument();
  expect(screen.queryByText(customMsg)).not.toBeInTheDocument();
  expect(screen.getByText("Aarav")).toBeInTheDocument();
  expect(unlockSpy).not.toHaveBeenCalled();
  expect(startSpy).not.toHaveBeenCalled();

  // Click opening CTA (double-click guarded!) -> unlocks audio silently, enters HIDE_INITIAL_TEXT
  const cta = screen.getByRole("button", { name: /click to open/i });
  fireEvent.click(cta);
  fireEvent.click(cta);
  expect(unlockSpy).toHaveBeenCalledTimes(1);
  expect(startSpy).not.toHaveBeenCalled();
  expect(dialog).toHaveAttribute("data-stage", GREETING_STAGES.HIDE_INITIAL_TEXT);
  expect(dialog.querySelector(".fs-intro-panel")).toHaveClass("is-leaving");
  expect(dialog.querySelector(".fs-countdown-panel")).not.toBeInTheDocument();
  expect(dialog.querySelector(".fs-curtain-stage")).not.toBeInTheDocument();

  // Stage 3: COUNTDOWN_3_2_1 (3 -> 2 -> 1), still no curtains or audible music
  advanceTimersStep(960);
  expect(dialog).toHaveAttribute("data-stage", GREETING_STAGES.COUNTDOWN_3_2_1);
  expect(screen.getByText("3")).toBeInTheDocument();
  expect(dialog.querySelector(".fs-countdown-backdrop")).toBeInTheDocument();
  expect(dialog.querySelectorAll(".fs-countdown-spark")).toHaveLength(8);
  expect(dialog.querySelectorAll(".fs-countdown-dot")).toHaveLength(3);
  expect(dialog.querySelector(".fs-curtain-stage")).not.toBeInTheDocument();
  expect(startSpy).not.toHaveBeenCalled();

  advanceTimersStep(1260);
  expect(screen.getByText("2")).toBeInTheDocument();
  expect(startSpy).not.toHaveBeenCalled();

  advanceTimersStep(1260);
  expect(screen.getByText("1")).toBeInTheDocument();
  expect(startSpy).not.toHaveBeenCalled();

  // Stage 4a: CLOSED_CURTAINS (countdown completely gone before curtains appear)
  advanceTimersStep(1260);
  expect(dialog).toHaveAttribute("data-stage", GREETING_STAGES.CLOSED_CURTAINS);
  expect(dialog.querySelector(".fs-countdown-panel")).not.toBeInTheDocument();
  expect(dialog.querySelector(".fs-curtain-left")).not.toHaveClass("open");
  expect(dialog.querySelector(".fs-curtain-right")).not.toHaveClass("open");
  expect(startSpy).not.toHaveBeenCalled();

  // Stage 4b: CURTAINS_OPENING -> music starts ONCE + both curtains open
  advanceTimersStep(730);
  expect(dialog).toHaveAttribute("data-stage", GREETING_STAGES.CURTAINS_OPENING);
  expect(startSpy).toHaveBeenCalledTimes(1);
  expect(startSpy).toHaveBeenCalledWith({ fromStart: true });
  expect(dialog.querySelector(".fs-curtain-left")).toHaveClass("open");
  expect(dialog.querySelector(".fs-curtain-right")).toHaveClass("open");
  expect(dialog.querySelector(".fs-golden-burst")).toBeInTheDocument();
  expect(dialog.querySelector(".fs-envelope-panel")).not.toBeInTheDocument();

  // Stage 5a: MESSAGE_COVER_APPEARS (closed glowing envelope after curtains open)
  advanceTimersStep(2520);
  expect(dialog).toHaveAttribute("data-stage", GREETING_STAGES.MESSAGE_COVER_APPEARS);
  expect(dialog.querySelector(".fs-curtain-stage")).not.toBeInTheDocument();
  expect(dialog.querySelector(".fs-envelope-panel")).toHaveAttribute("data-envelope-phase", "enter");

  // Stage 5b: ENVELOPE_OPENING
  advanceTimersStep(1100);
  expect(dialog).toHaveAttribute("data-stage", GREETING_STAGES.ENVELOPE_OPENING);
  expect(dialog.querySelector(".fs-envelope-panel")).toHaveAttribute("data-envelope-phase", "open");

  // Stage 5c: MESSAGE_CARD_EMERGES
  advanceTimersStep(1240);
  expect(dialog).toHaveAttribute("data-stage", GREETING_STAGES.MESSAGE_CARD_EMERGES);
  expect(dialog.querySelector(".fs-envelope-panel")).toHaveAttribute("data-envelope-phase", "emerge");

  // Stage 5d: MESSAGE_CARD_EXPANDS
  advanceTimersStep(1440);
  expect(dialog).toHaveAttribute("data-stage", GREETING_STAGES.MESSAGE_CARD_EXPANDS);
  expect(dialog.querySelector(".fs-envelope-panel")).toHaveAttribute("data-envelope-phase", "expand");

  // Stage 6: FINAL_FESTIVAL_GREETING
  advanceTimersStep(1420);
  expect(dialog).toHaveAttribute("data-stage", GREETING_STAGES.FINAL_FESTIVAL_GREETING);
  expect(screen.getByRole("heading", { name: /Happy Diwali/i })).toBeInTheDocument();
  expect(screen.getByText(customMsg)).toBeInTheDocument();
  expect(screen.getByText("Aarav")).toBeInTheDocument();
  expect(screen.getByRole("link", { name: /Share on WhatsApp/i })).toBeInTheDocument();
  expect(screen.getByRole("link", { name: /Share on Facebook/i })).toBeInTheDocument();
  expect(screen.getByRole("button", { name: /Share on Instagram/i })).toBeInTheDocument();
  expect(screen.getByRole("link", { name: /Share on Telegram/i })).toBeInTheDocument();
  expect(screen.getByRole("button", { name: /Copy greeting link/i })).toBeInTheDocument();
  expect(screen.getByRole("button", { name: /Create Another/i })).toBeInTheDocument();
  expect(screen.queryByRole("button", { name: /replay|mute|sound/i })).not.toBeInTheDocument();
});

test("displays exact Hindi opening CTA text and preserves Hindi shared link", () => {
  jest.spyOn(festivalAudio, "unlock").mockResolvedValue({ status: "unlocked" });
  jest.spyOn(festivalAudio, "start").mockResolvedValue({ status: "playing" });

  renderGreeting({
    festivalKey: "Diwali",
    senderName: "राजेश",
    customMessage: "आप सभी को दीपावली की हार्दिक शुभकामनाएँ!",
    language: "Hindi",
  });

  expect(
    screen.getByRole("button", { name: "✨ देखने के लिए क्लिक करें ✨" })
  ).toBeInTheDocument();

  advanceToFinalGreeting();

  expect(screen.getByRole("heading", { name: /शुभ दिवाली/i })).toBeInTheDocument();
  expect(screen.getByText("राजेश")).toBeInTheDocument();
  const waHref = screen.getByRole("link", { name: /Share on WhatsApp/i }).getAttribute("href");
  const waText = decodeURIComponent(waHref.split("?text=")[1]);
  expect(waText).toContain("/wishing?g=u.");
  expect(waText).not.toContain("sender=");
  const code = waText.match(/\?g=([A-Za-z0-9._-]+)/)[1];
  const decoded = decodeWishCode(code);
  expect(decoded).toEqual(
    expect.objectContaining({
      festival: "Diwali",
      language: "Hindi",
      senderName: "राजेश",
      message: "आप सभी को दीपावली की हार्दिक शुभकामनाएँ!",
    })
  );
});

test("Create Another stops music and resets back to INITIAL_SCREEN", () => {
  jest.spyOn(festivalAudio, "unlock").mockResolvedValue({ status: "unlocked" });
  jest.spyOn(festivalAudio, "start").mockResolvedValue({ status: "playing" });
  const onCreateAnother = jest.fn();
  const stopSpy = jest.spyOn(festivalAudio, "stop");

  renderGreeting({
    festivalKey: "Holi",
    senderName: "Neha",
    onCreateAnother,
  });
  advanceToFinalGreeting();

  stopSpy.mockClear();
  fireEvent.click(screen.getByRole("button", { name: /Create Another/i }));
  expect(stopSpy).toHaveBeenCalledTimes(1);
  expect(onCreateAnother).toHaveBeenCalledTimes(1);
  expect(screen.getByRole("dialog")).toHaveAttribute("data-stage", GREETING_STAGES.INITIAL_SCREEN);
});

test("respects prefers-reduced-motion while preserving every stage in exact order", () => {
  window.matchMedia = jest.fn().mockImplementation((query) => ({
    matches: query === "(prefers-reduced-motion: reduce)",
    media: query,
    addListener: jest.fn(),
    removeListener: jest.fn(),
    addEventListener: jest.fn(),
    removeEventListener: jest.fn(),
    dispatchEvent: jest.fn(),
  }));
  const unlockSpy = jest
    .spyOn(festivalAudio, "unlock")
    .mockResolvedValue({ status: "unlocked" });
  const startSpy = jest
    .spyOn(festivalAudio, "start")
    .mockResolvedValue({ status: "playing" });

  renderGreeting({
    festivalKey: "Diwali",
    senderName: "Rohan",
    language: "English",
  });

  const dialog = screen.getByRole("dialog");
  expect(dialog).toHaveClass("is-reduced-motion");

  fireEvent.click(screen.getByRole("button", { name: /click to open/i }));
  expect(unlockSpy).toHaveBeenCalledTimes(1);
  expect(dialog).toHaveAttribute("data-stage", GREETING_STAGES.HIDE_INITIAL_TEXT);

  advanceTimersStep(460);
  expect(dialog).toHaveAttribute("data-stage", GREETING_STAGES.COUNTDOWN_3_2_1);

  advanceTimersStep(610);
  advanceTimersStep(610);
  advanceTimersStep(610);
  expect(dialog).toHaveAttribute("data-stage", GREETING_STAGES.CLOSED_CURTAINS);

  advanceTimersStep(370);
  expect(dialog).toHaveAttribute("data-stage", GREETING_STAGES.CURTAINS_OPENING);
  expect(startSpy).toHaveBeenCalledTimes(1);

  advanceTimersStep(490);
  expect(dialog).toHaveAttribute("data-stage", GREETING_STAGES.MESSAGE_COVER_APPEARS);

  advanceTimersStep(430);
  expect(dialog).toHaveAttribute("data-stage", GREETING_STAGES.ENVELOPE_OPENING);

  advanceTimersStep(410);
  expect(dialog).toHaveAttribute("data-stage", GREETING_STAGES.MESSAGE_CARD_EMERGES);

  advanceTimersStep(430);
  expect(dialog).toHaveAttribute("data-stage", GREETING_STAGES.MESSAGE_CARD_EXPANDS);

  advanceTimersStep(430);
  expect(dialog).toHaveAttribute("data-stage", GREETING_STAGES.FINAL_FESTIVAL_GREETING);
  expect(screen.getByRole("heading", { name: /Happy Diwali/i })).toBeInTheDocument();
});

test("displays live countdown (d/h/m/s) for future festival and ticks every second", () => {
  const { unmount } = openRevealStage(
    {
      festivalKey: "Christmas",
      senderName: "Raj",
      language: "English",
    },
    { country: "IN", nowIso: "2026-12-20T04:00:00Z" }
  );

  const timer = screen.getByRole("timer");
  expect(timer).toBeInTheDocument();
  const initialLabel = timer.getAttribute("aria-label");
  expect(initialLabel).toMatch(/4 days/i);

  advanceTimersStep(2000);
  const nextLabel = screen.getByRole("timer").getAttribute("aria-label");
  expect(nextLabel).not.toBe(initialLabel);

  const clearSpy = jest.spyOn(window, "clearInterval");
  unmount();
  expect(clearSpy).toHaveBeenCalled();
  clearSpy.mockRestore();
});

test("displays Happy [Festival Name]! when the selected festival is today", () => {
  openRevealStage(
    {
      festivalKey: "Christmas",
      senderName: "Asha",
      language: "English",
    },
    { country: "IN", nowIso: "2026-12-25T06:00:00Z" }
  );

  expect(screen.getByText(/🎉 Happy Christmas!/i)).toBeInTheDocument();
});

test("rolls over automatically to next year when this year's festival has passed", () => {
  openRevealStage(
    {
      festivalKey: "Christmas",
      senderName: "Asha",
      language: "English",
    },
    { country: "IN", nowIso: "2026-12-26T06:00:00Z" }
  );

  const timer = screen.getByRole("timer");
  expect(timer).toBeInTheDocument();
  expect(screen.getByText(/25 December 2027/i)).toBeInTheDocument();
});

test("shows Provisional badge clearly for lunar-calendar festivals (Eid al-Fitr)", () => {
  openRevealStage(
    {
      festivalKey: "Eid al-Fitr",
      senderName: "Zoya",
      language: "English",
    },
    { country: "IN", nowIso: "2026-12-20T04:00:00Z" }
  );

  expect(screen.getByRole("timer")).toBeInTheDocument();
  expect(screen.getByText(/Provisional/i)).toBeInTheDocument();
});

test("respects selected country timezone (US Thanksgiving)", () => {
  openRevealStage(
    {
      festivalKey: "Thanksgiving (USA)",
      senderName: "Sam",
      language: "English",
    },
    { country: "US", nowIso: "2026-12-20T04:00:00Z" }
  );

  expect(screen.getByRole("timer")).toBeInTheDocument();
  expect(screen.getByText(/25 November 2027/i)).toBeInTheDocument();
});

test("does NOT display countdown for Birthday or Anniversary wishes", () => {
  const bday = openRevealStage({
    festivalKey: "Birthday",
    senderName: "Priya",
    language: "English",
  });
  expect(screen.queryByRole("timer")).not.toBeInTheDocument();
  expect(screen.queryByText(/🎉 Happy Birthday!/i)).not.toBeInTheDocument();
  bday.unmount();

  openRevealStage({
    festivalKey: "Anniversary",
    senderName: "Priya",
    language: "English",
  });
  expect(screen.queryByRole("timer")).not.toBeInTheDocument();
  expect(screen.queryByText(/🎉 Happy Anniversary!/i)).not.toBeInTheDocument();
});
