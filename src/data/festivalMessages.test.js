import {
  buildShareMessage,
  FESTIVAL_MESSAGES,
  getDefaultFestivalMessage,
  getSenderSignOff,
} from "./festivalMessages";
import { FESTIVAL_CALENDAR } from "./festivalCalendar";
import { festivalAudio } from "../utils/festivalAudio";

test("returns warm emoji-rich English and Hindi default messages", () => {
  expect(getDefaultFestivalMessage("Makar Sankranti", "English")).toContain("🪁");
  expect(getDefaultFestivalMessage("Diwali", "English")).toContain("Happy Diwali!");
  expect(getDefaultFestivalMessage("Holi", "English")).toContain("colours of happiness");
  expect(getDefaultFestivalMessage("Raksha Bandhan", "English")).toContain("Happy Raksha Bandhan!");
  expect(getDefaultFestivalMessage("Christmas", "English")).toContain("Merry Christmas!");
  expect(getDefaultFestivalMessage("Eid", "English")).toContain("Eid Mubarak!");
  expect(getDefaultFestivalMessage("Diwali", "Hindi")).toContain("शुभ दिवाली");
  expect(getDefaultFestivalMessage("Makar Sankranti", "Hindi")).toContain("मकर संक्रांति");
});

test("every festival has a centralized, unique, emoji-rich English and Hindi message within URL limit", () => {
  expect(Object.keys(FESTIVAL_MESSAGES).length).toBe(FESTIVAL_CALENDAR.length);

  const enMsgs = [];
  const hiMsgs = [];
  const emojiRegex = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{1F1E6}-\u{1F1FF}]/u;

  for (const fest of FESTIVAL_CALENDAR) {
    expect(FESTIVAL_MESSAGES[fest.id]).toBeDefined();
    const en = getDefaultFestivalMessage(fest.id, "English").trim();
    const hi = getDefaultFestivalMessage(fest.id, "Hindi").trim();

    expect(en.length).toBeGreaterThan(40);
    expect(hi.length).toBeGreaterThan(40);
    expect(Array.from(en).length).toBeLessThanOrEqual(420);
    expect(Array.from(hi).length).toBeLessThanOrEqual(420);
    expect(emojiRegex.test(en)).toBe(true);
    expect(emojiRegex.test(hi)).toBe(true);

    enMsgs.push(en);
    hiMsgs.push(hi);
  }

  expect(new Set(enMsgs).size).toBe(enMsgs.length);
  expect(new Set(hiMsgs).size).toBe(hiMsgs.length);
});

test("preserves line breaks and emojis in share messages and URLSearchParams round-trip", () => {
  const custom = "May your home shine bright! 🪔✨\nStay blessed and smiling always. ❤️";
  const params = new URLSearchParams();
  params.set("festival", "Diwali");
  params.set("lang", "en");
  params.set("sender", "Rajesh");
  params.set("msg", custom);

  const decoded = new URLSearchParams(params.toString());
  expect(decoded.get("msg")).toBe(custom);

  const shared = buildShareMessage({
    message: decoded.get("msg"),
    senderName: decoded.get("sender"),
    isHindi: false,
    url: `https://example.com/wishing?${params.toString()}`,
  });
  expect(shared).toContain(custom);
  expect(shared).toContain("With love and best wishes, Rajesh");
});

test("formats sender sign-off cleanly without duplicates", () => {
  expect(
    getSenderSignOff({
      message: "Happy Diwali!",
      senderName: "Rajesh",
      isHindi: false,
    })
  ).toBe("With love and best wishes, Rajesh");

  expect(
    getSenderSignOff({
      message: "Happy Diwali from Rajesh!",
      senderName: "Rajesh",
      isHindi: false,
    })
  ).toBe("");

  expect(
    getSenderSignOff({
      message: "Happy Diwali!",
      senderName: "   ",
      isHindi: false,
    })
  ).toBe("");
});

test("builds share message with sender name and link", () => {
  const withSender = buildShareMessage({
    message: "Happy Diwali!",
    senderName: "Rajesh",
    url: "https://example.com/wishing?festival=Diwali&sender=Rajesh&view=full",
  });
  expect(withSender).toContain("With love and best wishes, Rajesh");
  expect(withSender).toContain("sender=Rajesh");
});

test("pauses on hidden tab preserving currentTime, resumes when visible, resets on stop", () => {
  const mockAudio = {
    paused: false,
    ended: false,
    currentTime: 42.5,
    pause: jest.fn(function () {
      this.paused = true;
    }),
    play: jest.fn(function () {
      this.paused = false;
      return Promise.resolve();
    }),
  };

  festivalAudio.audio = mockAudio;
  festivalAudio.shouldPlay = true;
  festivalAudio.pausedByVisibility = false;

  // Hide tab -> pauses WITHOUT resetting currentTime
  Object.defineProperty(document, "hidden", { configurable: true, value: true });
  festivalAudio.handleVisibilityChange();
  expect(mockAudio.pause).toHaveBeenCalledTimes(1);
  expect(mockAudio.currentTime).toBe(42.5);
  expect(festivalAudio.pausedByVisibility).toBe(true);

  // Return to tab -> resumes from 42.5
  Object.defineProperty(document, "hidden", { configurable: true, value: false });
  festivalAudio.handleVisibilityChange();
  expect(mockAudio.play).toHaveBeenCalledTimes(1);
  expect(mockAudio.currentTime).toBe(42.5);

  // Stop (Create Another / exit) -> resets to 0 and prevents resume
  festivalAudio.stop();
  expect(mockAudio.currentTime).toBe(0);
  expect(festivalAudio.shouldPlay).toBe(false);

  // Clean up test mock
  festivalAudio.audio = null;
});

test("singleton audio controller uses /audio.mpeg", () => {
  expect(festivalAudio.getAudioSrc()).toMatch(/\/audio\.mpeg$/);
});

test("start({ fromStart: true }) resets currentTime to 0 and calls play once", async () => {
  const mockAudio = {
    paused: false,
    ended: false,
    currentTime: 27.3,
    play: jest.fn(() => Promise.resolve()),
    pause: jest.fn(),
  };

  Object.defineProperty(document, "hidden", { configurable: true, value: false });
  festivalAudio.audio = mockAudio;
  const result = await festivalAudio.start({ fromStart: true });

  expect(result.status).toBe("playing");
  expect(mockAudio.currentTime).toBe(0);
  expect(mockAudio.play).toHaveBeenCalledTimes(1);

  festivalAudio.stop();
  festivalAudio.audio = null;
});

test("pauses on window blur preserving currentTime and resumes on focus only if user enabled", () => {
  const mockAudio = {
    paused: false,
    ended: false,
    currentTime: 18.7,
    pause: jest.fn(function () {
      this.paused = true;
    }),
    play: jest.fn(function () {
      this.paused = false;
      return Promise.resolve();
    }),
  };

  Object.defineProperty(document, "hidden", { configurable: true, value: false });
  festivalAudio.audio = mockAudio;
  festivalAudio.userEnabled = true;
  festivalAudio.shouldPlay = true;
  festivalAudio.pausedByVisibility = false;

  festivalAudio.handleWindowBlur();
  expect(mockAudio.pause).toHaveBeenCalledTimes(1);
  expect(mockAudio.currentTime).toBe(18.7);
  expect(festivalAudio.getState().pausedByInactivity).toBe(true);

  festivalAudio.handleWindowFocus();
  expect(mockAudio.play).toHaveBeenCalledTimes(1);
  expect(mockAudio.currentTime).toBe(18.7);

  // If user never enabled music, focus MUST NOT auto-start playback
  festivalAudio.stop();
  mockAudio.play.mockClear();
  festivalAudio.handleWindowFocus();
  expect(mockAudio.play).not.toHaveBeenCalled();

  festivalAudio.audio = null;
});
