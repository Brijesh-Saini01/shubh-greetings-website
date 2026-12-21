import React, { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import {
  FaArrowLeft,
  FaCheck,
  FaCopy,
  FaDownload,
  FaFacebookF,
  FaInstagram,
  FaPlusCircle,
  FaShareAlt,
  FaTelegramPlane,
  FaVolumeMute,
  FaVolumeUp,
  FaWhatsapp,
} from "react-icons/fa";
import {
  getGreetingParts,
  getOccasionMeta,
} from "../data/celebrationsConfig";
import { celebrationAudio } from "../utils/celebrationAudio";
import { exportStudioCard } from "../utils/celebrationImage";
import {
  trackGreetingDownloaded,
  trackGreetingShared,
} from "../utils/analytics";
import CelebrationCanvasEditor from "./CelebrationCanvasEditor";

function buildLocalShareUrl(greeting) {
  if (typeof window === "undefined") return "";
  const params = new URLSearchParams();
  params.set("occasion", greeting.occasion);
  params.set("sender", (greeting.senderName || "").slice(0, 60));
  params.set("recipient", (greeting.recipientName || "").slice(0, 60));
  params.set("rel", greeting.relationship || "");
  params.set("lang", greeting.language || "en");
  params.set("style", greeting.style || "heartfelt");
  params.set("bg", greeting.backgroundId || "birthday-balloons");
  params.set("anim", greeting.animation || "confetti");
  if (greeting.occasionDate) params.set("date", greeting.occasionDate);
  if (greeting.message) params.set("msg", greeting.message.slice(0, 420));
  params.set("view", "full");
  return `${window.location.origin}/celebrations?${params.toString()}`;
}

export default function CelebrationFullScreen({
  greeting,
  onBack,
  onCreateAnother,
}) {
  const [revealed, setRevealed] = useState(false);
  const [muted, setMuted] = useState(greeting.audio === "soft-none");
  const [copied, setCopied] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [statusMsg, setStatusMsg] = useState("");

  const occMeta = useMemo(() => getOccasionMeta(greeting.occasion), [greeting.occasion]);
  const gParts = useMemo(
    () => getGreetingParts(greeting.occasion, greeting.language),
    [greeting.occasion, greeting.language]
  );

  const shareUrl = useMemo(() => buildLocalShareUrl(greeting), [greeting]);
  const shareText = useMemo(() => {
    return [
      `${occMeta.emoji} ${gParts.prefix}${greeting.recipientName ? `, ${greeting.recipientName}` : ""}!`,
      greeting.message || "",
      greeting.senderName ? `${gParts.from} ${greeting.senderName}` : "",
      shareUrl,
    ]
      .filter(Boolean)
      .join("\n\n");
  }, [occMeta.emoji, gParts, greeting.recipientName, greeting.message, greeting.senderName, shareUrl]);

  const canNativeShare =
    typeof navigator !== "undefined" && typeof navigator.share === "function";

  // Elegant card-opening entrance + safe audio lifecycle
  useEffect(() => {
    const prevBody = document.body.style.overflow;
    const prevHtml = document.documentElement.style.overflow;
    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";

    const openTimer = window.setTimeout(() => setRevealed(true), 80);

    if (greeting.audio && greeting.audio !== "soft-none" && !muted) {
      celebrationAudio.start(greeting.audio);
    } else {
      celebrationAudio.stop();
    }

    return () => {
      window.clearTimeout(openTimer);
      document.body.style.overflow = prevBody;
      document.documentElement.style.overflow = prevHtml;
      celebrationAudio.stop();
    };
  }, [greeting.audio, muted]);

  const toggleAudio = () => {
    setMuted((prev) => {
      const next = !prev;
      if (next) celebrationAudio.stop();
      else celebrationAudio.start(greeting.audio);
      return next;
    });
  };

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
      setStatusMsg(
        "Link copied! Note: text details are encoded in the URL (uploaded photos stay local unless downloaded)."
      );
      window.setTimeout(() => setCopied(false), 2600);
    } catch {
      setStatusMsg("Could not copy automatically. Please copy the URL manually.");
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
        // Fallback to download/copy instructions
      }
    }
    try {
      await navigator.clipboard.writeText(shareText);
    } catch {
      // Ignore clipboard failure
    }
    setStatusMsg(
      "Instagram web does not support direct posting. Download PNG/JPG or paste the copied message into a DM/Story!"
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
      setStatusMsg(
        ok
          ? `Downloaded high-resolution ${format.toUpperCase()} card!`
          : "Could not export image in this browser."
      );
    } catch {
      setStatusMsg("Image export failed. Please try again.");
    } finally {
      setExporting(false);
    }
  };

  const floatingEmojis = useMemo(() => {
    if (greeting.animation === "hearts") return ["❤️", "💕", "💖", "💗"];
    if (greeting.animation === "balloons") return ["🎈", "🎉", "🎈", "✨"];
    if (greeting.animation === "petals") return ["🌸", "🌺", "🌼", "🌸"];
    if (greeting.animation === "confetti") return ["🎊", "🎉", "✨", "🌟"];
    return ["✨", "🌟", "✨", "💫"];
  }, [greeting.animation]);

  const content = (
    <div
      className={`sg-cel-fs-overlay ${revealed ? "is-revealed" : ""}`}
      role="dialog"
      aria-modal="true"
      aria-label={`${gParts.prefix} full-screen greeting`}
    >
      <div className="sg-cel-fs-scrim" aria-hidden="true" />

      {floatingEmojis.map((em, i) => (
        <span
          key={`${em}-${i}`}
          className={`sg-cel-sticker sg-cel-st-${i + 1}`}
          aria-hidden="true"
        >
          {em}
        </span>
      ))}

      {/* Top Controls */}
      <div className="sg-cel-fs-topbar">
        <button
          type="button"
          className="sg-cel-fs-pill-btn"
          onClick={() => {
            celebrationAudio.stop();
            onBack();
          }}
        >
          <FaArrowLeft aria-hidden="true" />
          <span>Back to Editor</span>
        </button>

        {greeting.audio && greeting.audio !== "soft-none" && (
          <button
            type="button"
            className="sg-cel-fs-pill-btn"
            onClick={toggleAudio}
            aria-label={muted ? "Unmute music" : "Mute music"}
          >
            {muted ? <FaVolumeMute aria-hidden="true" /> : <FaVolumeUp aria-hidden="true" />}
            <span>{muted ? "Muted" : "Music On"}</span>
          </button>
        )}
      </div>

      {/* Main Animated Presentation Card */}
      <div className={`sg-studio-fs-shell ${revealed ? "is-revealed" : ""}`}>
        <div className="sg-studio-fs-card-frame">
          <CelebrationCanvasEditor
            design={greeting}
            interactive={false}
            zoom={1}
          />
        </div>

        {/* Sharing & Export Bar */}
        <div className="sg-cel-fs-share-row" style={{ marginTop: "0.95rem" }}>
          <button
            type="button"
            className="sg-cel-fs-share-btn"
            disabled={exporting}
            onClick={() => handleExport("png")}
          >
            <FaDownload aria-hidden="true" />
            <span>Download PNG</span>
          </button>
          <button
            type="button"
            className="sg-cel-fs-share-btn"
            disabled={exporting}
            onClick={() => handleExport("jpg")}
          >
            <FaDownload aria-hidden="true" />
            <span>Download JPG</span>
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
          <p className="sg-cel-fs-status" role="status" aria-live="polite" style={{ marginTop: "0.55rem", textAlign: "center" }}>
            {statusMsg}
          </p>
        )}

        <div className="sg-cel-fs-footer-btns" style={{ marginTop: "0.75rem" }}>
          <button
            type="button"
            className="btn btn-gold"
            onClick={() => {
              celebrationAudio.stop();
              onCreateAnother();
            }}
          >
            <FaPlusCircle aria-hidden="true" />
            <span>Create Another</span>
          </button>
          <button
            type="button"
            className="btn btn-ghost-light"
            onClick={() => {
              celebrationAudio.stop();
              onBack();
            }}
          >
            <FaArrowLeft aria-hidden="true" />
            <span>Back</span>
          </button>
        </div>
      </div>
    </div>
  );

  return typeof document !== "undefined"
    ? createPortal(content, document.body)
    : content;
}
