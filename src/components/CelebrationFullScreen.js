import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  FaCheck,
  FaCopy,
  FaDownload,
  FaEdit,
  FaFacebookF,
  FaInstagram,
  FaPlusCircle,
  FaShareAlt,
  FaTelegramPlane,
  FaWhatsapp,
} from "react-icons/fa";
import {
  getGreetingParts,
  getOccasionMeta,
} from "../data/celebrationsConfig";
import { celebrationAudio } from "../utils/celebrationAudio";
import {
  buildCelebrationShareInvite,
  buildCompactCelebrationUrl,
  buildCompactCelebrationUrlAsync,
} from "../utils/celebrationLinkCodec";
import { exportStudioCard } from "../utils/celebrationImage";
import {
  trackGreetingDownloaded,
  trackGreetingShared,
} from "../utils/analytics";
import CelebrationCanvasEditor from "./CelebrationCanvasEditor";

export const CELEBRATION_STAGES = {
  CREATE_WISHING_CLICKED: "CREATE_WISHING_CLICKED",
  PREPARING_GREETING: "PREPARING_GREETING",
  ANIMATED_TRANSITION: "ANIMATED_TRANSITION",
  FULL_SCREEN_GREETING_REVEAL: "FULL_SCREEN_GREETING_REVEAL",
  FINAL_GREETING_VISIBLE: "FINAL_GREETING_VISIBLE",
};

const TRANSITION_SPARKLES = [
  { id: 1, x: "50%", y: "48%", tx: "-32vw", ty: "-26vh", size: "10px", delay: "0.02s" },
  { id: 2, x: "50%", y: "48%", tx: "34vw", ty: "-22vh", size: "11px", delay: "0.06s" },
  { id: 3, x: "50%", y: "50%", tx: "-28vw", ty: "24vh", size: "9px", delay: "0.08s" },
  { id: 4, x: "50%", y: "50%", tx: "30vw", ty: "22vh", size: "10px", delay: "0.04s" },
  { id: 5, x: "50%", y: "46%", tx: "-16vw", ty: "-32vh", size: "12px", delay: "0.1s" },
  { id: 6, x: "50%", y: "46%", tx: "18vw", ty: "-30vh", size: "12px", delay: "0.09s" },
  { id: 7, x: "50%", y: "52%", tx: "-38vw", ty: "4vh", size: "8px", delay: "0.12s" },
  { id: 8, x: "50%", y: "52%", tx: "38vw", ty: "-4vh", size: "8px", delay: "0.11s" },
];

function prefersReducedMotion() {
  return (
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

function setMetaContent(selector, value) {
  if (typeof document === "undefined") return null;
  const el = document.querySelector(selector);
  if (!el) return null;
  const prev = el.getAttribute("content");
  el.setAttribute("content", value);
  return { el, prev };
}

export default function CelebrationFullScreen({
  greeting,
  onBack,
  onCreateAnother,
}) {
  const [stage, setStage] = useState(CELEBRATION_STAGES.CREATE_WISHING_CLICKED);
  const [copied, setCopied] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [statusMsg, setStatusMsg] = useState("");
  const [compressedShareUrl, setCompressedShareUrl] = useState("");
  const timersRef = useRef([]);
  const copyTimerRef = useRef(null);
  const statusTimerRef = useRef(null);

  const reducedMotion = useMemo(() => prefersReducedMotion(), []);
  const occMeta = useMemo(() => getOccasionMeta(greeting.occasion), [greeting.occasion]);
  const gParts = useMemo(
    () => getGreetingParts(greeting.occasion, greeting.language),
    [greeting.occasion, greeting.language]
  );
  const isHindi = greeting.language === "hi";

  const syncShareUrl = useMemo(() => {
    if (typeof window === "undefined") return "";
    return buildCompactCelebrationUrl({
      origin: window.location.origin,
      greeting,
    });
  }, [greeting]);

  useEffect(() => {
    let active = true;
    setCompressedShareUrl("");
    if (typeof window === "undefined" || !(greeting.message || "").trim()) {
      return () => {
        active = false;
      };
    }
    buildCompactCelebrationUrlAsync({
      origin: window.location.origin,
      greeting,
    }).then((asyncUrl) => {
      if (active && asyncUrl && asyncUrl.length < syncShareUrl.length) {
        setCompressedShareUrl(asyncUrl);
      }
    });
    return () => {
      active = false;
    };
  }, [greeting, syncShareUrl]);

  const shareUrl = compressedShareUrl || syncShareUrl;

  const shareText = useMemo(
    () =>
      buildCelebrationShareInvite({
        occasionLabel: occMeta.shortLabel || occMeta.label,
        emoji: occMeta.emoji,
        recipientName: greeting.recipientName,
        senderName: greeting.senderName,
        isHindi,
        url: shareUrl,
      }),
    [occMeta, greeting.recipientName, greeting.senderName, isHindi, shareUrl]
  );

  const canNativeShare =
    typeof navigator !== "undefined" && typeof navigator.share === "function";

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  }, []);

  // Update dynamic document metadata while viewing greeting (restored on exit)
  useEffect(() => {
    if (typeof document === "undefined") return undefined;
    const prevTitle = document.title;
    const recipient = (greeting.recipientName || "").trim();
    const sender = (greeting.senderName || "").trim();
    const nextTitle = recipient
      ? `${occMeta.emoji} ${gParts.prefix}, ${recipient}! — Shubh Greetings`
      : `${occMeta.emoji} ${gParts.prefix} — Shubh Greetings`;
    const nextDesc = sender
      ? `${sender} sent a personalized ${occMeta.shortLabel || occMeta.label} greeting on Shubh Greetings.`
      : `Open a personalized ${occMeta.shortLabel || occMeta.label} greeting on Shubh Greetings.`;

    document.title = nextTitle;
    const savedMetas = [
      setMetaContent('meta[name="description"]', nextDesc),
      setMetaContent('meta[property="og:title"]', nextTitle),
      setMetaContent('meta[property="og:description"]', nextDesc),
    ].filter(Boolean);

    return () => {
      document.title = prevTitle;
      savedMetas.forEach(({ el, prev }) => {
        if (prev === null) el.removeAttribute("content");
        else el.setAttribute("content", prev);
      });
    };
  }, [occMeta, gParts.prefix, greeting.recipientName, greeting.senderName]);

  // Fast, elegant 5-stage animated reveal sequence + scroll lock + smart music lifecycle
  useEffect(() => {
    const prevBody = document.body.style.overflow;
    const prevHtml = document.documentElement.style.overflow;
    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";

    clearTimers();
    const schedule = (fn, delay) => {
      const id = window.setTimeout(fn, delay);
      timersRef.current.push(id);
    };

    const tPrep = reducedMotion ? 40 : 120;
    const tTrans = reducedMotion ? 120 : 380;
    const tReveal = reducedMotion ? 220 : 860;
    const tFinal = reducedMotion ? 340 : 1240;

    schedule(() => setStage(CELEBRATION_STAGES.PREPARING_GREETING), tPrep);
    schedule(() => {
      setStage(CELEBRATION_STAGES.ANIMATED_TRANSITION);
      // Start music cleanly once transition begins (only if enabled & allowed)
      if (greeting.audio && greeting.audio !== "soft-none") {
        celebrationAudio.start(greeting.audio, { fromStart: true });
      }
    }, tTrans);
    schedule(() => setStage(CELEBRATION_STAGES.FULL_SCREEN_GREETING_REVEAL), tReveal);
    schedule(() => setStage(CELEBRATION_STAGES.FINAL_GREETING_VISIBLE), tFinal);

    const onKeyDown = (event) => {
      if (event.key === "Escape") {
        clearTimers();
        celebrationAudio.stop();
        onBack();
      }
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      clearTimers();
      window.removeEventListener("keydown", onKeyDown);
      if (copyTimerRef.current) {
        window.clearTimeout(copyTimerRef.current);
        copyTimerRef.current = null;
      }
      if (statusTimerRef.current) {
        window.clearTimeout(statusTimerRef.current);
        statusTimerRef.current = null;
      }
      document.body.style.overflow = prevBody;
      document.documentElement.style.overflow = prevHtml;
      celebrationAudio.stop();
    };
  }, [greeting.audio, reducedMotion, clearTimers, onBack]);

  const showStatus = useCallback((msg) => {
    setStatusMsg(msg);
    if (statusTimerRef.current) {
      window.clearTimeout(statusTimerRef.current);
    }
    statusTimerRef.current = window.setTimeout(() => {
      setStatusMsg("");
      statusTimerRef.current = null;
    }, 3400);
  }, []);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      trackGreetingShared({
        occasion: greeting.occasion,
        sharingPlatform: "copy_link",
        relationshipCategory: greeting.relationship,
        language: greeting.language,
      });
      showStatus(
        isHindi
          ? "छोटा शुभकामना लिंक कॉपी हो गया! (फ़ोटो केवल डिवाइस पर सुरक्षित रहती है)"
          : "Short greeting link copied! (Uploaded photos stay local unless downloaded.)"
      );
      if (copyTimerRef.current) {
        window.clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = window.setTimeout(() => {
        setCopied(false);
        copyTimerRef.current = null;
      }, 2600);
    } catch {
      showStatus("Could not copy automatically. Please copy the URL manually.");
    }
  };

  const handleInstagramShare = async () => {
    trackGreetingShared({
      occasion: greeting.occasion,
      sharingPlatform: "instagram",
      relationshipCategory: greeting.relationship,
      language: greeting.language,
    });
    if (canNativeShare) {
      try {
        await navigator.share({
          title: `${gParts.prefix} — ${greeting.recipientName}`,
          text: shareText,
          url: shareUrl,
        });
        return;
      } catch {
        // Fall through to copy instructions
      }
    }
    try {
      await navigator.clipboard.writeText(shareText);
    } catch {
      // Ignore clipboard failure
    }
    showStatus(
      "Message & link copied! Paste into Instagram DM/Story or download PNG/JPG."
    );
  };

  const handleNativeShare = async () => {
    if (!canNativeShare) return;
    try {
      await navigator.share({
        title: `${gParts.prefix} — ${greeting.recipientName}`,
        text: shareText,
        url: shareUrl,
      });
      trackGreetingShared({
        occasion: greeting.occasion,
        sharingPlatform: "native",
        relationshipCategory: greeting.relationship,
        language: greeting.language,
      });
    } catch {
      // Dismissed
    }
  };

  const handleExport = async (format) => {
    setExporting(true);
    setStatusMsg("");
    const safeSlug = (greeting.recipientName || greeting.occasion)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
    try {
      const ok = await exportStudioCard({
        design: greeting,
        format,
        fileName: `shubh-${greeting.occasion}-${safeSlug || "wish"}`,
      });
      if (ok) {
        trackGreetingDownloaded({
          occasion: greeting.occasion,
          downloadFormat: format,
          relationshipCategory: greeting.relationship,
        });
      }
      showStatus(
        ok
          ? `Downloaded high-resolution ${format.toUpperCase()} card!`
          : "Could not export image in this browser."
      );
    } catch {
      showStatus("Image export failed. Please try again.");
    } finally {
      setExporting(false);
    }
  };

  const isPreparing =
    stage === CELEBRATION_STAGES.CREATE_WISHING_CLICKED ||
    stage === CELEBRATION_STAGES.PREPARING_GREETING;
  const isTransitioning = stage === CELEBRATION_STAGES.ANIMATED_TRANSITION;
  const isRevealing =
    stage === CELEBRATION_STAGES.FULL_SCREEN_GREETING_REVEAL ||
    stage === CELEBRATION_STAGES.FINAL_GREETING_VISIBLE;
  const isFinal = stage === CELEBRATION_STAGES.FINAL_GREETING_VISIBLE;

  const content = (
    <div
      className={`sg-cel-fs-overlay sg-cel-stage-${stage.toLowerCase()} ${
        isRevealing ? "is-revealed" : ""
      } ${reducedMotion ? "is-reduced-motion" : ""}`}
      data-stage={stage}
      role="dialog"
      aria-modal="true"
      aria-label={`${gParts.prefix} full-screen greeting`}
    >
      <div className="sg-cel-fs-ambient" aria-hidden="true" />
      <div className="sg-cel-fs-scrim" aria-hidden="true" />

      {/* Stage 1 & 2: Brief Preparing Greeting Glow */}
      {isPreparing && (
        <div className="sg-cel-prep-layer" aria-live="polite">
          <div className="sg-cel-prep-orb" aria-hidden="true">
            <span>{occMeta.emoji}</span>
          </div>
          <p className="sg-cel-prep-text">
            {isHindi ? "आपकी शुभकामना तैयार हो रही है..." : "Preparing your special wish..."}
          </p>
        </div>
      )}

      {/* Stage 3: Elegant Sparkle & Light Transition Burst */}
      {isTransitioning && (
        <div className="sg-cel-transition-burst" aria-hidden="true">
          <div className="sg-cel-light-flash" />
          {TRANSITION_SPARKLES.map((sp) => (
            <span
              key={sp.id}
              className="sg-cel-burst-spark"
              style={{
                left: sp.x,
                top: sp.y,
                width: sp.size,
                height: sp.size,
                "--sp-tx": sp.tx,
                "--sp-ty": sp.ty,
                "--sp-delay": sp.delay,
              }}
            />
          ))}
        </div>
      )}

      {/* Stage 4 & 5: Completely Distraction-Free Full-Screen Greeting */}
      {isRevealing && (
        <div className={`sg-studio-fs-shell ${isFinal ? "is-final" : "is-entering"}`}>
          <div className="sg-studio-fs-card-frame">
            <CelebrationCanvasEditor
              design={greeting}
              interactive={false}
              zoom={1}
            />
          </div>

          <div className={`sg-cel-fs-actions-tray ${isFinal ? "is-visible" : ""}`}>
            <div className="sg-cel-fs-share-row">
              <button
                type="button"
                className="sg-cel-fs-share-btn"
                disabled={exporting}
                onClick={() => handleExport("png")}
              >
                <FaDownload aria-hidden="true" />
                <span>PNG</span>
              </button>
              <button
                type="button"
                className="sg-cel-fs-share-btn"
                disabled={exporting}
                onClick={() => handleExport("jpg")}
              >
                <FaDownload aria-hidden="true" />
                <span>JPG</span>
              </button>
              <a
                href={`https://wa.me/?text=${encodeURIComponent(shareText)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="sg-cel-fs-share-btn"
                onClick={() =>
                  trackGreetingShared({
                    occasion: greeting.occasion,
                    sharingPlatform: "whatsapp",
                    relationshipCategory: greeting.relationship,
                    language: greeting.language,
                  })
                }
              >
                <FaWhatsapp aria-hidden="true" />
                <span>WhatsApp</span>
              </a>
              <a
                href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="sg-cel-fs-share-btn"
                onClick={() =>
                  trackGreetingShared({
                    occasion: greeting.occasion,
                    sharingPlatform: "facebook",
                    relationshipCategory: greeting.relationship,
                    language: greeting.language,
                  })
                }
              >
                <FaFacebookF aria-hidden="true" />
                <span>Facebook</span>
              </a>
              <a
                href={`https://t.me/share/url?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(shareText)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="sg-cel-fs-share-btn"
                onClick={() =>
                  trackGreetingShared({
                    occasion: greeting.occasion,
                    sharingPlatform: "telegram",
                    relationshipCategory: greeting.relationship,
                    language: greeting.language,
                  })
                }
              >
                <FaTelegramPlane aria-hidden="true" />
                <span>Telegram</span>
              </a>
              <button
                type="button"
                className="sg-cel-fs-share-btn"
                onClick={handleInstagramShare}
              >
                <FaInstagram aria-hidden="true" />
                <span>Instagram</span>
              </button>
              <button
                type="button"
                className="sg-cel-fs-share-btn"
                onClick={handleCopy}
              >
                {copied ? <FaCheck aria-hidden="true" /> : <FaCopy aria-hidden="true" />}
                <span>{copied ? "Copied" : "Copy Link"}</span>
              </button>
              {canNativeShare && (
                <button
                  type="button"
                  className="sg-cel-fs-share-btn"
                  onClick={handleNativeShare}
                >
                  <FaShareAlt aria-hidden="true" />
                  <span>Share</span>
                </button>
              )}
            </div>

            {statusMsg && (
              <p className="sg-cel-fs-status" role="status" aria-live="polite">
                {statusMsg}
              </p>
            )}

            <div className="sg-cel-fs-exit-row">
              <button
                type="button"
                className="sg-cel-fs-quiet-btn"
                onClick={() => {
                  clearTimers();
                  celebrationAudio.stop();
                  onBack();
                }}
              >
                <FaEdit aria-hidden="true" />
                <span>Edit Greeting</span>
              </button>
              <button
                type="button"
                className="sg-cel-fs-quiet-btn is-accent"
                onClick={() => {
                  clearTimers();
                  celebrationAudio.stop();
                  onCreateAnother();
                }}
              >
                <FaPlusCircle aria-hidden="true" />
                <span>Create Another</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );

  return typeof document !== "undefined"
    ? createPortal(content, document.body)
    : content;
}
