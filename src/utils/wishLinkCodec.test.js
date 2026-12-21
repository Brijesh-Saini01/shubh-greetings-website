import {
  buildCompactWishUrl,
  buildFriendlyShareInvite,
  decodeWishCode,
  decodeWishCodeAsync,
  encodeWishCode,
  encodeWishCodeAsync,
  parseWishSearchParams,
} from "./wishLinkCodec";
import { getDefaultFestivalMessage } from "../data/festivalMessages";

test("encodes default-message wishes into compact URLs without exposing message param", () => {
  const defaultMsg = getDefaultFestivalMessage("Makar Sankranti", "English");
  const compactUrl = buildCompactWishUrl({
    origin: "https://shubhgreetings.example",
    festivalKey: "Makar Sankranti",
    language: "English",
    senderName: "kld",
    customMessage: defaultMsg,
  });
  const oldLongUrl = `https://shubhgreetings.example/wishing?festival=Makar+Sankranti&lang=en&view=full&sender=kld&msg=${encodeURIComponent(
    defaultMsg
  )}`;

  expect(compactUrl).toMatch(/^https:\/\/shubhgreetings\.example\/wishing\?g=u\.[A-Za-z0-9\-_]+$/);
  expect(compactUrl.length).toBeLessThan(oldLongUrl.length / 2);
  expect(compactUrl).not.toContain("festival=");
  expect(compactUrl).not.toContain("sender=");
  expect(compactUrl).not.toContain("msg=");

  const code = new URL(compactUrl).searchParams.get("g");
  expect(decodeWishCode(code)).toEqual({
    festival: "Makar Sankranti",
    senderName: "kld",
    message: "",
    language: "English",
    isSharedGreeting: true,
    isCompact: true,
  });
});

test("round-trips Hindi Devanagari text, emojis, line breaks, and special characters losslessly", async () => {
  const custom = "प्रिय मित्र,\nदीपावली की शुभकामनाएँ! 🪔✨🎆\nQuotes: \"Joy\" & 'Love' #1? 100%";
  const code = encodeWishCode({
    festivalKey: "Diwali",
    language: "Hindi",
    senderName: "राजेश शर्मा 🙏",
    customMessage: custom,
  });

  const decoded = decodeWishCode(code);
  expect(decoded).toEqual({
    festival: "Diwali",
    senderName: "राजेश शर्मा 🙏",
    message: custom,
    language: "Hindi",
    isSharedGreeting: true,
    isCompact: true,
  });

  const asyncCode = await encodeWishCodeAsync({
    festivalKey: "Diwali",
    language: "Hindi",
    senderName: "राजेश शर्मा 🙏",
    customMessage: custom,
  });
  const asyncDecoded = await decodeWishCodeAsync(asyncCode);
  expect(asyncDecoded).toEqual(decoded);
});

test("keeps legacy query-parameter URLs working (msg and message aliases)", () => {
  const legacyParams = new URLSearchParams(
    "festival=Makar+Sankranti&lang=en&sender=kld&message=Soar+high+with+joy!"
  );
  expect(parseWishSearchParams(legacyParams)).toEqual({
    festival: "Makar Sankranti",
    senderName: "kld",
    message: "Soar high with joy!",
    language: "English",
    isSharedGreeting: true,
    pendingCompressedCode: "",
  });

  const legacyHi = new URLSearchParams(
    "festival=Diwali&lang=hi&view=full&sender=Amit&msg=Happy+Diwali"
  );
  expect(parseWishSearchParams(legacyHi).isSharedGreeting).toBe(true);
  expect(parseWishSearchParams(legacyHi).language).toBe("Hindi");
});

test("handles corrupted or invalid compact links gracefully without throwing", () => {
  for (const bad of ["", "   ", "u.not!!!valid", "u.e30", "garbage", "u.YWJj"]) {
    const res = parseWishSearchParams(new URLSearchParams({ g: bad }));
    expect(res.isSharedGreeting).toBe(false);
    expect(res.invalidLink).toBe(true);
  }
});

test("decodes exact reported production Makar Sankranti shared link from Brijesh", () => {
  const params = new URLSearchParams(
    "g=u.eyJmIjoibWFrYXItc2Fua3JhbnRpIiwicyI6IkJyaWplc2gifQ"
  );
  expect(parseWishSearchParams(params)).toEqual({
    festival: "Makar Sankranti",
    senderName: "Brijesh",
    message: "",
    language: "English",
    isSharedGreeting: true,
    isCompact: true,
    pendingCompressedCode: "",
  });
});

test("builds friendly festival-specific share invites with clean clickable URL", () => {
  const url = "https://shubhgreetings.example/wishing?g=u.abc123";
  const en = buildFriendlyShareInvite({
    festivalLabel: "Diwali",
    senderName: "Aarav",
    isHindi: false,
    url,
  });
  expect(en).toContain("Aarav sent you a special Diwali greeting!");
  expect(en.endsWith(`\n\n${url}`)).toBe(true);

  const hi = buildFriendlyShareInvite({
    festivalLabel: "दिवाली",
    senderName: "राजेश",
    isHindi: true,
    url,
  });
  expect(hi).toContain("राजेश ने आपके लिए दिवाली की एक खास शुभकामना भेजी है!");
  expect(hi.endsWith(`\n\n${url}`)).toBe(true);
});
