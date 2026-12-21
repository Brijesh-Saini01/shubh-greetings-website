import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { FaArrowLeft, FaArrowRight, FaCheckCircle, FaShieldAlt } from "react-icons/fa";
import { usePreferences } from "../context/PreferencesContext";
import {
  getCountryMeta,
  getLanguageDisplayLabel,
} from "../data/preferencesConfig";
import { translate } from "../data/translations";
import { CountrySelector, LanguageSelector } from "./PreferencesSelector";

export default function WelcomeModal() {
  const {
    showWelcomeModal,
    language,
    country,
    suggestions,
    hasCompletedOnboarding,
    savePreferences,
    skipWelcome,
    closeWelcomeModal,
  } = usePreferences();

  const [step, setStep] = useState(1);
  // Step 1 defaults to English when no preference is saved yet
  const [draftLanguage, setDraftLanguage] = useState("en");
  const [draftCountry, setDraftCountry] = useState(suggestions.country || "IN");

  useEffect(() => {
    if (showWelcomeModal) {
      setStep(1);
      setDraftLanguage(hasCompletedOnboarding ? language : "en");
      setDraftCountry(
        hasCompletedOnboarding ? country : suggestions.country || "IN"
      );
    }
  }, [
    showWelcomeModal,
    hasCompletedOnboarding,
    language,
    country,
    suggestions.country,
  ]);

  // Lock body scroll when popup is open
  useEffect(() => {
    if (!showWelcomeModal) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (event) => {
      if (event.key === "Escape") {
        if (hasCompletedOnboarding) {
          closeWelcomeModal();
        } else {
          skipWelcome();
        }
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [showWelcomeModal, hasCompletedOnboarding, closeWelcomeModal, skipWelcome]);

  if (!showWelcomeModal) return null;

  const uiLang = draftLanguage;
  const t = (key, vars = null) => translate(uiLang, key, vars);
  const selectedCountryMeta = getCountryMeta(draftCountry);
  const selectedLangDisplay = getLanguageDisplayLabel(draftLanguage);

  const handleContinue = () => {
    savePreferences({
      language: draftLanguage,
      country: draftCountry,
    });
  };

  const handleSkip = () => {
    if (hasCompletedOnboarding) {
      closeWelcomeModal();
    } else {
      skipWelcome();
    }
  };

  const modalContent = (
    <div
      className="sg-welcome-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="sg-welcome-heading"
    >
      {/* Festive decorative background accents */}
      <span className="sg-welcome-sparkle sg-sp-1" aria-hidden="true">✨</span>
      <span className="sg-welcome-sparkle sg-sp-2" aria-hidden="true">🪔</span>
      <span className="sg-welcome-sparkle sg-sp-3" aria-hidden="true">🎉</span>
      <span className="sg-welcome-sparkle sg-sp-4" aria-hidden="true">🌟</span>

      <div className="sg-welcome-card">
        {/* Top festive accent bar */}
        <div className="sg-welcome-ribbon" aria-hidden="true" />

        {/* Header with logo */}
        <div className="sg-welcome-header">
          <div className="sg-welcome-logo-wrap">
            <img
              src="/logo.png"
              alt="Shubh Greetings logo"
              className="sg-welcome-logo"
              width="60"
              height="60"
            />
          </div>
          <h2 id="sg-welcome-heading" className="sg-welcome-title">
            {t("welcomeTitle")} 🎉
          </h2>
          <p className="sg-welcome-subtitle">{t("welcomeSubtitle")}</p>

          {/* 3-Step progress indicator */}
          <div className="sg-welcome-steps" aria-label={t("stepOf", { current: step, total: 3 })}>
            {[1, 2, 3].map((num) => (
              <div
                key={num}
                className={`sg-step-pill ${
                  step === num
                    ? "is-active"
                    : step > num
                    ? "is-done"
                    : ""
                }`}
              >
                <span className="sg-step-dot">{step > num ? "✓" : num}</span>
              </div>
            ))}
            <span className="sg-step-label">
              {t("stepOf", { current: step, total: 3 })}
            </span>
          </div>
        </div>

        {/* Step Body */}
        <div className="sg-welcome-body" key={`step-${step}`}>
          {step === 1 && (
            <div className="sg-step-panel">
              <h3 className="sg-step-heading">
                <span aria-hidden="true">🌐</span> {t("stepLanguageTitle")}
              </h3>
              <p className="sg-step-desc">{t("stepLanguageSubtitle")}</p>
              <LanguageSelector
                value={draftLanguage}
                onChange={setDraftLanguage}
                suggestedCode={
                  suggestions.languageWasSuggested ? suggestions.language : null
                }
                uiLanguage={uiLang}
              />
            </div>
          )}

          {step === 2 && (
            <div className="sg-step-panel">
              <h3 className="sg-step-heading">
                <span aria-hidden="true">🌍</span> {t("stepCountryTitle")}
              </h3>
              <p className="sg-step-desc">{t("stepCountrySubtitle")}</p>
              <CountrySelector
                id="welcome-country-select"
                value={draftCountry}
                onChange={setDraftCountry}
                suggestedCode={
                  suggestions.countryWasSuggested ? suggestions.country : null
                }
                uiLanguage={uiLang}
              />
              <div className="sg-privacy-pill">
                <FaShieldAlt aria-hidden="true" size={12} />
                <span>{t("suggestedBadge")}</span>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="sg-step-panel">
              <h3 className="sg-step-heading">
                <FaCheckCircle
                  aria-hidden="true"
                  style={{ color: "var(--primary)", verticalAlign: "-2px" }}
                />{" "}
                {t("stepConfirmTitle")}
              </h3>
              <p className="sg-step-desc">{t("stepConfirmSubtitle")}</p>

              <div className="sg-summary-card">
                <div className="sg-summary-row">
                  <span className="sg-summary-label">
                    <span aria-hidden="true">🌐</span> {t("summaryLanguage")}:
                  </span>
                  <strong className="sg-summary-value">
                    {selectedLangDisplay}
                  </strong>
                </div>
                <div className="sg-summary-divider" />
                <div className="sg-summary-row">
                  <span className="sg-summary-label">
                    <span aria-hidden="true">🌍</span> {t("summaryCountry")}:
                  </span>
                  <strong className="sg-summary-value">
                    {selectedCountryMeta.name}{" "}
                    <span aria-hidden="true">{selectedCountryMeta.flag}</span>
                  </strong>
                </div>
              </div>

              <div className="sg-privacy-pill">
                <FaShieldAlt aria-hidden="true" size={12} />
                <span>{t("privacyNoLocation")}</span>
              </div>
            </div>
          )}
        </div>

        {/* Footer Controls */}
        <div className="sg-welcome-footer">
          {step === 1 && (
            <>
              <button
                type="button"
                className="sg-btn-skip"
                onClick={handleSkip}
              >
                {t("skipForNow")}
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => setStep(2)}
              >
                <span>{t("nextBtn")}</span>
                <FaArrowRight aria-hidden="true" size={12} />
              </button>
            </>
          )}

          {step === 2 && (
            <>
              <div className="sg-footer-left-group">
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => setStep(1)}
                >
                  <FaArrowLeft aria-hidden="true" size={12} />
                  <span>{t("backBtn")}</span>
                </button>
                <button
                  type="button"
                  className="sg-btn-skip"
                  onClick={handleSkip}
                >
                  {t("skipForNow")}
                </button>
              </div>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => setStep(3)}
              >
                <span>{t("nextBtn")}</span>
                <FaArrowRight aria-hidden="true" size={12} />
              </button>
            </>
          )}

          {step === 3 && (
            <>
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => setStep(2)}
              >
                <FaArrowLeft aria-hidden="true" size={12} />
                <span>{t("backBtn")}</span>
              </button>
              <div className="sg-footer-right-group">
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={handleSkip}
                >
                  {t("skipForNow")}
                </button>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={handleContinue}
                >
                  <span>{t("continueBtn")} →</span>
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );

  return typeof document !== "undefined"
    ? createPortal(modalContent, document.body)
    : modalContent;
}
