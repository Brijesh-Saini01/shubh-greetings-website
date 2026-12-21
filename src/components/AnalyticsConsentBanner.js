import React, { useState } from "react";
import {
  getAnalyticsConsent,
  isAnalyticsConfigured,
  setAnalyticsConsent,
} from "../utils/analytics";

export default function AnalyticsConsentBanner() {
  const [consent, setConsent] = useState(() => getAnalyticsConsent());

  // Only show when GA4 Measurement ID is configured and user hasn't chosen yet
  if (!isAnalyticsConfigured() || consent) {
    return null;
  }

  const handleChoice = (choice) => {
    setAnalyticsConsent(choice);
    setConsent(choice);
  };

  return (
    <div
      role="region"
      aria-label="Analytics privacy consent"
      style={{
        position: "fixed",
        left: "1rem",
        right: "1rem",
        bottom: "1rem",
        zIndex: 1800,
        maxWidth: "560px",
        margin: "0 auto",
        padding: "0.9rem 1.1rem",
        borderRadius: "0.9rem",
        background: "var(--surface-card, #0f172a)",
        color: "var(--text-primary, #f8fafc)",
        border: "1px solid var(--border, rgba(148,163,184,0.35))",
        boxShadow: "0 16px 40px rgba(0, 0, 0, 0.24)",
        display: "flex",
        flexWrap: "wrap",
        alignItems: "center",
        justifyContent: "space-between",
        gap: "0.75rem",
        fontSize: "0.85rem",
      }}
    >
      <p style={{ margin: 0, flex: "1 1 260px", lineHeight: 1.45 }}>
        We use privacy-friendly analytics to improve Shubh Greetings. No personal
        names, emails, messages, or photos are ever collected.
      </p>
      <div style={{ display: "inline-flex", gap: "0.5rem" }}>
        <button
          type="button"
          className="btn btn-outline"
          style={{ padding: "0.4rem 0.85rem", fontSize: "0.82rem" }}
          onClick={() => handleChoice("denied")}
        >
          Decline
        </button>
        <button
          type="button"
          className="btn btn-primary"
          style={{ padding: "0.4rem 0.85rem", fontSize: "0.82rem" }}
          onClick={() => handleChoice("granted")}
        >
          Accept
        </button>
      </div>
    </div>
  );
}
