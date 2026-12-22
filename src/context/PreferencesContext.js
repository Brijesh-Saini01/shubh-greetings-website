import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  detectBrowserSuggestions,
  getCountryMeta,
  getLanguageMeta,
  normalizeCountry,
  normalizeLanguage,
  PREFERENCES_STORAGE_KEY,
} from "../data/preferencesConfig";
import { translate } from "../data/translations";
import { trackEvent } from "../utils/analytics";

const PreferencesContext = createContext(null);

// On-demand Google Font loader for secondary Indic scripts so English/Hindi users
// don't download 7 extra webfont stylesheets on initial page load.
const INDIC_FONT_FAMILIES = {
  gu: "Noto+Sans+Gujarati:wght@400;600;700",
  pa: "Noto+Sans+Gurmukhi:wght@400;600;700",
  bn: "Noto+Sans+Bengali:wght@400;600;700",
  ta: "Noto+Sans+Tamil:wght@400;600;700",
  te: "Noto+Sans+Telugu:wght@400;600;700",
  kn: "Noto+Sans+Kannada:wght@400;600;700",
  ml: "Noto+Sans+Malayalam:wght@400;600;700",
};

function ensureScriptFontLoaded(langCode) {
  if (typeof document === "undefined") return;
  const family = INDIC_FONT_FAMILIES[langCode];
  if (!family) return;
  const id = `sg-font-${langCode}`;
  if (document.getElementById(id)) return;
  const link = document.createElement("link");
  link.id = id;
  link.rel = "stylesheet";
  link.href = `https://fonts.googleapis.com/css2?family=${family}&display=swap`;
  document.head.appendChild(link);
}

function readStoredPreferences(suggestions) {
  const defaultState = {
    language: "en",
    country: suggestions.country || "IN",
    hasCompletedOnboarding: false,
  };

  if (typeof window === "undefined") {
    return defaultState;
  }

  try {
    const raw = window.localStorage.getItem(PREFERENCES_STORAGE_KEY);
    if (!raw) {
      return defaultState;
    }
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") {
      return defaultState;
    }

    // Support both canonical `hasCompletedOnboarding` and legacy keys
    const completed = Boolean(
      parsed.hasCompletedOnboarding ||
        parsed.onboardingComplete ||
        parsed.skipped
    );

    return {
      language: normalizeLanguage(parsed.language || "en"),
      country: normalizeCountry(parsed.country || suggestions.country || "IN"),
      hasCompletedOnboarding: completed,
    };
  } catch {
    return defaultState;
  }
}

function writeStoredPreferences(next) {
  try {
    if (typeof window === "undefined") return;
    const payload = {
      language: normalizeLanguage(next.language),
      country: normalizeCountry(next.country),
      hasCompletedOnboarding: Boolean(next.hasCompletedOnboarding),
    };
    window.localStorage.setItem(
      PREFERENCES_STORAGE_KEY,
      JSON.stringify(payload)
    );
  } catch {
    // Ignore storage errors (private mode / quota exceeded)
  }
}

export function PreferencesProvider({ children }) {
  const suggestions = useMemo(() => detectBrowserSuggestions(), []);
  const [prefs, setPrefs] = useState(() => readStoredPreferences(suggestions));
  const [modalForcedOpen, setModalForcedOpen] = useState(false);

  const language = prefs.language;
  const country = prefs.country;
  const languageMeta = useMemo(() => getLanguageMeta(language), [language]);
  const countryMeta = useMemo(() => getCountryMeta(country), [country]);
  const showWelcomeModal = !prefs.hasCompletedOnboarding || modalForcedOpen;

  // Keep <html lang="..."> synced for accessibility & lazy-load Indic script fonts on demand
  useEffect(() => {
    if (typeof document !== "undefined") {
      document.documentElement.setAttribute("lang", language);
      ensureScriptFontLoaded(language);
    }
  }, [language]);

  const savePreferences = useCallback(
    ({ language: nextLang, country: nextCountry }) => {
      setPrefs((prev) => {
        const resolvedLang = normalizeLanguage(nextLang || prev.language);
        const resolvedCountry = normalizeCountry(nextCountry || prev.country);
        if (resolvedLang !== prev.language) {
          trackEvent("language_changed", { language: resolvedLang });
        }
        if (resolvedCountry !== prev.country) {
          trackEvent("country_changed", { country: resolvedCountry });
        }
        const updated = {
          language: resolvedLang,
          country: resolvedCountry,
          hasCompletedOnboarding: true,
        };
        writeStoredPreferences(updated);
        return updated;
      });
      setModalForcedOpen(false);
    },
    []
  );

  // Skip uses default language ("en") and browser-suggested country,
  // and marks onboarding complete so the popup does not repeatedly reappear.
  const skipWelcome = useCallback(() => {
    const updated = {
      language: "en",
      country: normalizeCountry(suggestions.country || "IN"),
      hasCompletedOnboarding: true,
    };
    setPrefs(updated);
    writeStoredPreferences(updated);
    setModalForcedOpen(false);
  }, [suggestions.country]);

  const resetPreferences = useCallback(() => {
    const updated = {
      language: normalizeLanguage(suggestions.language || "en"),
      country: normalizeCountry(suggestions.country || "IN"),
      hasCompletedOnboarding: true,
    };
    setPrefs(updated);
    writeStoredPreferences(updated);
    return updated;
  }, [suggestions.country, suggestions.language]);

  const openWelcomeModal = useCallback(() => {
    setModalForcedOpen(true);
  }, []);

  const closeWelcomeModal = useCallback(() => {
    setModalForcedOpen(false);
  }, []);

  const t = useCallback(
    (key, vars = null) => translate(language, key, vars),
    [language]
  );

  const value = useMemo(
    () => ({
      language,
      languageName: languageMeta.name,
      languageMeta,
      country,
      countryMeta,
      suggestions,
      showWelcomeModal,
      hasCompletedOnboarding: prefs.hasCompletedOnboarding,
      savePreferences,
      skipWelcome,
      resetPreferences,
      openWelcomeModal,
      closeWelcomeModal,
      t,
    }),
    [
      language,
      languageMeta,
      country,
      countryMeta,
      suggestions,
      showWelcomeModal,
      prefs.hasCompletedOnboarding,
      savePreferences,
      skipWelcome,
      resetPreferences,
      openWelcomeModal,
      closeWelcomeModal,
      t,
    ]
  );

  return (
    <PreferencesContext.Provider value={value}>
      {children}
    </PreferencesContext.Provider>
  );
}

export function usePreferences() {
  const ctx = useContext(PreferencesContext);
  if (!ctx) {
    throw new Error("usePreferences must be used within a PreferencesProvider");
  }
  return ctx;
}
