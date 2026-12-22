import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useNavigate } from "react-router-dom";
import {
  FaCheck,
  FaCopy,
  FaFacebookF,
  FaInstagram,
  FaPlusCircle,
  FaShareAlt,
  FaTelegramPlane,
  FaTimes,
  FaWhatsapp,
} from "react-icons/fa";
import { getFestivalByKey, getFestivalLabel } from "../data/festivals";
import {
  findFestival,
  formatFestivalDate,
  getNextOccurrence,
  getStartOfDayUtc,
} from "../data/festivalCalendar";
import { getCountryCalendarTimezone } from "../data/countryFestivalConfig";
import { usePreferences } from "../context/PreferencesContext";
import {
  getDefaultFestivalMessage,
  getSenderSignOff,
} from "../data/festivalMessages";
import {
  buildCompactWishUrl,
  buildCompactWishUrlAsync,
  buildFriendlyShareInvite,
} from "../utils/wishLinkCodec";
import { festivalAudio } from "../utils/festivalAudio";
import { trackEvent, trackGreetingShared } from "../utils/analytics";
import FestivalParticles from "./FestivalParticles";
import "../styles/fullscreen.css";

function getCountdownParts(targetMs, nowMs = Date.now()) {
  const remaining = Math.max(0, targetMs - nowMs);
  return {
    days: Math.floor(remaining / 86400000),
    hours: Math.floor((remaining % 86400000) / 3600000),
    minutes: Math.floor((remaining % 3600000) / 60000),
    seconds: Math.floor((remaining % 60000) / 1000),
    totalMs: remaining,
  };
}

function pad2(num) {
  return String(Math.max(0, num)).padStart(2, "0");
}

function FestivalGreetingCountdown({
  festivalId,
  festivalLabel,
  isHindi,
  countryCode,
}) {
  const calendarFestival = useMemo(() => findFestival(festivalId), [festivalId]);
  const timeZone = useMemo(
    () => getCountryCalendarTimezone(countryCode),
    [countryCode]
  );

  // Exclude Birthday & Anniversary (and any non-calendar anytime occasion)
  const isExcluded =
    !calendarFestival ||
    Boolean(calendarFestival.isAnytime) ||
    calendarFestival.id === "birthday" ||
    calendarFestival.id === "anniversary";

  const [tickNow, setTickNow] = useState(() => Date.now());
  const minuteBucket = Math.floor(tickNow / 60000);

  const occurrence = useMemo(() => {
    if (isExcluded) return null;
    return getNextOccurrence(calendarFestival, new Date(minuteBucket * 60000), timeZone);
  }, [isExcluded, calendarFestival, timeZone, minuteBucket]);

  const targetMs = useMemo(() => {
    if (!occurrence?.date || occurrence.isToday) return null;
    return getStartOfDayUtc(occurrence.date, timeZone).getTime();
  }, [occurrence?.date, occurrence?.isToday, timeZone]);

  useEffect(() => {
    if (isExcluded || !targetMs) return undefined;
    setTickNow(Date.now());
    const intervalId = window.setInterval(() => {
      setTickNow(Date.now());
    }, 1000);
    return () => window.clearInterval(intervalId);
  }, [isExcluded, targetMs]);

  if (isExcluded || !occurrence) return null;

  if (occurrence.isToday) {
    return (
      <div className="fs-fest-countdown is-today" role="status" aria-live="polite">
        <span className="fs-fest-today-text">
          🎉 {isHindi ? `शुभ ${festivalLabel}!` : `Happy ${festivalLabel}!`}
        </span>
      </div>
    );
  }

  if (!occurrence.date || !targetMs) {
    return null;
  }

  const parts = getCountdownParts(targetMs, tickNow);
  const formattedDate = formatFestivalDate(
    occurrence.date,
    isHindi ? "hi-IN" : "en-GB",
    timeZone
  );

  return (
    <div
      className="fs-fest-countdown"
      role="timer"
      aria-live="off"
      aria-label={
        isHindi
          ? `${festivalLabel} में ${parts.days} दिन, ${parts.hours} घंटे, ${parts.minutes} मिनट, ${parts.seconds} सेकंड शेष`
          : `${parts.days} days, ${parts.hours} hours, ${parts.minutes} minutes, ${parts.seconds} seconds until ${festivalLabel}`
      }
    >
      <div className="fs-fest-countdown-meta">
        <span>{formattedDate}</span>
        {occurrence.isProvisional && (
          <span
            className="fs-fest-provisional"
            title={
              occurrence.note ||
              (isHindi ? "संभावित तिथि" : "Provisional date")
            }
          >
            * {isHindi ? "संभावित तिथि" : "Provisional"}
          </span>
        )}
      </div>
      <div className="fs-fest-countdown-units">
        <span className="fs-fest-unit">
          <strong>{parts.days}</strong>
          <small>{isHindi ? "दिन" : "d"}</small>
        </span>
        <span className="fs-fest-sep" aria-hidden="true">:</span>
        <span className="fs-fest-unit">
          <strong>{pad2(parts.hours)}</strong>
          <small>{isHindi ? "घं" : "h"}</small>
        </span>
        <span className="fs-fest-sep" aria-hidden="true">:</span>
        <span className="fs-fest-unit">
          <strong>{pad2(parts.minutes)}</strong>
          <small>{isHindi ? "मि" : "m"}</small>
        </span>
        <span className="fs-fest-sep" aria-hidden="true">:</span>
        <span className="fs-fest-unit">
          <strong>{pad2(parts.seconds)}</strong>
          <small>{isHindi ? "से" : "s"}</small>
        </span>
      </div>
    </div>
  );
}

// Map each festival to tailored decorative floating emblems & particle mood
function getFestivalDecoration(festival) {
  const slug = festival.slug || "";
  if (slug.includes("diwali") || slug === "dhanteras") {
    return { emblems: ["🪔", "✨", "🎆", "🪔"], seal: "🪔", particle: "sparkles" };
  }
  if (slug === "makar-sankranti") {
    return { emblems: ["🪁", "🌞", "✨", "🪁"], seal: "🪁", particle: "kites" };
  }
  if (slug.includes("holi")) {
    return { emblems: ["🎨", "🌈", "✨", "🎉"], seal: "🎨", particle: "colors" };
  }
  if (slug === "christmas") {
    return { emblems: ["❄️", "🎄", "⭐", "✨"], seal: "🎄", particle: "snow" };
  }
  if (slug.includes("eid") || slug === "milad-un-nabi") {
    return { emblems: ["🌙", "🏮", "✨", "⭐"], seal: "🌙", particle: "crescent" };
  }
  if (slug === "raksha-bandhan" || slug === "bhai-dooj") {
    return { emblems: ["🧵", "🌺", "❤️", "✨"], seal: "❤️", particle: "petals" };
  }
  if (slug === "ganesh-chaturthi") {
    return { emblems: ["🐘", "🌺", "🙏", "✨"], seal: "🐘", particle: "petals" };
  }
  if (slug.includes("navratri") || slug === "durga-puja") {
    return { emblems: ["💃", "🌺", "🔱", "✨"], seal: "🌺", particle: "sparkles" };
  }
  if (slug === "janmashtami") {
    return { emblems: ["🦚", "🪈", "✨", "💛"], seal: "🦚", particle: "peacock" };
  }
  if (slug === "maha-shivaratri") {
    return { emblems: ["🕉️", "🔱", "🌙", "✨"], seal: "🕉️", particle: "crescent" };
  }
  if (slug === "new-year" || slug === "birthday" || slug === "anniversary") {
    return { emblems: ["🎉", "✨", "🎊", "🌟"], seal: "🎁", particle: "confetti" };
  }
  if (festival.effect === "snow") {
    return { emblems: ["❄️", "✨", "⭐", "❄️"], seal: "✨", particle: "snow" };
  }
  if (festival.effect === "colors") {
    return { emblems: ["🎨", "🌈", "✨", "🎉"], seal: "🎨", particle: "colors" };
  }
  if (festival.effect === "petals") {
    return { emblems: ["🌺", "🌸", "✨", "🌼"], seal: "🌺", particle: "petals" };
  }
  if (festival.effect === "crescent") {
    return { emblems: ["🌙", "✨", "🕊️", "⭐"], seal: "🌙", particle: "crescent" };
  }
  if (festival.effect === "peacock") {
    return { emblems: ["🦚", "✨", "🌸", "💙"], seal: "🦚", particle: "peacock" };
  }
  if (festival.effect === "confetti") {
    return { emblems: ["🎉", "✨", "🎊", "🌟"], seal: "🎉", particle: "confetti" };
  }
  return { emblems: ["✨", "🪔", "🌟", "✨"], seal: "🎁", particle: "sparkles" };
}

const GOLDEN_BURST_SPARKLES = [
  { id: 1, x: "48%", y: "48%", tx: "-34vw", ty: "-28vh", size: "12px", delay: "0.08s", dur: "1.6s" },
  { id: 2, x: "52%", y: "46%", tx: "36vw", ty: "-24vh", size: "10px", delay: "0.14s", dur: "1.7s" },
  { id: 3, x: "50%", y: "52%", tx: "-28vw", ty: "24vh", size: "9px", delay: "0.18s", dur: "1.55s" },
  { id: 4, x: "50%", y: "50%", tx: "30vw", ty: "26vh", size: "11px", delay: "0.12s", dur: "1.65s" },
  { id: 5, x: "49%", y: "34%", tx: "-22vw", ty: "-34vh", size: "14px", delay: "0.22s", dur: "1.8s" },
  { id: 6, x: "51%", y: "36%", tx: "24vw", ty: "-36vh", size: "13px", delay: "0.26s", dur: "1.75s" },
  { id: 7, x: "47%", y: "62%", tx: "-38vw", ty: "12vh", size: "8px", delay: "0.3s", dur: "1.5s" },
  { id: 8, x: "53%", y: "60%", tx: "38vw", ty: "14vh", size: "9px", delay: "0.28s", dur: "1.6s" },
  { id: 9, x: "50%", y: "24%", tx: "-12vw", ty: "-26vh", size: "11px", delay: "0.34s", dur: "1.7s" },
  { id: 10, x: "50%", y: "74%", tx: "16vw", ty: "22vh", size: "10px", delay: "0.32s", dur: "1.65s" },
  { id: 11, x: "46%", y: "42%", tx: "-40vw", ty: "-6vh", size: "7px", delay: "0.38s", dur: "1.55s" },
  { id: 12, x: "54%", y: "44%", tx: "42vw", ty: "-8vh", size: "8px", delay: "0.36s", dur: "1.65s" },
  { id: 13, x: "50%", y: "50%", tx: "-18vw", ty: "-14vh", size: "15px", delay: "0.1s", dur: "1.85s" },
  { id: 14, x: "50%", y: "52%", tx: "20vw", ty: "-12vh", size: "14px", delay: "0.16s", dur: "1.8s" },
  { id: 15, x: "48%", y: "58%", tx: "-16vw", ty: "32vh", size: "10px", delay: "0.24s", dur: "1.7s" },
  { id: 16, x: "52%", y: "56%", tx: "18vw", ty: "30vh", size: "12px", delay: "0.2s", dur: "1.75s" },
];

const ENVELOPE_ORBIT_SPARKLES = [
  { id: 1, left: "-6%", top: "14%", delay: "0s" },
  { id: 2, left: "104%", top: "18%", delay: "0.4s" },
  { id: 3, left: "12%", top: "-10%", delay: "0.7s" },
  { id: 4, left: "86%", top: "-8%", delay: "1.1s" },
  { id: 5, left: "-4%", top: "78%", delay: "0.9s" },
  { id: 6, left: "102%", top: "74%", delay: "0.3s" },
];

// Lightweight pure-CSS burst sparkles radiating outward for each countdown digit (3 -> 2 -> 1)
const COUNTDOWN_SPARKLES = [
  { id: 1, angle: "0deg", dist: "138px", size: "10px", delay: "0.02s" },
  { id: 2, angle: "45deg", dist: "124px", size: "8px", delay: "0.06s" },
  { id: 3, angle: "90deg", dist: "142px", size: "11px", delay: "0.03s" },
  { id: 4, angle: "135deg", dist: "128px", size: "8px", delay: "0.08s" },
  { id: 5, angle: "180deg", dist: "140px", size: "10px", delay: "0.04s" },
  { id: 6, angle: "225deg", dist: "126px", size: "9px", delay: "0.07s" },
  { id: 7, angle: "270deg", dist: "144px", size: "11px", delay: "0.05s" },
  { id: 8, angle: "315deg", dist: "122px", size: "8px", delay: "0.09s" },
];

function prefersReducedMotion() {
  return (
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

export const GREETING_STAGES = {
  INITIAL_SCREEN: "INITIAL_SCREEN",
  HIDE_INITIAL_TEXT: "HIDE_INITIAL_TEXT",
  COUNTDOWN_3_2_1: "COUNTDOWN_3_2_1",
  CLOSED_CURTAINS: "CLOSED_CURTAINS",
  CURTAINS_OPENING: "CURTAINS_OPENING",
  MESSAGE_COVER_APPEARS: "MESSAGE_COVER_APPEARS",
  ENVELOPE_OPENING: "ENVELOPE_OPENING",
  MESSAGE_CARD_EMERGES: "MESSAGE_CARD_EMERGES",
  MESSAGE_CARD_EXPANDS: "MESSAGE_CARD_EXPANDS",
  FINAL_FESTIVAL_GREETING: "FINAL_FESTIVAL_GREETING",
};

const ENVELOPE_STAGES = new Set([
  GREETING_STAGES.MESSAGE_COVER_APPEARS,
  GREETING_STAGES.ENVELOPE_OPENING,
  GREETING_STAGES.MESSAGE_CARD_EMERGES,
  GREETING_STAGES.MESSAGE_CARD_EXPANDS,
]);

function getEnvelopePhaseClass(stage) {
  switch (stage) {
    case GREETING_STAGES.MESSAGE_COVER_APPEARS:
      return "enter";
    case GREETING_STAGES.ENVELOPE_OPENING:
      return "open";
    case GREETING_STAGES.MESSAGE_CARD_EMERGES:
      return "emerge";
    case GREETING_STAGES.MESSAGE_CARD_EXPANDS:
      return "expand";
    default:
      return "enter";
  }
}

export default function FullScreenGreeting({
  isOpen,
  onClose,
  onCreateAnother,
  showCloseButton = true,
  festivalKey,
  senderName = "",
  customMessage = "",
  language = "English",
}) {
  const navigate = useNavigate();
  const { country } = usePreferences();
  // Strict sequential state machine — no stage begins until the previous finishes:
  // INITIAL_SCREEN -> HIDE_INITIAL_TEXT -> COUNTDOWN_3_2_1 (3 -> 2 -> 1)
  // -> CLOSED_CURTAINS -> CURTAINS_OPENING (audio.mpeg starts)
  // -> MESSAGE_COVER_APPEARS -> ENVELOPE_OPENING -> MESSAGE_CARD_EMERGES
  // -> MESSAGE_CARD_EXPANDS -> FINAL_FESTIVAL_GREETING
  const [stage, setStage] = useState(GREETING_STAGES.INITIAL_SCREEN);
  const [countdownNum, setCountdownNum] = useState(3);
  const [copied, setCopied] = useState(false);
  const [feedback, setFeedback] = useState("");
  const timersRef = useRef([]);
  const feedbackTimerRef = useRef(null);
  const copiedTimerRef = useRef(null);
  const stageRef = useRef(GREETING_STAGES.INITIAL_SCREEN);
  const countdownRef = useRef(3);
  const hasStartedRef = useRef(false);

  stageRef.current = stage;
  countdownRef.current = countdownNum;

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  }, []);

  const schedule = useCallback((fn, delay) => {
    const id = window.setTimeout(fn, delay);
    timersRef.current.push(id);
    return id;
  }, []);

  const transitionTo = useCallback(
    (expectedStage, nextStage) => {
      if (stageRef.current !== expectedStage) return;
      clearTimers();
      stageRef.current = nextStage;
      setStage(nextStage);
    },
    [clearTimers]
  );

  const advanceCountdown = useCallback(
    (expectedNum) => {
      if (stageRef.current !== GREETING_STAGES.COUNTDOWN_3_2_1) return;
      if (countdownRef.current !== expectedNum) return;
      clearTimers();
      if (expectedNum > 1) {
        const nextNum = expectedNum - 1;
        countdownRef.current = nextNum;
        setCountdownNum(nextNum);
      } else {
        stageRef.current = GREETING_STAGES.CLOSED_CURTAINS;
        setStage(GREETING_STAGES.CLOSED_CURTAINS);
      }
    },
    [clearTimers]
  );

  const festival = useMemo(() => getFestivalByKey(festivalKey), [festivalKey]);
  const deco = useMemo(() => getFestivalDecoration(festival), [festival]);
  const isHindi = language === "Hindi";
  const label = getFestivalLabel(festivalKey || festival.festivalKey, language);
  const cleanSender = senderName.trim();

  const body = useMemo(() => {
    const trimmed = (customMessage || "").trim();
    if (trimmed) return trimmed;
    return getDefaultFestivalMessage(festival.festivalKey, language);
  }, [customMessage, festival.festivalKey, language]);

  const signOff = useMemo(
    () =>
      getSenderSignOff({
        message: body,
        senderName: cleanSender,
        isHindi,
      }),
    [body, isHindi, cleanSender]
  );

  const isLongMessage = body.length > 165;

  const syncShareUrl = useMemo(() => {
    if (typeof window === "undefined") return "";
    return buildCompactWishUrl({
      origin: window.location.origin,
      festivalKey: festival.festivalKey,
      language,
      senderName: cleanSender,
      customMessage,
    });
  }, [customMessage, festival.festivalKey, language, cleanSender]);

  const [compressedShareUrl, setCompressedShareUrl] = useState("");

  useEffect(() => {
    let active = true;
    setCompressedShareUrl("");
    if (typeof window === "undefined" || !(customMessage || "").trim()) {
      return () => {
        active = false;
      };
    }
    buildCompactWishUrlAsync({
      origin: window.location.origin,
      festivalKey: festival.festivalKey,
      language,
      senderName: cleanSender,
      customMessage,
    }).then((asyncUrl) => {
      if (active && asyncUrl && asyncUrl.length < syncShareUrl.length) {
        setCompressedShareUrl(asyncUrl);
      }
    });
    return () => {
      active = false;
    };
  }, [customMessage, festival.festivalKey, language, cleanSender, syncShareUrl]);

  const shareableUrl = compressedShareUrl || syncShareUrl;

  const fullShareText = useMemo(
    () =>
      buildFriendlyShareInvite({
        festivalLabel: label,
        senderName: cleanSender,
        isHindi,
        url: shareableUrl,
      }),
    [label, cleanSender, isHindi, shareableUrl]
  );

  const canNativeShare =
    typeof navigator !== "undefined" && typeof navigator.share === "function";

  const reducedMotion = useMemo(() => (isOpen ? prefersReducedMotion() : false), [isOpen]);

  // Lock background scrolling completely while full-screen greeting is open
  useEffect(() => {
    if (!isOpen) return undefined;
    const prevBodyOverflow = document.body.style.overflow;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevBodyOverflow;
      document.documentElement.style.overflow = prevHtmlOverflow;
    };
  }, [isOpen]);

  // Reset to Stage 1 (INITIAL_SCREEN) whenever opened or festival changes
  useEffect(() => {
    clearTimers();
    hasStartedRef.current = false;
    stageRef.current = GREETING_STAGES.INITIAL_SCREEN;
    countdownRef.current = 3;
    if (!isOpen) {
      setStage(GREETING_STAGES.INITIAL_SCREEN);
      setCountdownNum(3);
      setFeedback("");
      festivalAudio.stop();
      return undefined;
    }

    setStage(GREETING_STAGES.INITIAL_SCREEN);
    setCountdownNum(3);

    const stopOnNavigate = () => {
      clearTimers();
      hasStartedRef.current = false;
      festivalAudio.stop();
    };
    window.addEventListener("popstate", stopOnNavigate);

    return () => {
      clearTimers();
      window.removeEventListener("popstate", stopOnNavigate);
    };
  }, [isOpen, festival.festivalKey, clearTimers]);

  // Start audio.mpeg at CURTAINS_OPENING + safety fallback timers for each stage
  // (Real browsers advance immediately via animationend / transitionend events.)
  useEffect(() => {
    if (!isOpen) return undefined;
    clearTimers();

    if (stage === GREETING_STAGES.HIDE_INITIAL_TEXT) {
      schedule(
        () =>
          transitionTo(
            GREETING_STAGES.HIDE_INITIAL_TEXT,
            GREETING_STAGES.COUNTDOWN_3_2_1
          ),
        reducedMotion ? 450 : 950
      );
    } else if (stage === GREETING_STAGES.COUNTDOWN_3_2_1) {
      const currentNum = countdownNum;
      schedule(() => advanceCountdown(currentNum), reducedMotion ? 600 : 1250);
    } else if (stage === GREETING_STAGES.CLOSED_CURTAINS) {
      trackEvent("countdown_completed", {
        festival_category: festival.category || festival.slug,
        language: isHindi ? "hi" : "en",
      });
      schedule(
        () =>
          transitionTo(
            GREETING_STAGES.CLOSED_CURTAINS,
            GREETING_STAGES.CURTAINS_OPENING
          ),
        reducedMotion ? 360 : 720
      );
    } else if (stage === GREETING_STAGES.CURTAINS_OPENING) {
      // Begin audible playback of the already-unlocked singleton audio.mpeg instance
      festivalAudio.start({ fromStart: true });
      trackEvent("curtain_opened", {
        festival_category: festival.category || festival.slug,
        language: isHindi ? "hi" : "en",
      });
      schedule(
        () =>
          transitionTo(
            GREETING_STAGES.CURTAINS_OPENING,
            GREETING_STAGES.MESSAGE_COVER_APPEARS
          ),
        reducedMotion ? 480 : 2500
      );
    } else if (stage === GREETING_STAGES.MESSAGE_COVER_APPEARS) {
      schedule(
        () =>
          transitionTo(
            GREETING_STAGES.MESSAGE_COVER_APPEARS,
            GREETING_STAGES.ENVELOPE_OPENING
          ),
        reducedMotion ? 420 : 1080
      );
    } else if (stage === GREETING_STAGES.ENVELOPE_OPENING) {
      schedule(
        () =>
          transitionTo(
            GREETING_STAGES.ENVELOPE_OPENING,
            GREETING_STAGES.MESSAGE_CARD_EMERGES
          ),
        reducedMotion ? 400 : 1220
      );
    } else if (stage === GREETING_STAGES.MESSAGE_CARD_EMERGES) {
      schedule(
        () =>
          transitionTo(
            GREETING_STAGES.MESSAGE_CARD_EMERGES,
            GREETING_STAGES.MESSAGE_CARD_EXPANDS
          ),
        reducedMotion ? 420 : 1420
      );
    } else if (stage === GREETING_STAGES.MESSAGE_CARD_EXPANDS) {
      schedule(
        () =>
          transitionTo(
            GREETING_STAGES.MESSAGE_CARD_EXPANDS,
            GREETING_STAGES.FINAL_FESTIVAL_GREETING
          ),
        reducedMotion ? 420 : 1400
      );
    } else if (stage === GREETING_STAGES.FINAL_FESTIVAL_GREETING) {
      trackEvent("greeting_revealed", {
        festival_category: festival.category || festival.slug,
        language: isHindi ? "hi" : "en",
      });
    }

    return clearTimers;
  }, [
    isOpen,
    stage,
    countdownNum,
    reducedMotion,
    festival.category,
    festival.slug,
    isHindi,
    clearTimers,
    schedule,
    transitionTo,
    advanceCountdown,
  ]);

  // Escape key closes overlay only when close button is enabled
  useEffect(() => {
    if (!isOpen || !showCloseButton) return undefined;
    const onKeyDown = (event) => {
      if (event.key === "Escape" && onClose) {
        clearTimers();
        hasStartedRef.current = false;
        festivalAudio.stop();
        onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, showCloseButton, onClose, clearTimers]);

  // Original CTA click handler:
  // 1) Guard against duplicate clicks
  // 2) Silently unlock audio.mpeg so CURTAINS_OPENING can play without autoplay blocks
  // 3) Begin HIDE_INITIAL_TEXT (do NOT start audible music or countdown yet!)
  const handleStartSurprise = useCallback(() => {
    if (
      hasStartedRef.current ||
      stageRef.current !== GREETING_STAGES.INITIAL_SCREEN
    ) {
      return;
    }
    hasStartedRef.current = true;
    festivalAudio.unlock();
    trackEvent("surprise_opened", {
      festival_category: festival.category || festival.slug,
      language: isHindi ? "hi" : "en",
    });
    stageRef.current = GREETING_STAGES.HIDE_INITIAL_TEXT;
    setStage(GREETING_STAGES.HIDE_INITIAL_TEXT);
  }, [festival.category, festival.slug, isHindi]);

  // Animation / transition completion event handlers (primary driver!)
  const handleIntroTextAnimationEnd = useCallback(
    (event) => {
      if (stageRef.current !== GREETING_STAGES.HIDE_INITIAL_TEXT) return;
      if (
        event.animationName !== "sg-intro-text-out" &&
        event.animationName !== "sg-intro-reduced-out"
      ) {
        return;
      }
      clearTimers();
      schedule(
        () =>
          transitionTo(
            GREETING_STAGES.HIDE_INITIAL_TEXT,
            GREETING_STAGES.COUNTDOWN_3_2_1
          ),
        reducedMotion ? 80 : 220
      );
    },
    [clearTimers, reducedMotion, schedule, transitionTo]
  );

  const handleCountdownAnimationEnd = useCallback(
    (event) => {
      if (stageRef.current !== GREETING_STAGES.COUNTDOWN_3_2_1) return;
      if (
        event.animationName !== "sg-count-zoom" &&
        event.animationName !== "sg-count-reduced"
      ) {
        return;
      }
      advanceCountdown(countdownRef.current);
    },
    [advanceCountdown]
  );

  const handleClosedCurtainsAnimationEnd = useCallback(
    (event) => {
      if (stageRef.current !== GREETING_STAGES.CLOSED_CURTAINS) return;
      if (
        event.animationName !== "sg-curtain-stage-in" &&
        event.animationName !== "sg-curtain-reduced-in"
      ) {
        return;
      }
      clearTimers();
      schedule(
        () =>
          transitionTo(
            GREETING_STAGES.CLOSED_CURTAINS,
            GREETING_STAGES.CURTAINS_OPENING
          ),
        reducedMotion ? 100 : 180
      );
    },
    [clearTimers, reducedMotion, schedule, transitionTo]
  );

  const handleCurtainTransitionEnd = useCallback(
    (event) => {
      if (stageRef.current !== GREETING_STAGES.CURTAINS_OPENING) return;
      if (event.target !== event.currentTarget) return;
      if (event.propertyName !== "transform") return;
      clearTimers();
      schedule(
        () =>
          transitionTo(
            GREETING_STAGES.CURTAINS_OPENING,
            GREETING_STAGES.MESSAGE_COVER_APPEARS
          ),
        reducedMotion ? 60 : 120
      );
    },
    [clearTimers, reducedMotion, schedule, transitionTo]
  );

  const handleEnvelopeEnterAnimationEnd = useCallback(
    (event) => {
      if (stageRef.current !== GREETING_STAGES.MESSAGE_COVER_APPEARS) return;
      if (event.target !== event.currentTarget) return;
      if (
        event.animationName !== "sg-env-enter" &&
        event.animationName !== "sg-env-reduced-in"
      ) {
        return;
      }
      clearTimers();
      schedule(
        () =>
          transitionTo(
            GREETING_STAGES.MESSAGE_COVER_APPEARS,
            GREETING_STAGES.ENVELOPE_OPENING
          ),
        reducedMotion ? 80 : 140
      );
    },
    [clearTimers, reducedMotion, schedule, transitionTo]
  );

  const handleFlapTransitionEnd = useCallback(
    (event) => {
      if (stageRef.current !== GREETING_STAGES.ENVELOPE_OPENING) return;
      if (event.target !== event.currentTarget) return;
      if (event.propertyName !== "transform") return;
      clearTimers();
      schedule(
        () =>
          transitionTo(
            GREETING_STAGES.ENVELOPE_OPENING,
            GREETING_STAGES.MESSAGE_CARD_EMERGES
          ),
        reducedMotion ? 60 : 120
      );
    },
    [clearTimers, reducedMotion, schedule, transitionTo]
  );

  const handleLetterTransitionEnd = useCallback(
    (event) => {
      if (event.target !== event.currentTarget) return;
      if (event.propertyName !== "transform") return;
      if (stageRef.current === GREETING_STAGES.MESSAGE_CARD_EMERGES) {
        clearTimers();
        schedule(
          () =>
            transitionTo(
              GREETING_STAGES.MESSAGE_CARD_EMERGES,
              GREETING_STAGES.MESSAGE_CARD_EXPANDS
            ),
          reducedMotion ? 60 : 140
        );
      } else if (stageRef.current === GREETING_STAGES.MESSAGE_CARD_EXPANDS) {
        transitionTo(
          GREETING_STAGES.MESSAGE_CARD_EXPANDS,
          GREETING_STAGES.FINAL_FESTIVAL_GREETING
        );
      }
    },
    [clearTimers, reducedMotion, schedule, transitionTo]
  );

  // Clean up feedback & copied timers on unmount to prevent memory leaks
  useEffect(() => {
    return () => {
      if (feedbackTimerRef.current) {
        window.clearTimeout(feedbackTimerRef.current);
        feedbackTimerRef.current = null;
      }
      if (copiedTimerRef.current) {
        window.clearTimeout(copiedTimerRef.current);
        copiedTimerRef.current = null;
      }
    };
  }, []);

  const showTempFeedback = useCallback((text) => {
    setFeedback(text);
    if (feedbackTimerRef.current) {
      window.clearTimeout(feedbackTimerRef.current);
    }
    feedbackTimerRef.current = window.setTimeout(() => {
      setFeedback("");
      feedbackTimerRef.current = null;
    }, 3200);
  }, []);

  const copyToClipboard = useCallback(
    async (text, successNote) => {
      try {
        await navigator.clipboard.writeText(text);
        setCopied(true);
        showTempFeedback(successNote);
        if (copiedTimerRef.current) {
          window.clearTimeout(copiedTimerRef.current);
        }
        copiedTimerRef.current = window.setTimeout(() => {
          setCopied(false);
          copiedTimerRef.current = null;
        }, 2600);
      } catch {
        showTempFeedback(
          "Copy unavailable — please copy the link from the address bar."
        );
      }
    },
    [showTempFeedback]
  );

  const handleNativeShare = useCallback(async () => {
    if (canNativeShare) {
      try {
        await navigator.share({
          title: `Shubh Greetings – ${label}`,
          text: fullShareText,
          url: shareableUrl,
        });
        trackGreetingShared({
          occasion: "festival",
          sharingPlatform: "native",
          festivalCategory: festival.category || festival.slug,
          language: isHindi ? "hi" : "en",
        });
      } catch {
        // User canceled native share dialog
      }
    } else {
      trackGreetingShared({
        occasion: "festival",
        sharingPlatform: "copy_link",
        festivalCategory: festival.category || festival.slug,
        language: isHindi ? "hi" : "en",
      });
      copyToClipboard(fullShareText, "Greeting message & link copied!");
    }
  }, [canNativeShare, copyToClipboard, festival.category, festival.slug, fullShareText, isHindi, label, shareableUrl]);

  const handleInstagramShare = useCallback(async () => {
    trackGreetingShared({
      occasion: "festival",
      sharingPlatform: "instagram",
      festivalCategory: festival.category || festival.slug,
      language: isHindi ? "hi" : "en",
    });
    if (canNativeShare) {
      try {
        await navigator.share({
          title: `Shubh Greetings – ${label}`,
          text: fullShareText,
          url: shareableUrl,
        });
        return;
      } catch {
        // Fall through to copy workflow
      }
    }
    copyToClipboard(
      fullShareText,
      "Wish & link copied! Open Instagram to paste into your Story sticker or DM."
    );
  }, [canNativeShare, copyToClipboard, festival.category, festival.slug, fullShareText, isHindi, label, shareableUrl]);

  const handleCreateAnotherClick = useCallback(() => {
    clearTimers();
    hasStartedRef.current = false;
    festivalAudio.stop();
    stageRef.current = GREETING_STAGES.INITIAL_SCREEN;
    countdownRef.current = 3;
    setStage(GREETING_STAGES.INITIAL_SCREEN);
    setCountdownNum(3);
    setFeedback("");
    if (onCreateAnother) {
      onCreateAnother();
    } else {
      if (onClose) onClose();
      navigate(`/wishing?festival=${encodeURIComponent(festival.festivalKey)}`);
    }
  }, [clearTimers, festival.festivalKey, navigate, onClose, onCreateAnother]);

  if (!isOpen || typeof document === "undefined") return null;

  const introDisplaySender =
    cleanSender || (isHindi ? "आपके किसी खास" : "Someone special");
  const isInitialOrHiding =
    stage === GREETING_STAGES.INITIAL_SCREEN ||
    stage === GREETING_STAGES.HIDE_INITIAL_TEXT;
  const isHidingIntro = stage === GREETING_STAGES.HIDE_INITIAL_TEXT;
  const isCountdown = stage === GREETING_STAGES.COUNTDOWN_3_2_1;
  const isCurtainStage =
    stage === GREETING_STAGES.CLOSED_CURTAINS ||
    stage === GREETING_STAGES.CURTAINS_OPENING;
  const curtainsOpening = stage === GREETING_STAGES.CURTAINS_OPENING;
  const isEnvelopeStage = ENVELOPE_STAGES.has(stage);
  const envelopePhase = getEnvelopePhaseClass(stage);
  const isFinalStage = stage === GREETING_STAGES.FINAL_FESTIVAL_GREETING;

  const teaserSnippet = Array.from(body).slice(0, 74).join("");
  const teaserLine =
    body.length > 74 ? `${teaserSnippet.trim()}…` : teaserSnippet;

  return createPortal(
    <div
      className={`fs-overlay fs-stage-${stage.toLowerCase()} ${
        reducedMotion ? "is-reduced-motion" : ""
      }`}
      data-stage={stage}
      role="dialog"
      aria-modal="true"
      aria-label={`${festival.title} surprise greeting`}
      style={{
        background: festival.banner,
        "--fs-accent": festival.accent || "#fde68a",
        "--fs-tie": festival.tieColor || "#fbbf24",
      }}
    >
      {/* Persistent serene dark-to-festive background stage */}
      <img
        src={festival.image}
        alt=""
        aria-hidden="true"
        className={`fs-bg-image ${isInitialOrHiding || isCountdown ? "is-subdued" : ""}`}
      />
      <div
        className={`fs-scrim ${isInitialOrHiding || isCountdown ? "is-deep" : ""}`}
        aria-hidden="true"
      />
      <div
        className={`fs-stage-glow ${isCurtainStage || isEnvelopeStage || isFinalStage ? "is-active" : ""} ${
          isEnvelopeStage ? "is-intense" : ""
        }`}
        aria-hidden="true"
      />
      <div className="fs-frame-border" aria-hidden="true" />

      {/* Corner emblems shown only once the curtain reveal begins */}
      {(isCurtainStage || isEnvelopeStage || isFinalStage) && (
        <>
          <span className="fs-sparkle fs-sparkle-tl" aria-hidden="true">
            {deco.emblems[0]}
          </span>
          <span className="fs-sparkle fs-sparkle-tr" aria-hidden="true">
            {deco.emblems[1]}
          </span>
          <span className="fs-sparkle fs-sparkle-bl" aria-hidden="true">
            {deco.emblems[2]}
          </span>
          <span className="fs-sparkle fs-sparkle-br" aria-hidden="true">
            {deco.emblems[3]}
          </span>
        </>
      )}

      <FestivalParticles
        key={`fs-particles-${festival.slug}-${deco.particle}`}
        effect={deco.particle}
        active={isCountdown || isCurtainStage || isEnvelopeStage || isFinalStage}
      />

      {showCloseButton && onClose && (
        <button
          type="button"
          className="fs-close-floating"
          onClick={() => {
            clearTimers();
            hasStartedRef.current = false;
            festivalAudio.stop();
            onClose();
          }}
          aria-label="Close full-screen greeting"
        >
          <FaTimes aria-hidden="true" />
        </button>
      )}

      {/* ================= STAGE 1 & 2: INITIAL SURPRISE SCREEN -> HIDE TEXT ================= */}
      {isInitialOrHiding && (
        <div
          className={`fs-stage-panel fs-intro-panel ${
            isHidingIntro ? "is-leaving" : ""
          }`}
          aria-hidden={isHidingIntro}
        >
          <div className="fs-intro-gift-orb" aria-hidden="true">
            <span className="fs-intro-gift-icon">🎁</span>
          </div>

          <p className="fs-intro-festival-tag">
            <span aria-hidden="true">{deco.seal} </span>
            <span>
              {isHindi
                ? `${label} का विशेष सरप्राइज़`
                : `Special ${label} Surprise`}
            </span>
          </p>

          <h1
            className="fs-intro-heading"
            onAnimationEnd={handleIntroTextAnimationEnd}
          >
            {isHindi ? (
              <>
                <span className="fs-sender-highlight">
                  {introDisplaySender}
                </span>
                <span> ने आपके लिए कुछ भेजा है </span>
                <span aria-hidden="true">❤️</span>
              </>
            ) : (
              <>
                <span className="fs-sender-highlight">
                  {introDisplaySender}
                </span>
                <span> has sent something for you </span>
                <span aria-hidden="true">❤️</span>
              </>
            )}
          </h1>

          <p className="fs-intro-subtext">
            {isHindi
              ? "एक जादुई त्योहारी शुभकामना आपका इंतज़ार कर रही है।"
              : "A magical festive greeting is waiting just for you."}
          </p>

          <button
            type="button"
            className="fs-intro-btn"
            onClick={handleStartSurprise}
            disabled={isHidingIntro}
          >
            <span>
              {isHindi
                ? "✨ देखने के लिए क्लिक करें ✨"
                : "✨ Click to Open ✨"}
            </span>
          </button>
        </div>
      )}

      {/* ================= STAGE 3: ENHANCED ANIMATED COUNTDOWN (3 -> 2 -> 1) ================= */}
      {isCountdown && (
        <div
          className="fs-countdown-backdrop"
          aria-live="assertive"
          aria-label={`Opening in ${countdownNum}`}
        >
          <div className="fs-stage-panel fs-countdown-panel">
            <div
              key={`glow-${countdownNum}`}
              className="fs-countdown-glow"
              aria-hidden="true"
            />
            <div
              key={`ring-outer-${countdownNum}`}
              className="fs-countdown-ring fs-countdown-ring-outer"
              aria-hidden="true"
            />
            <div
              key={`ring-inner-${countdownNum}`}
              className="fs-countdown-ring fs-countdown-ring-inner"
              aria-hidden="true"
            />
            <div
              key={`sparks-${countdownNum}`}
              className="fs-countdown-sparks"
              aria-hidden="true"
            >
              {COUNTDOWN_SPARKLES.map((sp) => (
                <span
                  key={sp.id}
                  className="fs-countdown-spark"
                  style={{
                    "--cd-angle": sp.angle,
                    "--cd-dist": sp.dist,
                    "--cd-size": sp.size,
                    "--cd-delay": sp.delay,
                  }}
                />
              ))}
            </div>
            <span
              key={`count-${countdownNum}`}
              className="fs-countdown-number"
              onAnimationEnd={handleCountdownAnimationEnd}
            >
              {countdownNum}
            </span>
            <p className="fs-countdown-hint">
              {isHindi ? "तैयार हो जाइए..." : "Get ready..."}
            </p>
            <div className="fs-countdown-dots" aria-hidden="true">
              {[3, 2, 1].map((n) => (
                <span
                  key={n}
                  className={`fs-countdown-dot ${
                    n === countdownNum ? "is-active" : n > countdownNum ? "is-done" : ""
                  }`}
                />
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ================= STAGE 4: CLOSED CURTAINS -> CURTAINS OPENING + MUSIC ================= */}
      {isCurtainStage && (
        <div
          className={`fs-curtain-stage ${curtainsOpening ? "is-opening" : "is-closed"}`}
          onAnimationEnd={handleClosedCurtainsAnimationEnd}
        >
          {/* Left & Right Fabric Stage Curtains */}
          <div
            className={`fs-curtain fs-curtain-left ${
              curtainsOpening ? "open" : ""
            }`}
            style={{ "--curtain-bg": festival.curtain }}
            onTransitionEnd={handleCurtainTransitionEnd}
            aria-hidden="true"
          >
            <div className="fs-curtain-pleats" />
            <div className="fs-curtain-lighting" />
            <div className="fs-curtain-edge-trim" />
            <div className="fs-curtain-tie fs-curtain-tie-left">
              <span className="fs-curtain-cord" />
              <span className="fs-curtain-tassel" />
            </div>
          </div>

          <div
            className={`fs-curtain fs-curtain-right ${
              curtainsOpening ? "open" : ""
            }`}
            style={{ "--curtain-bg": festival.curtain }}
            aria-hidden="true"
          >
            <div className="fs-curtain-pleats" />
            <div className="fs-curtain-lighting" />
            <div className="fs-curtain-edge-trim" />
            <div className="fs-curtain-tie fs-curtain-tie-right">
              <span className="fs-curtain-cord" />
              <span className="fs-curtain-tassel" />
            </div>
          </div>

          {/* Center seam spotlight glow */}
          <div
            className={`fs-seam-glow ${curtainsOpening ? "active" : ""}`}
            aria-hidden="true"
          />

          {/* Top luxury stage rod & draped valance */}
          <div
            className={`fs-curtain-valance ${curtainsOpening ? "open" : ""}`}
            style={{ "--curtain-bg": festival.curtain }}
            aria-hidden="true"
          >
            <div className="fs-curtain-rod" />
            <div className="fs-curtain-pelmet" />
            <div className="fs-curtain-pelmet-trim" />
          </div>

          {/* Golden sparkle particles bursting out during curtain opening */}
          {curtainsOpening && (
            <div className="fs-golden-burst" aria-hidden="true">
              {GOLDEN_BURST_SPARKLES.map((sp) => (
                <span
                  key={sp.id}
                  className="fs-golden-spark"
                  style={{
                    left: sp.x,
                    top: sp.y,
                    width: sp.size,
                    height: sp.size,
                    "--spark-tx": sp.tx,
                    "--spark-ty": sp.ty,
                    "--spark-delay": sp.delay,
                    "--spark-dur": sp.dur,
                  }}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {/* ================= STAGE 5: MESSAGE COVER -> FLAP OPEN -> CARD EMERGES -> EXPANDS ================= */}
      {isEnvelopeStage && (
        <div
          className={`fs-stage-panel fs-envelope-panel phase-${envelopePhase}`}
          data-envelope-phase={envelopePhase}
          aria-label={
            isHindi
              ? "शुभकामना लिफ़ाफ़ा खुल रहा है"
              : "Opening greeting envelope"
          }
        >
          <div
            className="fs-env-scene"
            onAnimationEnd={handleEnvelopeEnterAnimationEnd}
          >
            {/* Soft radial glowing aura behind & around the envelope */}
            <div className="fs-env-aura" aria-hidden="true" />
            <div className="fs-env-light-beam" aria-hidden="true" />

            {/* Subtle twinkling golden sparkles framing the envelope */}
            <div className="fs-env-orbit" aria-hidden="true">
              {ENVELOPE_ORBIT_SPARKLES.map((sp) => (
                <span
                  key={sp.id}
                  className="fs-env-star"
                  style={{
                    left: sp.left,
                    top: sp.top,
                    animationDelay: sp.delay,
                  }}
                >
                  ✦
                </span>
              ))}
            </div>

            <div className="fs-env-wrapper">
              {/* Envelope Back & Velvet Interior Lining */}
              <div
                className="fs-env-back"
                style={{ background: festival.curtain }}
                aria-hidden="true"
              >
                <div className="fs-env-inner-glow" />
              </div>

              {/* Greeting Letter emerging and expanding smoothly to full screen */}
              <div
                className="fs-env-letter"
                onTransitionEnd={handleLetterTransitionEnd}
                aria-hidden="true"
              >
                <div className="fs-env-letter-inner">
                  <div className="fs-env-letter-frame">
                    <div className="fs-env-letter-art">
                      <img
                        src={festival.image}
                        alt=""
                        className="fs-env-card-img"
                      />
                    </div>
                    <p className="fs-env-letter-kicker">
                      {deco.emblems[0]} {deco.emblems[1]}
                    </p>
                    <span className="fs-env-card-title">
                      {isHindi ? `शुभ ${label}` : `Happy ${label}`}
                    </span>
                    <p className="fs-env-letter-snippet">{teaserLine}</p>
                    {cleanSender && (
                      <span className="fs-env-letter-from">
                        — {cleanSender}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Envelope Front Pocket Folds */}
              <div className="fs-env-front" aria-hidden="true">
                <span className="fs-env-fold fs-env-fold-left" />
                <span className="fs-env-fold fs-env-fold-right" />
                <span className="fs-env-fold fs-env-fold-bottom" />
              </div>

              {/* Hinged Top Triangular Flap with Embossed Festival Seal */}
              <div
                className="fs-env-flap"
                style={{ "--env-flap-color": festival.tieColor || "#fbbf24" }}
                onTransitionEnd={handleFlapTransitionEnd}
                aria-hidden="true"
              >
                <div className="fs-env-flap-face" />
                <span className="fs-env-seal">{deco.seal}</span>
              </div>
            </div>
          </div>

          <p className="fs-countdown-caption fs-env-caption">
            {envelopePhase === "enter"
              ? isHindi
                ? "आपके लिए एक खास संदेश..."
                : "A special letter has arrived for you..."
              : isHindi
              ? `${label} की शुभकामना खुल रही है...`
              : `Unveiling your ${label} wish...`}
          </p>
        </div>
      )}

      {/* ================= STAGE 6: FINAL FESTIVAL GREETING CARD ================= */}
      {isFinalStage && (
        <>
          {/* Soft dissolving veil matching the expanding letter for a seamless handoff */}
          <div className="fs-reveal-veil" aria-hidden="true" />

          <div className="fs-content">
            <div className="fs-card-surface">
              <div className="fs-card-sheen" aria-hidden="true" />

              <div className="fs-emoji-ribbon" aria-hidden="true">
                <span>{deco.emblems[0]}</span>
                <span>{deco.emblems[1]}</span>
                <span>{deco.emblems[2]}</span>
              </div>

              <div className="fs-artwork-pill">
                <img
                  src={festival.image}
                  alt={festival.title}
                  width="800"
                  height="500"
                />
              </div>

              <h1
                className="fs-title"
                style={{ color: festival.accent || "#fde68a" }}
              >
                {isHindi ? `शुभ ${label}` : `Happy ${label}`}
              </h1>

              <div className="fs-message-card">
                <p className={`fs-message ${isLongMessage ? "is-long" : ""}`}>
                  {body}
                </p>
              </div>

              {signOff && (
                <p className="fs-sender">
                  <span>
                    {isHindi
                      ? "सप्रेम शुभकामनाओं सहित, "
                      : "With love and best wishes, "}
                  </span>
                  <span className="fs-sender-highlight fs-sender-highlight-final">
                    {cleanSender}
                  </span>
                </p>
              )}

              {/* Compact Live Festival Countdown (hidden for Birthday & Anniversary) */}
              <FestivalGreetingCountdown
                festivalId={festival.id || festival.slug || festivalKey}
                festivalLabel={label}
                isHindi={isHindi}
                countryCode={country}
              />

              {/* 6-Icon Social Media Sharing Section */}
              <section
                className="fs-social-section"
                aria-label="Share this greeting"
              >
                <span className="fs-social-label">
                  {isHindi ? "अपनों के साथ शेयर करें" : "Share this wish"}
                </span>

                <div className="fs-social-row">
                  <a
                    href={`https://wa.me/?text=${encodeURIComponent(fullShareText)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="fs-social-item"
                    aria-label="Share on WhatsApp"
                    title="Share on WhatsApp"
                    onClick={() =>
                      trackGreetingShared({
                        occasion: "festival",
                        sharingPlatform: "whatsapp",
                        festivalCategory: festival.category || festival.slug,
                        language: isHindi ? "hi" : "en",
                      })
                    }
                  >
                    <span className="fs-social-circle fs-icon-whatsapp">
                      <FaWhatsapp aria-hidden="true" />
                    </span>
                    <span className="fs-social-name">WhatsApp</span>
                  </a>

                  <a
                    href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(
                      shareableUrl
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="fs-social-item"
                    aria-label="Share on Facebook"
                    title="Share on Facebook"
                    onClick={() =>
                      trackGreetingShared({
                        occasion: "festival",
                        sharingPlatform: "facebook",
                        festivalCategory: festival.category || festival.slug,
                        language: isHindi ? "hi" : "en",
                      })
                    }
                  >
                    <span className="fs-social-circle fs-icon-facebook">
                      <FaFacebookF aria-hidden="true" />
                    </span>
                    <span className="fs-social-name">Facebook</span>
                  </a>

                  <button
                    type="button"
                    className="fs-social-item"
                    onClick={handleInstagramShare}
                    aria-label="Share on Instagram"
                    title="Share on Instagram"
                  >
                    <span className="fs-social-circle fs-icon-instagram">
                      <FaInstagram aria-hidden="true" />
                    </span>
                    <span className="fs-social-name">Instagram</span>
                  </button>

                  <a
                    href={`https://t.me/share/url?url=${encodeURIComponent(
                      shareableUrl
                    )}&text=${encodeURIComponent(fullShareText)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="fs-social-item"
                    aria-label="Share on Telegram"
                    title="Share on Telegram"
                    onClick={() =>
                      trackGreetingShared({
                        occasion: "festival",
                        sharingPlatform: "telegram",
                        festivalCategory: festival.category || festival.slug,
                        language: isHindi ? "hi" : "en",
                      })
                    }
                  >
                    <span className="fs-social-circle fs-icon-telegram">
                      <FaTelegramPlane aria-hidden="true" />
                    </span>
                    <span className="fs-social-name">Telegram</span>
                  </a>

                  <button
                    type="button"
                    className="fs-social-item"
                    onClick={() => {
                      trackGreetingShared({
                        occasion: "festival",
                        sharingPlatform: "copy_link",
                        festivalCategory: festival.category || festival.slug,
                        language: isHindi ? "hi" : "en",
                      });
                      copyToClipboard(
                        shareableUrl,
                        isHindi
                          ? "छोटा शुभकामना लिंक कॉपी हो गया!"
                          : "Short greeting link copied!"
                      );
                    }}
                    aria-label="Copy greeting link"
                    title="Copy link"
                  >
                    <span className="fs-social-circle fs-icon-copy">
                      {copied ? (
                        <FaCheck aria-hidden="true" />
                      ) : (
                        <FaCopy aria-hidden="true" />
                      )}
                    </span>
                    <span className="fs-social-name">
                      {copied ? "Copied" : "Copy Link"}
                    </span>
                  </button>

                  {canNativeShare && (
                    <button
                      type="button"
                      className="fs-social-item"
                      onClick={handleNativeShare}
                      aria-label="More sharing options"
                      title="Native Share"
                    >
                      <span className="fs-social-circle fs-icon-native">
                        <FaShareAlt aria-hidden="true" />
                      </span>
                      <span className="fs-social-name">Share</span>
                    </button>
                  )}
                </div>
              </section>

              {feedback && (
                <p className="fs-feedback" role="status" aria-live="polite">
                  {feedback}
                </p>
              )}

              <button
                type="button"
                className="fs-action-btn"
                onClick={handleCreateAnotherClick}
              >
                <FaPlusCircle aria-hidden="true" />
                <span>{isHindi ? "नई शुभकामना बनाएँ" : "Create Another"}</span>
              </button>
            </div>
          </div>
        </>
      )}
    </div>,
    document.body
  );
}
