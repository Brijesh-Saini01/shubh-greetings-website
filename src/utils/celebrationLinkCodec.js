// Compact, URL-safe, stateless link encoder & decoder for Custom Wishes (Birthday, Anniversary, etc.).
// - Encodes occasion, sender, recipient, relationship, language, style, background, animation,
//   optional date, custom title, and message into `?c=<ver>.<payload>`.
// - Omits default values (and omits message when identical to the generated default) to keep
//   shared links as short and clean as possible under a static/frontend-only architecture.
// - Supports native browser CompressionStream('deflate-raw') (`d.`) when shorter,
//   with instant synchronous UTF-8 Base64URL (`u.`) fallback.
// - Full backwards compatibility for legacy `?occasion=...&sender=...&recipient=...&view=full` URLs.
// - Zero backend, zero database, zero external APIs.

import {
  ANIMATION_OPTIONS,
  BACKGROUND_OPTIONS,
  generateCelebrationMessage,
  MESSAGE_STYLES,
  OCCASIONS,
} from "../data/celebrationsConfig";

const MAX_SHORT_LEN = 60;
const MAX_MSG_LEN = 420;
const MAX_CODE_LEN = 2200;
const MAX_DECOMPRESSED_BYTES = 16384;
const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

const VALID_OCCASIONS = new Set(OCCASIONS.map((o) => o.id));
const VALID_BACKGROUNDS = new Set(BACKGROUND_OPTIONS.map((b) => b.id));
const VALID_ANIMATIONS = new Set(ANIMATION_OPTIONS.map((a) => a.id));
const VALID_STYLES = new Set(MESSAGE_STYLES.map((s) => s.id));
const VALID_LANGS = new Set(["en", "hi", "gu", "pa", "mr", "bn", "ta", "te", "kn", "ml"]);

function sanitizeText(value, maxLen, allowNewlines = false) {
  if (!value || typeof value !== "string") return "";
  const normalized = allowNewlines
    ? value.replace(/\r\n?/g, "\n")
    : value.replace(/[\r\n]+/g, " ");
  let clean = "";
  for (let i = 0; i < normalized.length; i += 1) {
    const code = normalized.charCodeAt(i);
    if ((allowNewlines && code === 10) || (code >= 32 && code !== 127)) {
      clean += normalized[i];
    }
  }
  return Array.from(clean.trim()).slice(0, maxLen).join("");
}

function bytesToBase64Url(bytes) {
  let binary = "";
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  const b64 =
    typeof btoa === "function"
      ? btoa(binary)
      : Buffer.from(bytes).toString("base64");
  return b64.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function base64UrlToBytes(input) {
  if (!input || !/^[A-Za-z0-9\-_]+$/.test(input)) {
    throw new Error("Invalid base64url characters");
  }
  const padded = input.replace(/-/g, "+").replace(/_/g, "/");
  const padLen = (4 - (padded.length % 4)) % 4;
  const full = padded + "=".repeat(padLen);

  if (typeof atob === "function") {
    const binary = atob(full);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) {
      bytes[i] = binary.charCodeAt(i);
    }
    return bytes;
  }
  return new Uint8Array(Buffer.from(full, "base64"));
}

function utf8Encode(str) {
  if (typeof TextEncoder !== "undefined") {
    return new TextEncoder().encode(str);
  }
  return new Uint8Array(Buffer.from(str, "utf8"));
}

function utf8Decode(bytes) {
  if (typeof TextDecoder !== "undefined") {
    return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  }
  return Buffer.from(bytes).toString("utf8");
}

function hasCompressionStream() {
  return (
    typeof CompressionStream !== "undefined" &&
    typeof Response !== "undefined" &&
    typeof Blob !== "undefined"
  );
}

function hasDecompressionStream() {
  return (
    typeof DecompressionStream !== "undefined" &&
    typeof Response !== "undefined" &&
    typeof Blob !== "undefined"
  );
}

async function deflateRawBytes(bytes) {
  const cs = new CompressionStream("deflate-raw");
  const stream = new Blob([bytes]).stream().pipeThrough(cs);
  const ab = await new Response(stream).arrayBuffer();
  return new Uint8Array(ab);
}

async function inflateRawBytes(bytes) {
  const ds = new DecompressionStream("deflate-raw");
  const stream = new Blob([bytes]).stream().pipeThrough(ds);
  const reader = stream.getReader();
  const chunks = [];
  let total = 0;

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > MAX_DECOMPRESSED_BYTES) {
      await reader.cancel().catch(() => {});
      throw new Error("Decompressed celebration payload exceeds safe limit");
    }
    chunks.push(value);
  }

  const out = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    out.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return out;
}

function defaultBgForOccasion(occasion) {
  return occasion === "anniversary" ? "wedding-flowers" : "birthday-balloons";
}

function buildPayload(greeting) {
  const rawOcc = sanitizeText(greeting?.occasion || "birthday", 32).toLowerCase();
  const occasion = VALID_OCCASIONS.has(rawOcc) ? rawOcc : "birthday";
  const senderName = sanitizeText(greeting?.senderName, MAX_SHORT_LEN);
  const recipientName = sanitizeText(greeting?.recipientName, MAX_SHORT_LEN);
  const relationship = sanitizeText(greeting?.relationship, 32);
  const language = sanitizeText(greeting?.language || "en", 8).toLowerCase() || "en";
  const style = sanitizeText(greeting?.style || "heartfelt", 32) || "heartfelt";
  const backgroundId = sanitizeText(greeting?.backgroundId || defaultBgForOccasion(occasion), 48);
  const animation = sanitizeText(greeting?.animation || "confetti", 32) || "confetti";
  const occasionDate = sanitizeText(greeting?.occasionDate, 20);
  const customTitle = sanitizeText(greeting?.customTitle, 80);
  const message = sanitizeText(greeting?.message, MAX_MSG_LEN, true);

  // Compact single-letter keys; omit defaults to shorten URL drastically
  const payload = { o: occasion };
  if (senderName) payload.s = senderName;
  if (recipientName) payload.r = recipientName;
  if (relationship && relationship !== "Friend") payload.rl = relationship;
  if (language !== "en") payload.l = language;
  if (style !== "heartfelt") payload.st = style;
  if (backgroundId && backgroundId !== defaultBgForOccasion(occasion)) payload.b = backgroundId;
  if (animation !== "confetti") payload.a = animation;
  if (occasionDate) payload.d = occasionDate;
  if (customTitle) payload.h = customTitle;

  const defaultMsg = generateCelebrationMessage({
    occasion,
    relationship: relationship || "Friend",
    style,
    language,
    recipientName,
  }).trim();

  if (message && message !== defaultMsg) {
    payload.m = message;
  }
  return payload;
}

function parsePayloadObject(parsed) {
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    return null;
  }
  const rawOcc = sanitizeText(parsed.o, 32).toLowerCase();
  const occasion = VALID_OCCASIONS.has(rawOcc) ? rawOcc : "birthday";
  const senderName = sanitizeText(parsed.s, MAX_SHORT_LEN);
  const recipientName = sanitizeText(parsed.r, MAX_SHORT_LEN);
  const relationship = sanitizeText(parsed.rl, 32) || "Friend";
  const rawLang = sanitizeText(parsed.l, 8).toLowerCase();
  const language = VALID_LANGS.has(rawLang) ? rawLang : "en";
  const rawStyle = sanitizeText(parsed.st, 32);
  const style = VALID_STYLES.has(rawStyle) ? rawStyle : "heartfelt";
  const rawBg = sanitizeText(parsed.b, 48);
  const backgroundId = VALID_BACKGROUNDS.has(rawBg) ? rawBg : defaultBgForOccasion(occasion);
  const rawAnim = sanitizeText(parsed.a, 32);
  const animation = VALID_ANIMATIONS.has(rawAnim) ? rawAnim : "confetti";
  const rawDate = sanitizeText(parsed.d, 20);
  const occasionDate = ISO_DATE_RE.test(rawDate) ? rawDate : "";
  const customTitle = sanitizeText(parsed.h, 80);
  const rawMsg = sanitizeText(parsed.m, MAX_MSG_LEN, true);
  const message =
    rawMsg ||
    generateCelebrationMessage({
      occasion,
      relationship,
      style,
      language,
      recipientName,
    });

  return {
    occasion,
    senderName,
    recipientName,
    relationship,
    language,
    style,
    backgroundId,
    animation,
    occasionDate,
    customTitle,
    message,
    isSharedGreeting: true,
    isCompact: true,
  };
}

export function encodeCelebrationCode(greeting) {
  try {
    const payload = buildPayload(greeting);
    const bytes = utf8Encode(JSON.stringify(payload));
    return `u.${bytesToBase64Url(bytes)}`;
  } catch {
    return "";
  }
}

export async function encodeCelebrationCodeAsync(greeting) {
  const syncCode = encodeCelebrationCode(greeting);
  if (!syncCode) return "";

  const payload = buildPayload(greeting);
  if (!payload.m || !hasCompressionStream()) {
    return syncCode;
  }
  try {
    const bytes = utf8Encode(JSON.stringify(payload));
    const compressed = await deflateRawBytes(bytes);
    const deflatedCode = `d.${bytesToBase64Url(compressed)}`;
    return deflatedCode.length < syncCode.length ? deflatedCode : syncCode;
  } catch {
    return syncCode;
  }
}

export function isCompressedCelebrationCode(code) {
  return typeof code === "string" && code.startsWith("d.");
}

export function decodeCelebrationCode(code) {
  if (!code || typeof code !== "string" || code.length > MAX_CODE_LEN) {
    return null;
  }
  const trimmed = code.trim();
  if (!trimmed.startsWith("u.")) return null;

  try {
    const bytes = base64UrlToBytes(trimmed.slice(2));
    const parsed = JSON.parse(utf8Decode(bytes));
    return parsePayloadObject(parsed);
  } catch {
    return null;
  }
}

export async function decodeCelebrationCodeAsync(code) {
  if (!code || typeof code !== "string" || code.length > MAX_CODE_LEN) {
    return null;
  }
  const trimmed = code.trim();
  if (trimmed.startsWith("u.")) {
    return decodeCelebrationCode(trimmed);
  }
  if (!trimmed.startsWith("d.") || !hasDecompressionStream()) {
    return null;
  }
  try {
    const bytes = base64UrlToBytes(trimmed.slice(2));
    const inflated = await inflateRawBytes(bytes);
    const parsed = JSON.parse(utf8Decode(inflated));
    return parsePayloadObject(parsed);
  } catch {
    return null;
  }
}

export function buildCompactCelebrationUrl({ origin, greeting, codeOverride = "" }) {
  const safeOrigin =
    origin ||
    (typeof window !== "undefined" && window.location?.origin
      ? window.location.origin
      : "");
  const code = codeOverride || encodeCelebrationCode(greeting);
  if (!code) return safeOrigin ? `${safeOrigin}/celebrations` : "/celebrations";
  return `${safeOrigin}/celebrations?c=${code}`;
}

export async function buildCompactCelebrationUrlAsync({ origin, greeting }) {
  const code = await encodeCelebrationCodeAsync(greeting);
  return buildCompactCelebrationUrl({ origin, greeting, codeOverride: code });
}

export function buildCelebrationShareInvite({
  occasionLabel = "Greeting",
  emoji = "✨",
  recipientName = "",
  senderName = "",
  isHindi = false,
  url = "",
}) {
  const rec = (recipientName || "").trim();
  const snd = (senderName || "").trim();
  const cleanUrl = (url || "").trim();

  let headline;
  if (isHindi) {
    headline = snd
      ? `${emoji} ${snd} ने ${rec ? `${rec} के लिए ` : "आपके लिए "}एक खास ${occasionLabel} शुभकामना भेजी है! देखने के लिए नीचे लिंक खोलें:`
      : `${emoji} ${rec ? `${rec} के लिए ` : "आपके लिए "}एक खास ${occasionLabel} शुभकामना! देखने के लिए नीचे लिंक खोलें:`;
  } else {
    headline = snd
      ? `${emoji} ${snd} created a special ${occasionLabel} greeting${rec ? ` for ${rec}` : ""}! Tap below to open:`
      : `${emoji} A special ${occasionLabel} greeting${rec ? ` for ${rec}` : ""} is waiting for you! Tap below to open:`;
  }

  return cleanUrl ? `${headline}\n\n${cleanUrl}` : headline;
}

// Parses compact `?c=...` links OR legacy `?occasion=...&sender=...&recipient=...&view=full` links
export function parseCelebrationSearchParams(searchParams) {
  if (searchParams.has("c")) {
    const code = (searchParams.get("c") || "").trim();
    if (!code) {
      return { isSharedGreeting: false, invalidLink: true, pendingCompressedCode: "" };
    }
    if (isCompressedCelebrationCode(code)) {
      return { isSharedGreeting: false, invalidLink: false, pendingCompressedCode: code };
    }
    const decoded = decodeCelebrationCode(code);
    if (decoded) {
      return { ...decoded, invalidLink: false, pendingCompressedCode: "" };
    }
    return { isSharedGreeting: false, invalidLink: true, pendingCompressedCode: "" };
  }

  const sharedOccasion = searchParams.get("occasion");
  const isSharedFull = searchParams.get("view") === "full" && Boolean(sharedOccasion);
  if (!isSharedFull) {
    return {
      isSharedGreeting: false,
      invalidLink: false,
      pendingCompressedCode: "",
      occasion: sharedOccasion || "",
    };
  }

  const rawOcc = sanitizeText(sharedOccasion, 32).toLowerCase();
  const occasion = VALID_OCCASIONS.has(rawOcc) ? rawOcc : "birthday";
  const relationship = sanitizeText(searchParams.get("rel"), 32) || "Friend";
  const language = sanitizeText(searchParams.get("lang"), 8).toLowerCase() || "en";
  const style = sanitizeText(searchParams.get("style"), 32) || "heartfelt";
  const recipientName = sanitizeText(searchParams.get("recipient"), MAX_SHORT_LEN);
  const senderName = sanitizeText(searchParams.get("sender"), MAX_SHORT_LEN);
  const message =
    sanitizeText(searchParams.get("msg"), MAX_MSG_LEN, true) ||
    generateCelebrationMessage({
      occasion,
      relationship,
      style,
      language,
      recipientName,
    });

  return {
    occasion,
    senderName,
    recipientName,
    relationship,
    language,
    style,
    backgroundId: sanitizeText(searchParams.get("bg"), 48) || defaultBgForOccasion(occasion),
    animation: sanitizeText(searchParams.get("anim"), 32) || "confetti",
    occasionDate: sanitizeText(searchParams.get("date"), 20),
    customTitle: "",
    message,
    isSharedGreeting: true,
    isCompact: false,
    invalidLink: false,
    pendingCompressedCode: "",
  };
}
