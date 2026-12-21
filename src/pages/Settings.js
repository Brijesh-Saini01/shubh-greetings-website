import React, { useEffect, useState } from "react";
import {
  FaCheckCircle,
  FaGlobe,
  FaRedo,
  FaSave,
  FaShieldAlt,
  FaUndo,
} from "react-icons/fa";
import { usePreferences } from "../context/PreferencesContext";
import {
  getCountryMeta,
  getLanguageDisplayLabel,
} from "../data/preferencesConfig";
import {
  CountrySelector,
  LanguageSelector,
} from "../components/PreferencesSelector";
import ScrollReveal from "../components/ScrollReveal";

export default function Settings() {
  const {
    language,
    country,
    suggestions,
    savePreferences,
    resetPreferences,
    openWelcomeModal,
    t,
  } = usePreferences();

  const [draftLanguage, setDraftLanguage] = useState(language);
  const [draftCountry, setDraftCountry] = useState(country);
  const [feedback, setFeedback] = useState(null);

  useEffect(() => {
    setDraftLanguage(language);
    setDraftCountry(country);
  }, [language, country]);

  const draftCountryMeta = getCountryMeta(draftCountry);
  const draftLangDisplay = getLanguageDisplayLabel(draftLanguage);
  const hasChanges = draftLanguage !== language || draftCountry !== country;

  const handleSave = (event) => {
    event.preventDefault();
    savePreferences({
      language: draftLanguage,
      country: draftCountry,
    });
    setFeedback({ type: "success", key: "preferencesSaved" });
  };

  const handleReset = () => {
    const next = resetPreferences();
    setDraftLanguage(next.language);
    setDraftCountry(next.country);
    setFeedback({ type: "info", key: "preferencesReset" });
  };

  return (
    <div>
      <section className="page-hero">
        <span className="hero-deco-dot hero-deco-1" aria-hidden="true" />
        <span className="hero-deco-dot hero-deco-2" aria-hidden="true" />
        <div className="container page-hero-inner">
          <span className="hero-pill-tag">
            <FaGlobe aria-hidden="true" />
            <span>{t("settingsTitle")}</span>
          </span>
          <h1>{t("settingsPageTitle")}</h1>
          <p>{t("settingsPageSubtitle")}</p>
        </div>
      </section>

      <section className="section">
        <div className="container sg-settings-wrap">
          <ScrollReveal>
            <form className="surface-card" onSubmit={handleSave}>
              <div style={{ marginBottom: "1.25rem" }}>
                <h2 style={{ margin: "0 0 0.25rem", fontSize: "1.35rem" }}>
                  <span aria-hidden="true">🌐</span> {t("settingsTitle")}
                </h2>
                <p
                  style={{
                    margin: 0,
                    fontSize: "0.9rem",
                    color: "var(--text-secondary)",
                  }}
                >
                  {t("settingsSubtitle")}
                </p>
              </div>

              {feedback && (
                <div
                  className="alert-inline alert-success"
                  role="status"
                  aria-live="polite"
                  style={{ marginBottom: "1.25rem" }}
                >
                  <FaCheckCircle aria-hidden="true" />
                  <span>{t(feedback.key)}</span>
                </div>
              )}

              {/* Language Selection */}
              <div className="form-group" style={{ marginBottom: "1.5rem" }}>
                <label className="form-label" style={{ fontSize: "0.98rem" }}>
                  <span>
                    <span aria-hidden="true">🌐</span> {t("languageLabel")}
                  </span>
                </label>
                <LanguageSelector
                  value={draftLanguage}
                  onChange={(nextLang) => {
                    setDraftLanguage(nextLang);
                    setFeedback(null);
                  }}
                  suggestedCode={
                    suggestions.languageWasSuggested ? suggestions.language : null
                  }
                  uiLanguage={language}
                  compact
                />
              </div>

              {/* Country Selection */}
              <div className="form-group" style={{ marginBottom: "1.5rem" }}>
                <label
                  htmlFor="settings-country-select"
                  className="form-label"
                  style={{ fontSize: "0.98rem" }}
                >
                  <span>
                    <span aria-hidden="true">🌍</span> {t("countryLabel")}
                  </span>
                </label>
                <CountrySelector
                  id="settings-country-select"
                  value={draftCountry}
                  onChange={(nextCountry) => {
                    setDraftCountry(nextCountry);
                    setFeedback(null);
                  }}
                  suggestedCode={
                    suggestions.countryWasSuggested ? suggestions.country : null
                  }
                  uiLanguage={language}
                />
              </div>

              {/* Live Summary */}
              <div className="sg-summary-card" style={{ marginBottom: 0 }}>
                <div
                  style={{
                    fontSize: "0.75rem",
                    fontWeight: 700,
                    textTransform: "uppercase",
                    letterSpacing: "0.06em",
                    color: "var(--text-muted)",
                    marginBottom: "0.55rem",
                  }}
                >
                  {t("currentSelection")}
                </div>
                <div className="sg-summary-row">
                  <span className="sg-summary-label">
                    <span aria-hidden="true">🌐</span> {t("summaryLanguage")}:
                  </span>
                  <strong className="sg-summary-value">{draftLangDisplay}</strong>
                </div>
                <div className="sg-summary-divider" />
                <div className="sg-summary-row">
                  <span className="sg-summary-label">
                    <span aria-hidden="true">🌍</span> {t("summaryCountry")}:
                  </span>
                  <strong className="sg-summary-value">
                    {draftCountryMeta.name}{" "}
                    <span aria-hidden="true">{draftCountryMeta.flag}</span>
                  </strong>
                </div>
              </div>

              <div className="sg-settings-actions">
                <div className="sg-settings-actions-left">
                  <button type="submit" className="btn btn-primary">
                    <FaSave aria-hidden="true" />
                    <span>
                      {t("savePreferences")}
                      {hasChanges ? " *" : ""}
                    </span>
                  </button>
                  <button
                    type="button"
                    className="btn btn-outline"
                    onClick={handleReset}
                  >
                    <FaUndo aria-hidden="true" />
                    <span>{t("resetDefaults")}</span>
                  </button>
                </div>

                <button
                  type="button"
                  className="sg-btn-skip"
                  onClick={openWelcomeModal}
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "0.4rem",
                  }}
                >
                  <FaRedo aria-hidden="true" size={11} />
                  <span>{t("reopenWelcome")}</span>
                </button>
              </div>
            </form>
          </ScrollReveal>

          <ScrollReveal delay={60}>
            <div className="surface-card">
              <div
                style={{
                  display: "flex",
                  alignItems: "flex-start",
                  gap: "0.85rem",
                }}
              >
                <span className="feature-icon" style={{ marginBottom: 0 }}>
                  <FaShieldAlt aria-hidden="true" />
                </span>
                <div>
                  <h3 style={{ margin: "0 0 0.3rem", fontSize: "1.05rem" }}>
                    {t("privacyNoteTitle")}
                  </h3>
                  <p
                    style={{
                      margin: 0,
                      fontSize: "0.9rem",
                      color: "var(--text-secondary)",
                    }}
                  >
                    {t("privacyNoteBody")}
                  </p>
                </div>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </section>
    </div>
  );
}
