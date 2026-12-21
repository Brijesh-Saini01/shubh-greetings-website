// Compact, URL-safe, frontend-only greeting link encoder & decoder.
// - Encodes festival ID, language (omitted when "en"), sender name, and custom message
//   (omitted when identical to the default festival message) into `?g=<ver>.<payload>`.
// - Preserves Hindi (Devanagari), emojis, line breaks, and special characters via UTF-8.
// - Supports native browser CompressionStream('deflate-raw') (`d.`) when shorter,
//   with synchronous UTF-8 Base64URL (`u.`) instant fallback for all browsers.
// - Full backwards compatibility for legacy `?festival=...&lang=...&sender=...&msg=...` URLs.
// - Zero backend, zero database, zero external APIs.

import { getFestivalByKey, normalizeFestivalKey } from "../data/festivals";
import { getDefaultFestivalMessage } from "../data/festivalMessages";

const MAX_SENDER_LEN = 60;
const MAX_MSG_LEN = 420;
const MAX_CODE_LEN = 1800;

function sliceCodePoints(value, maxLen) {
  return Array.from(value).slice(0, maxLen).join("");
}

export function sanitizeWishText(value, maxLen, allowNewlines = false) {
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
  return sliceCodePoints(clean.trim(), maxLen);
}

// ---------- UTF-8 <-> Base64URL helpers ----------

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

// ---------- Native deflate-raw compression helpers (graceful fallback) ----------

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

const MAX_DECOMPRESSED_BYTES = 16384; // Guard against crafted deflate decompression bombs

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
      throw new Error("Decompressed wish payload exceeds safe limit");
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

// ---------- Payload builder & validator ----------

function buildCompactPayload({
  festivalKey,
  language = "English",
  senderName = "",
  customMessage = "",
}) {
  const cleanFestival = normalizeFestivalKey(
    sanitizeWishText(festivalKey, MAX_SENDER_LEN)
  );
  if (!cleanFestival) return null;

  const festMeta = getFestivalByKey(cleanFestival);
  const langCode = language === "Hindi" || language === "hi" ? "hi" : "en";
  const resolvedLang = langCode === "hi" ? "Hindi" : "English";
  const cleanSender = sanitizeWishText(senderName, MAX_SENDER_LEN);
  const cleanMsg = sanitizeWishText(customMessage, MAX_MSG_LEN, true);
  const defaultMsg = getDefaultFestivalMessage(cleanFestival, resolvedLang).trim();

  const payload = { f: festMeta.slug || festMeta.id };
  if (langCode === "hi") payload.l = "hi";
  if (cleanSender) payload.s = cleanSender;
  // Omit message when empty or identical to default festival message to keep URL ultra-short
  if (cleanMsg && cleanMsg !== defaultMsg) {
    payload.m = cleanMsg;
  }
  return payload;
}

function parseValidatedPayload(rawJson) {
  const parsed = JSON.parse(rawJson);
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    return null;
  }
  const rawFest = sanitizeWishText(parsed.f, MAX_SENDER_LEN);
  if (!rawFest) return null;

  const festival = normalizeFestivalKey(rawFest);
  if (!festival) return null;

  const language = parsed.l === "hi" ? "Hindi" : "English";
  const senderName = sanitizeWishText(parsed.s, MAX_SENDER_LEN);
  const message = sanitizeWishText(parsed.m, MAX_MSG_LEN, true);

  return {
    festival,
    senderName,
    message,
    language,
    isSharedGreeting: true,
    isCompact: true,
  };
}

// ---------- Public Sync & Async Codec API ----------

export function encodeWishCode(input) {
  const payload = buildCompactPayload(input);
  if (!payload) return "";
  try {
    const json = JSON.stringify(payload);
    const bytes = utf8Encode(json);
    return `u.${bytesToBase64Url(bytes)}`;
  } catch {
    return "";
  }
}

export async function encodeWishCodeAsync(input) {
  const syncCode = encodeWishCode(input);
  if (!syncCode) return "";

  const payload = buildCompactPayload(input);
  // Skip compression overhead when there is no custom message
  if (!payload || !payload.m || !hasCompressionStream()) {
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

export function isCompressedWishCode(code) {
  return typeof code === "string" && code.startsWith("d.");
}

export function decodeWishCode(code) {
  if (!code || typeof code !== "string" || code.length > MAX_CODE_LEN) {
    return null;
  }
  const trimmed = code.trim();
  if (!trimmed.startsWith("u.")) return null;

  try {
    const body = trimmed.slice(2);
    const bytes = base64UrlToBytes(body);
    const json = utf8Decode(bytes);
    return parseValidatedPayload(json);
  } catch {
    return null;
  }
}

export async function decodeWishCodeAsync(code) {
  if (!code || typeof code !== "string" || code.length > MAX_CODE_LEN) {
    return null;
  }
  const trimmed = code.trim();
  if (trimmed.startsWith("u.")) {
    return decodeWishCode(trimmed);
  }
  if (!trimmed.startsWith("d.") || !hasDecompressionStream()) {
    return null;
  }
  try {
    const body = trimmed.slice(2);
    const bytes = base64UrlToBytes(body);
    const inflated = await inflateRawBytes(bytes);
    const json = utf8Decode(inflated);
    return parseValidatedPayload(json);
  } catch {
    return null;
  }
}

// ---------- Origin-Safe Share URL & Friendly Invite Helpers ----------

export function buildCompactWishUrl({
  origin,
  festivalKey,
  language = "English",
  senderName = "",
  customMessage = "",
  codeOverride = "",
}) {
  const safeOrigin =
    origin ||
    (typeof window !== "undefined" && window.location?.origin
      ? window.location.origin
      : "");
  const code =
    codeOverride ||
    encodeWishCode({ festivalKey, language, senderName, customMessage });
  if (!code) return safeOrigin ? `${safeOrigin}/wishing` : "/wishing";
  return `${safeOrigin}/wishing?g=${code}`;
}

export async function buildCompactWishUrlAsync(args) {
  const code = await encodeWishCodeAsync(args);
  return buildCompactWishUrl({ ...args, codeOverride: code });
}

export function buildFriendlyShareInvite({
  festivalLabel = "",
  senderName = "",
  isHindi = false,
  url = "",
}) {
  const cleanSender = (senderName || "").trim();
  const cleanLabel = (festivalLabel || "").trim() || (isHindi ? "त्योहार" : "festival");
  const cleanUrl = (url || "").trim();

  let headline;
  if (isHindi) {
    headline = cleanSender
      ? `✨ ${cleanSender} ने आपके लिए ${cleanLabel} की एक खास शुभकामना भेजी है! अपना सरप्राइज़ खोलने के लिए नीचे लिंक पर क्लिक करें:`
      : `✨ आपके लिए ${cleanLabel} की एक खास शुभकामना! अपना सरप्राइज़ खोलने के लिए नीचे लिंक पर क्लिक करें:`;
  } else {
    headline = cleanSender
      ? `✨ ${cleanSender} sent you a special ${cleanLabel} greeting! Tap the link below to open your surprise:`
      : `✨ You have received a special ${cleanLabel} greeting! Tap the link below to open your surprise:`;
  }

  return cleanUrl ? `${headline}\n\n${cleanUrl}` : headline;
}

// Reads either a compact `?g=...` wish link or legacy `?festival=...&lang=...&sender=...&msg=...`
export function parseWishSearchParams(searchParams) {
  if (searchParams.has("g")) {
    const compactParam = (searchParams.get("g") || "").trim();
    if (!compactParam) {
      return {
        festival: "",
        senderName: "",
        message: "",
        language: "English",
        isSharedGreeting: false,
        invalidLink: true,
        pendingCompressedCode: "",
      };
    }
    if (isCompressedWishCode(compactParam)) {
      return {
        festival: "",
        senderName: "",
        message: "",
        language: "English",
        isSharedGreeting: false,
        pendingCompressedCode: compactParam,
      };
    }
    const decoded = decodeWishCode(compactParam);
    if (decoded) {
      return { ...decoded, pendingCompressedCode: "" };
    }
    // Invalid/corrupted compact link -> fail gracefully to the Wishing form
    return {
      festival: "",
      senderName: "",
      message: "",
      language: "English",
      isSharedGreeting: false,
      invalidLink: true,
      pendingCompressedCode: "",
    };
  }

  // Legacy query-parameter compatibility (?festival=...&lang=...&sender=...&msg=... or message=...)
  const rawFestival = sanitizeWishText(searchParams.get("festival"), MAX_SENDER_LEN);
  const festival = rawFestival ? normalizeFestivalKey(rawFestival) : "";
  const senderName = sanitizeWishText(searchParams.get("sender"), MAX_SENDER_LEN);
  const message = sanitizeWishText(
    searchParams.get("msg") || searchParams.get("message"),
    MAX_MSG_LEN,
    true
  );
  const language = searchParams.get("lang") === "hi" ? "Hindi" : "English";
  const view = searchParams.get("view");

  const isSharedGreeting = Boolean(
    festival && (view === "full" || senderName || message)
  );

  return {
    festival,
    senderName,
    message,
    language,
    isSharedGreeting,
    pendingCompressedCode: "",
  };
}
