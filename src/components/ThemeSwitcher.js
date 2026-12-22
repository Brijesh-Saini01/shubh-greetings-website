import React, { memo, useEffect, useRef, useState } from "react";
import { FaCheck, FaDesktop, FaPalette } from "react-icons/fa";
import { THEMES, useTheme } from "../context/ThemeContext";
import { usePreferences } from "../context/PreferencesContext";

function ThemeSwitcher() {
  const { t } = usePreferences();
  const {
    theme,
    resolvedTheme,
    themeMeta,
    isPreviewing,
    setTheme,
    setPreviewTheme,
    clearPreview,
  } = useTheme();
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);

  const activeLabel =
    theme === "system" ? "System" : themeMeta?.name || "Pure Light";

  useEffect(() => {
    if (!open) {
      clearPreview();
      return undefined;
    }

    const handleClickOutside = (event) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target)
      ) {
        clearPreview();
        setOpen(false);
      }
    };

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        clearPreview();
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, clearPreview]);

  const handleSelect = (id) => {
    setTheme(id);
    setOpen(false);
  };

  return (
    <div className="theme-switcher" ref={containerRef}>
      <button
        type="button"
        className="theme-toggle-btn"
        onClick={() => {
          if (open) clearPreview();
          setOpen((prev) => !prev);
        }}
        aria-label={`Choose color theme (current: ${activeLabel})`}
        aria-haspopup="dialog"
        aria-expanded={open}
        title={`Theme: ${activeLabel}`}
      >
        <span
          className="theme-btn-dot"
          style={{
            background: `linear-gradient(135deg, ${themeMeta.swatches[0]} 0%, ${themeMeta.swatches[2]} 100%)`,
          }}
          aria-hidden="true"
        />
        <FaPalette className="theme-toggle-icon" aria-hidden="true" />
        <span className="theme-toggle-label">{activeLabel}</span>
      </button>

      {open && (
        <div
          className="theme-popover"
          role="dialog"
          aria-label="Theme collection"
          onMouseLeave={clearPreview}
        >
          <div className="theme-popover-header">
            <div>
              <strong>{t("chooseTheme")}</strong>
              <span>
                {isPreviewing
                  ? `${themeMeta.name}`
                  : t("hoverPreview")}
              </span>
            </div>
          </div>

          <div className="theme-grid" role="radiogroup" aria-label="Color themes">
            {THEMES.map((item) => {
              const isSelected = theme === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  className={`theme-option-card ${isSelected ? "selected" : ""}`}
                  onMouseEnter={() => setPreviewTheme(item.id)}
                  onFocus={() => setPreviewTheme(item.id)}
                  onClick={() => handleSelect(item.id)}
                >
                  <span className="theme-swatches" aria-hidden="true">
                    {item.swatches.map((color, idx) => (
                      <span
                        key={color + idx}
                        className="theme-swatch"
                        style={{ backgroundColor: color }}
                      />
                    ))}
                  </span>
                  <span className="theme-option-text">
                    <span className="theme-option-name">{item.name}</span>
                    <span className="theme-option-desc">{item.description}</span>
                  </span>
                  {isSelected && (
                    <span className="theme-check-badge" aria-hidden="true">
                      <FaCheck size={10} />
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            role="radio"
            aria-checked={theme === "system"}
            className={`theme-system-btn ${theme === "system" ? "selected" : ""}`}
            onMouseEnter={() => setPreviewTheme("system")}
            onFocus={() => setPreviewTheme("system")}
            onClick={() => handleSelect("system")}
          >
            <span className="theme-system-left">
              <FaDesktop aria-hidden="true" />
              <span>
                <strong>{t("systemDefault")}</strong>
                <small>
                  {t("matchesOs")} ({resolvedTheme === "midnight-dark" ? "Dark" : "Light"})
                </small>
              </span>
            </span>
            {theme === "system" && (
              <span className="theme-check-badge" aria-hidden="true">
                <FaCheck size={10} />
              </span>
            )}
          </button>
        </div>
      )}
    </div>
  );
}

export default memo(ThemeSwitcher);
