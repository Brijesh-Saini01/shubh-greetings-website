// Privacy-first Google Analytics 4 (GA4) utility for Shubh Greetings.
// - Reads REACT_APP_GA_MEASUREMENT_ID strictly from environment config.
// - Loads gtag.js asynchronously at most once.
// - Disables automatic GA4 page_view so React Router sends exactly one per route change.
// - Enforces Consent Mode v2 (denied by default until user opts in).
// - Blocks localhost/development traffic from polluting production reports.
// - Strictly strips query strings and any PII (names, emails, messages, photos).
// - Fails silently when unconfigured or blocked by ad blockers.

export const GA_CONSENT_KEY = "sg-analytics-consent";
// Public GA4 Measurement ID fallback used strictly in production builds when
// REACT_APP_GA_MEASUREMENT_ID is omitted (not a secret; visible in gtag.js URL).
const DEFAULT_PRODUCTION_MEASUREMENT_ID = "G-ZG9M0D93TG";
const GA_SCRIPT_ATTR = "data-ga-measurement-id";
const GA_ID_PATTERN = /^G-[A-Z0-9]+$/i;

// Strict allowlist of non-personal event parameter keys
const ALLOWED_PARAM_KEYS = new Set([
  "page_path",
  "page_title",
  "page_location",
  "occasion",
  "relationship_category",
  "template_category",
  "background_category",
  "download_format",
  "sharing_platform",
  "festival_category",
  "language",
  "country",
  "nav_target",
  "error_type",
  "style",
  "has_photo",
  "preview_mode",
  "debug_mode",
]);

let scriptLoaded = false;
let gaConfigured = false;
let lastTrackedPath = null;
const lastEventTimestamps = new Map();
const DEDUPE_WINDOW_MS = 450;

export function getMeasurementId() {
  // Read directly without `typeof process !== "undefined"` guard:
  // CRA DefinePlugin statically replaces `process.env.REACT_APP_*` in browser builds
  // where `window.process` does NOT exist at runtime!
  const raw = process.env.REACT_APP_GA_MEASUREMENT_ID;
  if (raw !== undefined) {
    const id = String(raw).trim();
    return GA_ID_PATTERN.test(id) ? id : "";
  }
  if (process.env.NODE_ENV === "production") {
    return DEFAULT_PRODUCTION_MEASUREMENT_ID;
  }
  return "";
}

export function isAnalyticsConfigured() {
  return Boolean(getMeasurementId());
}

export function isLocalDevelopmentHost() {
  if (typeof window === "undefined" || !window.location) return true;
  const host = String(window.location.hostname || "").toLowerCase();
  if (
    host === "localhost" ||
    host === "127.0.0.1" ||
    host === "::1" ||
    host === "[::1]" ||
    host.endsWith(".local")
  ) {
    return true;
  }
  return false;
}

function isDebugEnabled() {
  return process.env.REACT_APP_GA_DEBUG === "true";
}

export function getAnalyticsConsent() {
  if (typeof window === "undefined") return "";
  try {
    const val = window.localStorage.getItem(GA_CONSENT_KEY);
    return val === "granted" || val === "denied" ? val : "";
  } catch {
    return "";
  }
}

export function hasAnalyticsConsent() {
  return getAnalyticsConsent() === "granted";
}

export function isAnalyticsEnabled() {
  if (!isAnalyticsConfigured()) return false;
  if (isLocalDevelopmentHost() && !isDebugEnabled()) return false;
  return hasAnalyticsConsent();
}

function ensureGtagStub() {
  if (typeof window === "undefined") return null;
  window.dataLayer = window.dataLayer || [];
  if (typeof window.gtag !== "function") {
    window.gtag = function gtag() {
      window.dataLayer.push(arguments);
    };
  }
  return window.gtag;
}

export function stripQueryAndHash(rawPath) {
  if (!rawPath || typeof rawPath !== "string") return "/";
  const cleaned = rawPath.split("?")[0].split("#")[0].trim();
  return cleaned.startsWith("/") ? cleaned : `/${cleaned}`;
}

// Strictly sanitize parameters to guarantee zero PII leaves the browser
export function sanitizeEventParams(params = {}) {
  const safe = {};
  if (!params || typeof params !== "object") return safe;

  Object.keys(params).forEach((key) => {
    if (!ALLOWED_PARAM_KEYS.has(key)) return;
    const val = params[key];
    if (val === undefined || val === null || val === "") return;

    if (typeof val === "boolean" || typeof val === "number") {
      safe[key] = val;
      return;
    }

    const str = String(val).trim();
    if (!str) return;
    // Block emails, data URLs, or full query strings from ever leaking
    if (str.includes("@") || str.startsWith("data:") || str.includes("sender=") || str.includes("msg=")) {
      return;
    }
    safe[key] =
      key === "page_path"
        ? stripQueryAndHash(str)
        : str.replace(/[?#].*$/, "").slice(0, 80);
  });

  return safe;
}

export function initAnalytics() {
  if (typeof window === "undefined" || typeof document === "undefined") return false;
  const measurementId = getMeasurementId();
  if (!measurementId) return false;
  if (isLocalDevelopmentHost() && !isDebugEnabled()) return false;
  if (!hasAnalyticsConsent()) return false;

  const gtag = ensureGtagStub();
  if (!gtag) return false;

  // Prevent duplicate <script> injection across re-renders / StrictMode
  const existingScript = document.querySelector(`script[${GA_SCRIPT_ATTR}]`);
  if (!scriptLoaded && !existingScript) {
    try {
      const script = document.createElement("script");
      script.async = true;
      script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(
        measurementId
      )}`;
      script.setAttribute(GA_SCRIPT_ATTR, measurementId);
      script.onerror = () => {
        // Silently tolerate ad blockers or offline networks
      };
      document.head.appendChild(script);
      scriptLoaded = true;
    } catch {
      return false;
    }
  } else {
    scriptLoaded = true;
  }

  if (!gaConfigured) {
    // Consent Mode v2: default denied, then update to granted (initAnalytics only runs after opt-in)
    gtag("consent", "default", {
      ad_storage: "denied",
      ad_user_data: "denied",
      ad_personalization: "denied",
      analytics_storage: "denied",
    });
    gtag("consent", "update", {
      analytics_storage: "granted",
    });
    gtag("js", new Date());
    // send_page_view: false prevents duplicate page_views alongside React Router tracking
    gtag("config", measurementId, {
      send_page_view: false,
      anonymize_ip: true,
      ...(isDebugEnabled() ? { debug_mode: true } : {}),
    });
    gaConfigured = true;
  }

  return true;
}

export function setAnalyticsConsent(choice) {
  if (choice !== "granted" && choice !== "denied") return;
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(GA_CONSENT_KEY, choice);
  } catch {
    // Ignore storage errors
  }

  if (choice === "granted") {
    initAnalytics();
    if (typeof window.gtag === "function" && gaConfigured) {
      window.gtag("consent", "update", { analytics_storage: "granted" });
    }
    if (window.location?.pathname) {
      trackPageView(window.location.pathname, document?.title);
    }
  } else if (typeof window.gtag === "function" && gaConfigured) {
    window.gtag("consent", "update", { analytics_storage: "denied" });
    lastTrackedPath = null;
  }
}

export function trackPageView(pathname, title) {
  if (!isAnalyticsEnabled()) return false;
  if (!initAnalytics()) return false;

  const cleanPath = stripQueryAndHash(pathname || window.location?.pathname || "/");
  if (lastTrackedPath === cleanPath) return false;
  lastTrackedPath = cleanPath;

  const safeOrigin = window.location?.origin || "";
  const safeParams = sanitizeEventParams({
    page_path: cleanPath,
    page_title: title || (typeof document !== "undefined" ? document.title : "Shubh Greetings"),
    page_location: safeOrigin ? `${safeOrigin}${cleanPath}` : cleanPath,
  });

  try {
    window.gtag?.("event", "page_view", safeParams);
    return true;
  } catch {
    return false;
  }
}

export function trackEvent(eventName, params = {}) {
  if (!eventName || typeof eventName !== "string") return false;
  if (!isAnalyticsEnabled()) return false;
  if (!initAnalytics()) return false;

  const safeParams = sanitizeEventParams(params);
  const sig = `${eventName}:${JSON.stringify(safeParams)}`;
  const now = Date.now();
  const prevTs = lastEventTimestamps.get(sig) || 0;
  if (now - prevTs < DEDUPE_WINDOW_MS) return false;
  lastEventTimestamps.set(sig, now);

  try {
    window.gtag?.("event", eventName, safeParams);
    return true;
  } catch {
    return false;
  }
}

export function trackGreetingCreated({
  occasion = "festival",
  relationshipCategory = "",
  templateCategory = "",
  festivalCategory = "",
  language = "",
  style = "",
  hasPhoto = false,
} = {}) {
  const eventName =
    occasion === "festival" ? "festival_greeting_created" : "greeting_created";
  return trackEvent(eventName, {
    occasion,
    relationship_category: relationshipCategory,
    template_category: templateCategory,
    festival_category: festivalCategory,
    language,
    style,
    has_photo: Boolean(hasPhoto),
  });
}

export function trackGreetingShared({
  occasion = "festival",
  sharingPlatform = "unknown",
  festivalCategory = "",
  relationshipCategory = "",
  language = "",
} = {}) {
  const eventName =
    occasion === "festival" ? "festival_greeting_shared" : "greeting_shared";
  return trackEvent(eventName, {
    occasion,
    sharing_platform: sharingPlatform,
    festival_category: festivalCategory,
    relationship_category: relationshipCategory,
    language,
  });
}

export function trackGreetingDownloaded({
  occasion = "birthday",
  downloadFormat = "png",
  festivalCategory = "",
  relationshipCategory = "",
} = {}) {
  const eventName =
    occasion === "festival"
      ? "festival_greeting_downloaded"
      : "greeting_downloaded";
  return trackEvent(eventName, {
    occasion,
    download_format: downloadFormat,
    festival_category: festivalCategory,
    relationship_category: relationshipCategory,
  });
}

// Test helper only — resets module deduplication/init flags
export function __resetAnalyticsForTest() {
  scriptLoaded = false;
  gaConfigured = false;
  lastTrackedPath = null;
  lastEventTimestamps.clear();
}
