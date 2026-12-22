import {
  buildCelebrationShareInvite,
  buildCompactCelebrationUrl,
  decodeCelebrationCode,
  encodeCelebrationCode,
  parseCelebrationSearchParams,
} from "./celebrationLinkCodec";

test("encodes and decodes birthday & anniversary greetings preserving Hindi, emojis, and design", () => {
  const greeting = {
    occasion: "anniversary",
    senderName: "अमित",
    recipientName: "नेहा",
    relationship: "Wife",
    language: "hi",
    style: "romantic",
    backgroundId: "roses",
    animation: "hearts",
    occasionDate: "2026-12-25",
    customTitle: "हमारी प्यारी सालगिरह",
    message: "सालगिरह मुबारक हो मेरी जान! हमेशा खुश रहो। ❤️🎉",
  };

  const code = encodeCelebrationCode(greeting);
  expect(code).toMatch(/^u\./);

  const decoded = decodeCelebrationCode(code);
  expect(decoded).toEqual(
    expect.objectContaining({
      occasion: "anniversary",
      senderName: "अमित",
      recipientName: "नेहा",
      relationship: "Wife",
      language: "hi",
      style: "romantic",
      backgroundId: "roses",
      animation: "hearts",
      occasionDate: "2026-12-25",
      customTitle: "हमारी प्यारी सालगिरह",
      message: "सालगिरह मुबारक हो मेरी जान! हमेशा खुश रहो। ❤️🎉",
      isSharedGreeting: true,
      isCompact: true,
    })
  );
});

test("omits default fields to produce dramatically shorter sharing URLs than legacy query params", () => {
  const greeting = {
    occasion: "birthday",
    senderName: "Rohan",
    recipientName: "Ananya",
    relationship: "Friend",
    language: "en",
    style: "heartfelt",
    backgroundId: "birthday-balloons",
    animation: "confetti",
    message: "",
  };

  const compactUrl = buildCompactCelebrationUrl({
    origin: "https://shubh-greetings-website.greetingshubh.workers.dev",
    greeting,
  });
  const legacyUrl =
    "https://shubh-greetings-website.greetingshubh.workers.dev/celebrations?occasion=birthday&sender=Rohan&recipient=Ananya&rel=Friend&lang=en&style=heartfelt&bg=birthday-balloons&anim=confetti&view=full";

  expect(compactUrl).toContain("/celebrations?c=u.");
  expect(compactUrl).not.toContain("sender=");
  expect(compactUrl).not.toContain("recipient=");
  expect(compactUrl.length).toBeLessThan(legacyUrl.length);
});

test("supports legacy long shared URLs transparently and fails gracefully on corrupted codes", () => {
  const legacyParams = new URLSearchParams(
    "occasion=anniversary&sender=Amit&recipient=Neha&rel=Wife&lang=en&style=romantic&bg=wedding-flowers&anim=hearts&msg=Forever+yours&view=full"
  );
  const parsedLegacy = parseCelebrationSearchParams(legacyParams);
  expect(parsedLegacy).toEqual(
    expect.objectContaining({
      isSharedGreeting: true,
      isCompact: false,
      occasion: "anniversary",
      senderName: "Amit",
      recipientName: "Neha",
      relationship: "Wife",
      style: "romantic",
      animation: "hearts",
      message: "Forever yours",
    })
  );

  const badParams = new URLSearchParams("c=u.!!!invalid!!!");
  const parsedBad = parseCelebrationSearchParams(badParams);
  expect(parsedBad.isSharedGreeting).toBe(false);
  expect(parsedBad.invalidLink).toBe(true);
});

test("builds clean friendly share invite without internal routes or debug params", () => {
  const url = "https://shubh-greetings-website.greetingshubh.workers.dev/celebrations?c=u.abc";
  const invite = buildCelebrationShareInvite({
    occasionLabel: "Birthday",
    emoji: "🎂",
    recipientName: "Ananya",
    senderName: "Rohan",
    isHindi: false,
    url,
  });
  expect(invite).toContain("Rohan created a special Birthday greeting for Ananya");
  expect(invite).toContain(url);
  expect(invite).not.toContain("view=full");
  expect(invite).not.toContain("debug");
});

test("rejects arbitrary background, animation, style, language, and malformed dates in decoded payload", () => {
  const crafted = btoa(
    JSON.stringify({
      o: "birthday",
      s: "A",
      r: "B",
      b: "javascript:alert(1)",
      a: "<script>",
      st: "evil",
      l: "xx",
      d: "not-a-date",
    })
  )
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/g, "");

  const decoded = decodeCelebrationCode(`u.${crafted}`);
  expect(decoded.backgroundId).toBe("birthday-balloons");
  expect(decoded.animation).toBe("confetti");
  expect(decoded.style).toBe("heartfelt");
  expect(decoded.language).toBe("en");
  expect(decoded.occasionDate).toBe("");
});
