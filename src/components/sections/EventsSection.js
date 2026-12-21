import React, { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  FaArrowRight,
  FaCalendarAlt,
  FaGlobe,
  FaSearch,
  FaTimes,
} from "react-icons/fa";
import {
  EVENT_CATEGORIES,
  filterEventsByCountry,
  formatFestivalDate,
  getAllEventsSorted,
  searchAndFilterEvents,
} from "../../data/festivalCalendar";
import {
  getLocalizedCountryName,
  getLocalizedFestivalName,
  translateCategory,
} from "../../data/translations";
import { usePreferences } from "../../context/PreferencesContext";
import ScrollReveal from "../ScrollReveal";

export function buildCreateEventUrl(festivalName, lang = "en") {
  const params = new URLSearchParams();
  params.set("festival", festivalName);
  params.set("lang", lang === "hi" ? "hi" : "en");
  return `/wishing?${params.toString()}`;
}

function localizeCountdown(occ, t) {
  if (!occ) return "";
  if (occ.countdown === "Any Day") return t("anyDay");
  if (occ.isToday) return t("today");
  if (occ.daysUntil === 1) return t("tomorrow");
  if (typeof occ.daysUntil === "number" && occ.daysUntil > 1) {
    return t("inDays", { days: occ.daysUntil });
  }
  if (occ.countdown === "TBA") return t("tba");
  return t("passed");
}

export default function EventsSection({
  id = "events",
  embedded = false,
  className = "",
}) {
  const navigate = useNavigate();
  const { language, languageMeta, country, countryMeta, t } = usePreferences();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All Events");
  const [regionFilter, setRegionFilter] = useState("");
  const [yearFilter, setYearFilter] = useState("");
  const [showAllCountries, setShowAllCountries] = useState(false);

  const localizedCountry = getLocalizedCountryName(countryMeta, language);

  // 100% frontend country- & timezone-aware calendar filtering
  const allEvents = useMemo(
    () => getAllEventsSorted(new Date(), country),
    [country]
  );

  const scopedEvents = useMemo(
    () => filterEventsByCountry(allEvents, country, showAllCountries),
    [allEvents, country, showAllCountries]
  );

  const availableCategories = useMemo(() => {
    const present = new Set(scopedEvents.map((e) => e.category));
    return EVENT_CATEGORIES.filter(
      (cat) => cat === "All Events" || present.has(cat)
    );
  }, [scopedEvents]);

  useEffect(() => {
    if (
      selectedCategory !== "All Events" &&
      !availableCategories.includes(selectedCategory)
    ) {
      setSelectedCategory("All Events");
    }
  }, [selectedCategory, availableCategories]);

  const filteredEvents = useMemo(() => {
    let list = searchAndFilterEvents(
      scopedEvents,
      searchQuery,
      selectedCategory
    );
    if (regionFilter.trim()) {
      const rq = regionFilter.trim().toLowerCase();
      list = list.filter((item) =>
        String(item.region || "").toLowerCase().includes(rq)
      );
    }
    if (yearFilter) {
      const yr = Number(yearFilter);
      list = list.filter(
        (item) =>
          Boolean(item.fixedMonthDay) ||
          Boolean(item.datesByYear && item.datesByYear[yr])
      );
    }
    return list;
  }, [scopedEvents, searchQuery, selectedCategory, regionFilter, yearFilter]);

  const handleReset = () => {
    setSearchQuery("");
    setSelectedCategory("All Events");
    setRegionFilter("");
    setYearFilter("");
    setShowAllCountries(true);
  };

  return (
    <section
      id={id}
      className={`section home-band home-band-alt ${className}`}
      aria-labelledby={embedded ? "events-section-heading" : undefined}
    >
      <div className="container">
        {embedded && (
          <ScrollReveal>
            <div className="section-header">
              <span className="section-eyebrow">{t("eventsEyebrow")}</span>
              <h2 id="events-section-heading" className="section-title">
                {t("eventsSectionTitle")}
              </h2>
              <p className="section-subtitle">{t("eventsSectionSubtitle")}</p>
            </div>
          </ScrollReveal>
        )}

        {/* Search Bar */}
        <div className="events-search-wrap">
          <div className="events-search-box">
            <FaSearch className="events-search-icon" aria-hidden="true" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t("searchPlaceholder")}
              aria-label={t("searchPlaceholder")}
              className="events-search-input"
            />
            {searchQuery && (
              <button
                type="button"
                className="events-search-clear"
                onClick={() => setSearchQuery("")}
                aria-label="Clear search"
              >
                <FaTimes aria-hidden="true" />
              </button>
            )}
          </div>
          <p className="events-result-count" role="status" aria-live="polite">
            {t("showingEventsCount", {
              shown: filteredEvents.length,
              total: scopedEvents.length,
            })}
          </p>
        </div>

        {/* Region & Year Filter Controls */}
        <div className="sg-extra-filters">
          <input
            type="text"
            value={regionFilter}
            onChange={(e) => setRegionFilter(e.target.value)}
            placeholder="Filter by state/region (e.g., Punjab)"
            aria-label="Filter by state or region"
            className="sg-extra-filter-input"
          />
          <select
            value={yearFilter}
            onChange={(e) => setYearFilter(e.target.value)}
            aria-label="Filter by year"
            className="sg-extra-filter-input"
          >
            <option value="">All Years</option>
            <option value="2026">2026</option>
            <option value="2027">2027</option>
            <option value="2028">2028</option>
          </select>
        </div>

        {/* Country Scope Toggle */}
        <div className="sg-country-scope-bar">
          <button
            type="button"
            className={`chip ${!showAllCountries ? "active" : ""}`}
            onClick={() => setShowAllCountries(false)}
            aria-pressed={!showAllCountries}
          >
            <span aria-hidden="true">{countryMeta.flag}</span>{" "}
            {t("showingCountryOnly", { country: localizedCountry })}
          </button>
          <button
            type="button"
            className={`chip ${showAllCountries ? "active" : ""}`}
            onClick={() => setShowAllCountries(true)}
            aria-pressed={showAllCountries}
          >
            <FaGlobe aria-hidden="true" size={12} />{" "}
            {t("showingAllCountries")}
          </button>
        </div>

        {/* Category Filter Chips */}
        <div
          className="filter-bar"
          role="group"
          aria-label="Filter events by category"
        >
          {availableCategories.map((category) => (
            <button
              key={category}
              type="button"
              className={`chip ${
                selectedCategory === category ? "active" : ""
              }`}
              onClick={() => setSelectedCategory(category)}
              aria-pressed={selectedCategory === category}
            >
              {translateCategory(language, category)}
            </button>
          ))}
        </div>

        {/* Birthday & Anniversary Wishes Banner */}
        <div className="sg-cel-promo-card" style={{ marginBottom: "1.5rem" }}>
          <div>
            <h3>🎂 Celebrating a Birthday or Anniversary?</h3>
            <p>
              Keep personal milestones separate from festival calendars — build,
              customize, save, and download cards anytime.
            </p>
          </div>
          <Link to="/celebrations" className="btn btn-gold">
            <span>Open Wishes Studio</span>
            <FaArrowRight aria-hidden="true" size={12} />
          </Link>
        </div>

        {/* Results Grid or Empty State */}
        {filteredEvents.length === 0 ? (
          <div className="events-empty-state" role="status">
            <FaSearch
              size={28}
              style={{ color: "var(--heading-accent)", opacity: 0.7 }}
              aria-hidden="true"
            />
            <h3>{t("noEventsTitle")}</h3>
            <p>{t("noEventsBody")}</p>
            <button
              type="button"
              className="btn btn-primary"
              onClick={handleReset}
            >
              {t("showAllEvents")}
            </button>
          </div>
        ) : (
          <div className="events-grid">
            {filteredEvents.map((event, index) => {
              const eventTitle = getLocalizedFestivalName(event, language);
              const dateDisplay = event.isAnytime
                ? t("celebrateAnyDay")
                : event.occurrence.date
                ? formatFestivalDate(
                    event.occurrence.date,
                    languageMeta.locale,
                    event.occurrence.timeZone || countryMeta.timezone
                  )
                : t("dateTba");

              return (
                <ScrollReveal key={event.id} delay={(index % 3) * 35}>
                  <article
                    className="festival-card"
                    style={{ cursor: "pointer" }}
                    onClick={() =>
                      navigate(buildCreateEventUrl(event.name, language))
                    }
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        navigate(buildCreateEventUrl(event.name, language));
                      }
                    }}
                    role="link"
                    tabIndex={0}
                    aria-label={`${t("createGreeting")} - ${event.name}`}
                  >
                    <div className="festival-card-media">
                      <img
                        src={event.image || "/logo.png"}
                        alt={event.name}
                        loading="lazy"
                        decoding="async"
                        width="800"
                        height="500"
                        onError={(e) => {
                          e.currentTarget.onerror = null;
                          e.currentTarget.src = "/logo.png";
                        }}
                      />
                      <span className="card-pill">
                        {translateCategory(language, event.category)}
                      </span>
                    </div>
                    <div className="festival-card-body">
                      <div className="event-date-row">
                        <span
                          style={{
                            display: "inline-flex",
                            alignItems: "center",
                            gap: "0.35rem",
                          }}
                        >
                          <FaCalendarAlt aria-hidden="true" />
                          {dateDisplay}
                        </span>
                        <span
                          className="countdown-pill"
                          title={
                            event.occurrence.isProvisional
                              ? event.occurrence.note || t("provisional")
                              : undefined
                          }
                        >
                          {localizeCountdown(event.occurrence, t)}
                          {event.occurrence.isProvisional ? " *" : ""}
                        </span>
                      </div>
                      <h3 className="festival-card-title">
                        {language === "hi"
                          ? `${event.nameHi} · ${event.name}`
                          : eventTitle === event.name
                          ? `${event.name} · ${event.nameHi}`
                          : eventTitle}
                      </h3>
                      <p className="festival-card-desc">{event.description}</p>
                      {event.occurrence.isProvisional &&
                        event.occurrence.note && (
                          <p
                            style={{
                              margin: 0,
                              fontSize: "0.74rem",
                              color: "var(--text-muted)",
                              fontStyle: "italic",
                            }}
                          >
                            {t("dateNotePrefix")} {event.occurrence.note}
                          </p>
                        )}
                      <div className="festival-card-footer">
                        <span className="festival-card-month">
                          {event.region}
                        </span>
                        <Link
                          to={buildCreateEventUrl(event.name, language)}
                          onClick={(e) => e.stopPropagation()}
                          className="event-create-btn"
                          aria-label={`${t("createGreeting")} - ${event.name}`}
                        >
                          <span>{t("createGreeting")}</span>
                          <FaArrowRight aria-hidden="true" size={11} />
                        </Link>
                      </div>
                    </div>
                  </article>
                </ScrollReveal>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
