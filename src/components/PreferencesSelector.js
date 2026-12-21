import React, { useEffect, useMemo, useRef, useState } from "react";
import { FaCheck, FaChevronDown, FaSearch, FaTimes } from "react-icons/fa";
import {
  getCountryMeta,
  LANGUAGES,
  OTHER_COUNTRIES,
  POPULAR_COUNTRIES,
} from "../data/preferencesConfig";
import { translate } from "../data/translations";

export function LanguageSelector({
  value,
  onChange,
  suggestedCode = null,
  uiLanguage = "en",
  compact = false,
}) {
  return (
    <div
      className={`sg-lang-grid ${compact ? "is-compact" : ""}`}
      role="radiogroup"
      aria-label={translate(uiLanguage, "languageLabel")}
    >
      {LANGUAGES.map((lang) => {
        const isSelected = value === lang.code;
        const isSuggested =
          suggestedCode && suggestedCode === lang.code && lang.code !== "en";
        return (
          <button
            key={lang.code}
            type="button"
            role="radio"
            aria-checked={isSelected}
            className={`sg-lang-card ${isSelected ? "is-selected" : ""}`}
            onClick={() => onChange(lang.code)}
          >
            <span className="sg-lang-flag" aria-hidden="true">
              {lang.flag}
            </span>
            <span className="sg-lang-text">
              <span className="sg-lang-native">{lang.nativeName}</span>
              {lang.code !== "en" && (
                <span className="sg-lang-english">{lang.name}</span>
              )}
            </span>
            {isSuggested && !isSelected && (
              <span className="sg-pref-mini-badge">
                {translate(uiLanguage, "suggestedTag")}
              </span>
            )}
            {isSelected && (
              <span className="sg-lang-check" aria-hidden="true">
                <FaCheck size={10} />
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

export function CountrySelector({
  value,
  onChange,
  suggestedCode = null,
  uiLanguage = "en",
  id = "sg-country-selector",
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const containerRef = useRef(null);
  const searchInputRef = useRef(null);

  const selected = useMemo(() => getCountryMeta(value), [value]);

  const { popularFiltered, othersFiltered } = useMemo(() => {
    const q = query.trim().toLowerCase();
    const matches = (country) => {
      if (!q) return true;
      return (
        country.name.toLowerCase().includes(q) ||
        country.code.toLowerCase().includes(q) ||
        (country.nameHi && country.nameHi.toLowerCase().includes(q))
      );
    };
    return {
      popularFiltered: POPULAR_COUNTRIES.filter(matches),
      othersFiltered: OTHER_COUNTRIES.filter(matches),
    };
  }, [query]);

  useEffect(() => {
    if (!open) return undefined;
    const focusTimer = window.setTimeout(() => {
      searchInputRef.current?.focus();
    }, 30);

    const handleOutside = (event) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target)
      ) {
        setOpen(false);
      }
    };
    const handleKey = (event) => {
      if (event.key === "Escape") {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleKey);
    return () => {
      window.clearTimeout(focusTimer);
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleKey);
    };
  }, [open]);

  const handleSelect = (code) => {
    onChange(code);
    setOpen(false);
    setQuery("");
  };

  const hasResults = popularFiltered.length > 0 || othersFiltered.length > 0;

  return (
    <div className="sg-country-dropdown" ref={containerRef}>
      <button
        id={id}
        type="button"
        className={`sg-country-trigger ${open ? "is-open" : ""}`}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
      >
        <span className="sg-country-trigger-main">
          <span className="sg-country-flag" aria-hidden="true">
            {selected.flag}
          </span>
          <span className="sg-country-name">{selected.name}</span>
          {suggestedCode === selected.code && (
            <span className="sg-pref-mini-badge">
              {translate(uiLanguage, "suggestedTag")}
            </span>
          )}
        </span>
        <FaChevronDown
          className={`sg-country-chevron ${open ? "is-open" : ""}`}
          aria-hidden="true"
        />
      </button>

      {open && (
        <div
          className="sg-country-menu"
          role="dialog"
          aria-label={translate(uiLanguage, "countryLabel")}
        >
          <div className="sg-country-search-wrap">
            <FaSearch className="sg-country-search-icon" aria-hidden="true" />
            <input
              ref={searchInputRef}
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={translate(uiLanguage, "searchCountryPlaceholder")}
              aria-label={translate(uiLanguage, "searchCountryPlaceholder")}
              className="sg-country-search-input"
            />
            {query && (
              <button
                type="button"
                className="sg-country-search-clear"
                onClick={() => setQuery("")}
                aria-label="Clear country search"
              >
                <FaTimes size={12} aria-hidden="true" />
              </button>
            )}
          </div>

          <div className="sg-country-list" role="listbox">
            {!hasResults ? (
              <div className="sg-country-empty">
                {translate(uiLanguage, "noCountriesFound")}
              </div>
            ) : (
              <>
                {popularFiltered.length > 0 && (
                  <div className="sg-country-group">
                    <div className="sg-country-group-label">
                      {translate(uiLanguage, "popularCountries")}
                    </div>
                    {popularFiltered.map((country) => {
                      const isSelected = country.code === value;
                      return (
                        <button
                          key={country.code}
                          type="button"
                          role="option"
                          aria-selected={isSelected}
                          className={`sg-country-option ${
                            isSelected ? "is-selected" : ""
                          }`}
                          onClick={() => handleSelect(country.code)}
                        >
                          <span className="sg-country-flag" aria-hidden="true">
                            {country.flag}
                          </span>
                          <span className="sg-country-option-name">
                            {country.name}
                          </span>
                          {suggestedCode === country.code && !isSelected && (
                            <span className="sg-pref-mini-badge">
                              {translate(uiLanguage, "suggestedTag")}
                            </span>
                          )}
                          {isSelected && (
                            <FaCheck
                              className="sg-country-check"
                              aria-hidden="true"
                            />
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}

                {othersFiltered.length > 0 && (
                  <div className="sg-country-group">
                    <div className="sg-country-group-label">
                      {translate(uiLanguage, "allCountries")}
                    </div>
                    {othersFiltered.map((country) => {
                      const isSelected = country.code === value;
                      return (
                        <button
                          key={country.code}
                          type="button"
                          role="option"
                          aria-selected={isSelected}
                          className={`sg-country-option ${
                            isSelected ? "is-selected" : ""
                          }`}
                          onClick={() => handleSelect(country.code)}
                        >
                          <span className="sg-country-flag" aria-hidden="true">
                            {country.flag}
                          </span>
                          <span className="sg-country-option-name">
                            {country.name}
                          </span>
                          {suggestedCode === country.code && !isSelected && (
                            <span className="sg-pref-mini-badge">
                              {translate(uiLanguage, "suggestedTag")}
                            </span>
                          )}
                          {isSelected && (
                            <FaCheck
                              className="sg-country-check"
                              aria-hidden="true"
                            />
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
