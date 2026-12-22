import React, { Suspense, lazy, useEffect, useMemo, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { FaGift, FaGlobe, FaHome, FaRedo, FaStar } from "react-icons/fa";
import {
  EVENT_CATEGORIES,
  FESTIVAL_CALENDAR,
  festivalAppliesToCountry,
} from "../data/festivalCalendar";
import {
  getFestivalByKey,
  getFestivalLabel,
  normalizeFestivalKey,
} from "../data/festivals";
import {
  getDefaultFestivalMessage,
  getSenderSignOff,
} from "../data/festivalMessages";
import { festivalAudio } from "../utils/festivalAudio";
import { trackEvent, trackGreetingCreated } from "../utils/analytics";
import {
  decodeWishCodeAsync,
  encodeWishCode,
  encodeWishCodeAsync,
  parseWishSearchParams,
  sanitizeWishText,
} from "../utils/wishLinkCodec";
import { usePreferences } from "../context/PreferencesContext";
import {
  getLocalizedCountryName,
  translateCategory,
} from "../data/translations";
import FestivalParticles from "../components/FestivalParticles";
import ScrollReveal from "../components/ScrollReveal";

const FullScreenGreeting = lazy(() => import("../components/FullScreenGreeting"));

function Wishing() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { language: appLanguage, country, countryMeta, t } = usePreferences();
  const hasExplicitLangParam =
    searchParams.has("lang") || searchParams.has("g");
  const initial = useMemo(() => parseWishSearchParams(searchParams), [searchParams]);
  const [showAllCountries, setShowAllCountries] = useState(false);

  const [senderName, setSenderName] = useState(initial.senderName);
  const [festival, setFestival] = useState(initial.festival);
  const [language, setLanguage] = useState(
    hasExplicitLangParam
      ? initial.language
      : appLanguage === "hi"
      ? "Hindi"
      : "English"
  );
  const [customMessage, setCustomMessage] = useState(
    initial.message ||
      (initial.festival
        ? getDefaultFestivalMessage(initial.festival, initial.language)
        : "")
  );
  const [hasCustomEdit, setHasCustomEdit] = useState(Boolean(initial.message));
  const [errors, setErrors] = useState({});
  const [invalidLinkNotice, setInvalidLinkNotice] = useState(
    Boolean(initial.invalidLink)
  );
  const [fullScreenOpen, setFullScreenOpen] = useState(
    initial.isSharedGreeting
  );
  const stopTimerRef = useRef(null);

  // Sync when opening a shared URL (compact ?g=... or legacy ?festival=...) or pressing Back
  useEffect(() => {
    let active = true;
    const parsed = parseWishSearchParams(searchParams);

    if (parsed.pendingCompressedCode) {
      decodeWishCodeAsync(parsed.pendingCompressedCode).then((decoded) => {
        if (!active) return;
        if (decoded) {
          setInvalidLinkNotice(false);
          setSenderName(decoded.senderName);
          setFestival(decoded.festival);
          setLanguage(decoded.language);
          setCustomMessage(
            decoded.message ||
              getDefaultFestivalMessage(decoded.festival, decoded.language)
          );
          setHasCustomEdit(Boolean(decoded.message));
          setFullScreenOpen(true);
        } else {
          setInvalidLinkNotice(true);
          setFullScreenOpen(false);
        }
      });
      return () => {
        active = false;
      };
    }

    setInvalidLinkNotice(Boolean(parsed.invalidLink));

    if (parsed.isSharedGreeting) {
      setSenderName(parsed.senderName);
      setFestival(parsed.festival);
      setLanguage(parsed.language);
      setCustomMessage(
        parsed.message ||
          getDefaultFestivalMessage(parsed.festival, parsed.language)
      );
      setHasCustomEdit(Boolean(parsed.message));
      setFullScreenOpen(true);
    } else {
      // Browser Back returned from full-screen greeting -> return to Wishing form
      // while preserving previously entered senderName, festival, language, and message.
      if (fullScreenOpen) {
        festivalAudio.stop();
        setFullScreenOpen(false);
      }
      if (parsed.festival) {
        setFestival(parsed.festival);
        setLanguage(parsed.language);
        if (!hasCustomEdit) {
          setCustomMessage(
            getDefaultFestivalMessage(parsed.festival, parsed.language)
          );
        }
      }
    }
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  // Do NOT eagerly download audio.mpeg on mount — keep initial Wishing page fast.
  // Music loads and unlocks on the user's surprise CTA click, and stops on unmount.
  // Prefetch FullScreenGreeting chunk during idle time so clicking Update feels instant.
  // Defer unmount stop by 0ms so React StrictMode dev double-mount never kills playback.
  useEffect(() => {
    if (stopTimerRef.current) {
      window.clearTimeout(stopTimerRef.current);
      stopTimerRef.current = null;
    }
    const prefetchTimer = window.setTimeout(() => {
      import("../components/FullScreenGreeting").catch(() => {});
    }, 300);
    return () => {
      window.clearTimeout(prefetchTimer);
      stopTimerRef.current = window.setTimeout(() => {
        festivalAudio.stop();
      }, 0);
    };
  }, []);

  const isHindi = language === "Hindi";
  const activeFestivalKey = festival || "Diwali";
  const festivalObj = useMemo(
    () => getFestivalByKey(activeFestivalKey),
    [activeFestivalKey]
  );
  const festivalLabel = useMemo(
    () => getFestivalLabel(activeFestivalKey, language),
    [activeFestivalKey, language]
  );
  const festivalDefaultMsg = useMemo(
    () => getDefaultFestivalMessage(activeFestivalKey, language),
    [activeFestivalKey, language]
  );

  const localizedCountry = getLocalizedCountryName(countryMeta, appLanguage);

  // Filter dropdown to the selected country's festivals by default.
  // Always keep the currently selected festival (e.g., from a shared link) selectable.
  const groupedCategories = useMemo(() => {
    const allowedFestivals = FESTIVAL_CALENDAR.filter(
      (f) =>
        showAllCountries ||
        festivalAppliesToCountry(f, country) ||
        (festival && f.name === festival)
    );
    return EVENT_CATEGORIES.filter((c) => c !== "All Events")
      .map((cat) => ({
        category: cat,
        items: allowedFestivals.filter((f) => f.category === cat),
      }))
      .filter((group) => group.items.length > 0);
  }, [country, showAllCountries, festival]);

  const displayMessage = customMessage.trim() || festivalDefaultMsg;
  const previewSignOff = useMemo(
    () =>
      getSenderSignOff({
        message: displayMessage,
        senderName,
        isHindi,
      }),
    [displayMessage, isHindi, senderName]
  );

  const handleFestivalChange = (nextKey) => {
    setFestival(nextKey);
    setErrors((prev) => ({ ...prev, festival: "" }));
    if (nextKey) {
      const meta = getFestivalByKey(nextKey);
      trackEvent("festival_selected", {
        festival_category: meta?.category || nextKey,
        language: isHindi ? "hi" : "en",
      });
    }
    // Only auto-load default message if user has NOT customized current message
    if (nextKey && (!hasCustomEdit || !customMessage.trim())) {
      setCustomMessage(getDefaultFestivalMessage(nextKey, language));
      setHasCustomEdit(false);
    }
  };

  const handleLanguageChange = (nextLang) => {
    setLanguage(nextLang);
    if (!hasCustomEdit && (festival || customMessage)) {
      setCustomMessage(
        getDefaultFestivalMessage(festival || "Diwali", nextLang)
      );
    }
  };

  const handleRestoreDefault = () => {
    setCustomMessage(getDefaultFestivalMessage(activeFestivalKey, language));
    setHasCustomEdit(false);
  };

  const validate = () => {
    const next = {};
    const trimmedSender = senderName.trim();
    if (!trimmedSender) {
      next.senderName = t("senderNameError");
    }
    if (!festival.trim()) {
      next.festival = t("selectFestivalError");
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!validate()) return;

    // Stop any previous playback before presenting the closed-curtain surprise screen.
    // Audio playback starts strictly when the user clicks the curtain-opening CTA.
    festivalAudio.stop();

    const cleanSender = sanitizeWishText(senderName, 60);
    const cleanFestival = normalizeFestivalKey(festival.trim());
    const cleanMessage = sanitizeWishText(customMessage, 420, true);
    const wishInput = {
      festivalKey: cleanFestival,
      language,
      senderName: cleanSender,
      customMessage: hasCustomEdit ? cleanMessage : "",
    };

    setSenderName(cleanSender);
    if (cleanMessage && hasCustomEdit) {
      setCustomMessage(cleanMessage);
    }
    setInvalidLinkNotice(false);

    // Push a single history entry with a compact ?g=... URL so browser/mobile Back
    // returns to the Wishing form with all entered data intact.
    const compactCode = encodeWishCode(wishInput);
    setSearchParams(
      compactCode ? { g: compactCode } : { festival: cleanFestival, view: "full" },
      { replace: fullScreenOpen }
    );

    // Upgrade to native deflate-raw compressed code when strictly shorter (async, seamless)
    if (hasCustomEdit && cleanMessage) {
      encodeWishCodeAsync(wishInput).then((betterCode) => {
        if (betterCode && compactCode && betterCode.length < compactCode.length) {
          setSearchParams({ g: betterCode }, { replace: true });
        }
      });
    }

    const createdMeta = getFestivalByKey(cleanFestival);
    trackGreetingCreated({
      occasion: "festival",
      festivalCategory: createdMeta?.category || cleanFestival,
      language: isHindi ? "hi" : "en",
    });

    setFullScreenOpen(true);
  };

  const handleCreateAnother = () => {
    festivalAudio.stop();
    setFullScreenOpen(false);
    setSenderName("");
    setFestival("");
    setCustomMessage("");
    setHasCustomEdit(false);
    setErrors({});
    setSearchParams({}, { replace: true });
  };

  if (fullScreenOpen) {
    return (
      <Suspense fallback={null}>
        <FullScreenGreeting
          isOpen
          showCloseButton={false}
          onCreateAnother={handleCreateAnother}
          festivalKey={activeFestivalKey}
          senderName={senderName.trim()}
          customMessage={hasCustomEdit ? customMessage : ""}
          language={language}
        />
      </Suspense>
    );
  }

  const isModifiedFromDefault =
    festival && customMessage.trim() !== festivalDefaultMsg.trim();

  return (
    <div>
      <section className="page-hero">
        <span className="hero-deco-dot hero-deco-1" aria-hidden="true" />
        <span className="hero-deco-dot hero-deco-2" aria-hidden="true" />
        <span className="hero-deco-dot hero-deco-3" aria-hidden="true" />
        <div className="container page-hero-inner">
          <span className="hero-pill-tag">
            <FaStar aria-hidden="true" />
            <span>{t("wishingTag")}</span>
          </span>
          <h1>{t("wishingTitle")}</h1>
          <p>{t("wishingSubtitle")}</p>
        </div>
      </section>

      <section className="section">
        {invalidLinkNotice && (
          <div className="container" style={{ marginBottom: "1rem" }}>
            <div
              className="alert-inline alert-error"
              role="alert"
              style={{
                alignItems: "center",
                justifyContent: "space-between",
                flexWrap: "wrap",
                gap: "0.75rem",
              }}
            >
              <span>
                {isHindi
                  ? "यह शुभकामना लिंक अधूरा या अमान्य है। आप नीचे से एक नई शुभकामना बना सकते हैं।"
                  : "This greeting link looks incomplete or invalid. You can create a fresh greeting below."}
              </span>
              <Link
                to="/"
                className="btn btn-outline"
                style={{
                  textDecoration: "none",
                  background: "var(--surface)",
                  color: "var(--text-primary)",
                  padding: "0.45rem 0.9rem",
                  fontSize: "0.85rem",
                  flexShrink: 0,
                }}
              >
                <FaHome aria-hidden="true" />
                <span>{isHindi ? "होम पेज" : "Return Home"}</span>
              </Link>
            </div>
          </div>
        )}
        <div className="container wishing-layout">
          {/* Exact required order: 1. Sender Name -> 2. Festival Name -> 3. Greeting Message -> 4. Update */}
          <ScrollReveal>
            <div className="surface-card">
              <div
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: "0.75rem",
                  marginBottom: "1.25rem",
                }}
              >
                <div>
                  <h2 style={{ margin: 0, fontSize: "1.3rem" }}>
                    {t("customizeGreeting")}
                  </h2>
                  <p
                    style={{
                      margin: "0.2rem 0 0",
                      fontSize: "0.84rem",
                      color: "var(--text-muted)",
                    }}
                  >
                    {t("wishingAutoLoadHint")}
                  </p>
                </div>

                <div
                  className="lang-toggle"
                  role="group"
                  aria-label={t("greetingLangLabel")}
                >
                  <button
                    type="button"
                    className={!isHindi ? "active" : ""}
                    onClick={() => handleLanguageChange("English")}
                    aria-pressed={!isHindi}
                  >
                    English
                  </button>
                  <button
                    type="button"
                    className={isHindi ? "active" : ""}
                    onClick={() => handleLanguageChange("Hindi")}
                    aria-pressed={isHindi}
                  >
                    हिन्दी
                  </button>
                </div>
              </div>

              <form className="form-grid" onSubmit={handleSubmit} noValidate>
                {/* 1. Sender Name (Mandatory) */}
                <div className="form-group">
                  <label htmlFor="wish-sender-name" className="form-label">
                    <span>{t("senderNameLabel")}</span>
                  </label>
                  <input
                    id="wish-sender-name"
                    type="text"
                    required
                    maxLength={60}
                    className={`form-control ${
                      errors.senderName ? "has-error" : ""
                    }`}
                    placeholder={t("senderNamePlaceholder")}
                    value={senderName}
                    onChange={(e) => {
                      setSenderName(e.target.value);
                      if (errors.senderName) {
                        setErrors((prev) => ({ ...prev, senderName: "" }));
                      }
                    }}
                  />
                  {errors.senderName && (
                    <p className="form-error" role="alert">
                      {errors.senderName}
                    </p>
                  )}
                </div>

                {/* 2. Festival Name (country-scoped by default, toggleable to All Countries) */}
                <div className="form-group">
                  <div
                    style={{
                      display: "flex",
                      flexWrap: "wrap",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: "0.45rem",
                    }}
                  >
                    <label htmlFor="wish-festival" className="form-label" style={{ margin: 0 }}>
                      <span>{t("selectFestivalLabel")}</span>
                    </label>
                    <div
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "0.35rem",
                      }}
                    >
                      <button
                        type="button"
                        className={`preset-chip ${!showAllCountries ? "active" : ""}`}
                        onClick={() => setShowAllCountries(false)}
                        aria-pressed={!showAllCountries}
                        style={
                          !showAllCountries
                            ? {
                                background: "var(--primary-soft)",
                                borderColor: "var(--primary)",
                                color: "var(--heading-accent)",
                                fontWeight: 600,
                              }
                            : undefined
                        }
                      >
                        <span aria-hidden="true">{countryMeta.flag}</span>{" "}
                        {localizedCountry}
                      </button>
                      <button
                        type="button"
                        className={`preset-chip ${showAllCountries ? "active" : ""}`}
                        onClick={() => setShowAllCountries(true)}
                        aria-pressed={showAllCountries}
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: "0.3rem",
                          ...(showAllCountries
                            ? {
                                background: "var(--primary-soft)",
                                borderColor: "var(--primary)",
                                color: "var(--heading-accent)",
                                fontWeight: 600,
                              }
                            : {}),
                        }}
                      >
                        <FaGlobe aria-hidden="true" size={10} />
                        <span>{t("showingAllCountries")}</span>
                      </button>
                    </div>
                  </div>
                  <select
                    id="wish-festival"
                    required
                    className={`form-control ${
                      errors.festival ? "has-error" : ""
                    }`}
                    value={festival}
                    onChange={(e) => handleFestivalChange(e.target.value)}
                  >
                    <option value="">{t("selectFestivalPlaceholder")}</option>
                    {groupedCategories.map(({ category, items }) =>
                      items.length ? (
                        <optgroup
                          key={category}
                          label={translateCategory(appLanguage, category)}
                        >
                          {items.map((item) => (
                            <option key={item.id} value={item.name}>
                              {isHindi ? item.nameHi : item.name}
                            </option>
                          ))}
                        </optgroup>
                      ) : null
                    )}
                  </select>
                  {errors.festival && (
                    <p className="form-error" role="alert">
                      {errors.festival}
                    </p>
                  )}
                </div>

                {/* 3. Greeting Message */}
                <div className="form-group">
                  <label htmlFor="wish-message" className="form-label">
                    <span>{t("yourMessageLabel")}</span>
                    <span className="form-label-opt">
                      {Array.from(customMessage).length}/420
                    </span>
                  </label>
                  <textarea
                    id="wish-message"
                    rows={5}
                    maxLength={420}
                    className="form-control"
                    placeholder={festivalDefaultMsg}
                    value={customMessage}
                    onChange={(e) => {
                      const nextVal = e.target.value;
                      setCustomMessage(nextVal);
                      setHasCustomEdit(Boolean(nextVal.trim()));
                    }}
                  />
                  {isModifiedFromDefault && (
                    <div style={{ display: "flex", justifyContent: "flex-end" }}>
                      <button
                        type="button"
                        className="preset-chip"
                        onClick={handleRestoreDefault}
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: "0.35rem",
                        }}
                      >
                        <FaRedo aria-hidden="true" size={10} />
                        <span>{t("restoreDefault")}</span>
                      </button>
                    </div>
                  )}
                </div>

                {/* 4. Update Button */}
                <button type="submit" className="btn btn-primary btn-block">
                  <FaGift aria-hidden="true" />
                  <span>{t("updateBtn")}</span>
                </button>
              </form>
            </div>
          </ScrollReveal>

          {/* Live Greeting Preview */}
          <ScrollReveal delay={80}>
            <div
              className="wish-stage"
              style={{ background: festivalObj.banner }}
              aria-live="polite"
            >
              <FestivalParticles
                key={`preview-particles-${festivalObj.slug}`}
                effect={festivalObj.effect}
                active
              />
              <div className="wish-banner-content">
                <div
                  style={{
                    width: "min(270px, 84%)",
                    aspectRatio: "16 / 10",
                    margin: "0 auto 0.9rem",
                    borderRadius: "0.75rem",
                    overflow: "hidden",
                    border: "2px solid rgba(255,255,255,0.34)",
                    boxShadow: "0 12px 30px rgba(0,0,0,0.3)",
                  }}
                >
                  <img
                    src={festivalObj.image}
                    alt={festivalObj.title}
                    style={{
                      width: "100%",
                      height: "100%",
                      objectFit: "cover",
                    }}
                    width="800"
                    height="500"
                  />
                </div>

                <span className="preview-badge">
                  <FaStar aria-hidden="true" size={10} />
                  <span>{t("livePreview")}</span>
                </span>

                <h2
                  className="wish-greeting-title"
                  style={{ color: festivalObj.accent }}
                >
                  {isHindi
                    ? `शुभ ${festivalLabel}`
                    : `Happy ${festivalLabel}`}
                </h2>

                <div className="wish-message-box">
                  <p style={{ margin: 0 }}>{displayMessage}</p>
                </div>

                {previewSignOff && (
                  <p className="wish-sender">
                    <span>
                      {isHindi
                        ? "सप्रेम शुभकामनाओं सहित, "
                        : "With love and best wishes, "}
                    </span>
                    <span className="wish-sender-name">
                      {senderName.trim()}
                    </span>
                  </p>
                )}
              </div>
            </div>
          </ScrollReveal>
        </div>
      </section>
    </div>
  );
}

export default Wishing;
