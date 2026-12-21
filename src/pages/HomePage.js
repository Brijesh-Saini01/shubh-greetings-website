import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  FaArrowRight,
  FaCalendarAlt,
  FaGift,
  FaGlobe,
  FaStar,
} from "react-icons/fa";
import {
  EVENT_CATEGORIES,
  filterEventsByCountry,
  formatFestivalDate,
  getAllEventsSorted,
  getNextUpcomingFestival,
} from "../data/festivalCalendar";
import {
  getLocalizedCountryName,
  getLocalizedFestivalName,
  translateCategory,
} from "../data/translations";
import { usePreferences } from "../context/PreferencesContext";
import CountdownTimer from "../components/CountdownTimer";
import ScrollReveal from "../components/ScrollReveal";

function buildWishingUrl(festivalName, lang = "en") {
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

function HomePage() {
  const navigate = useNavigate();
  const { language, languageMeta, country, countryMeta, t } = usePreferences();
  const [activeCategory, setActiveCategory] = useState("All Events");
  const [showAllCountries, setShowAllCountries] = useState(false);
  // Incremented when live countdown hits zero so Home auto-advances to the next festival
  const [rolloverSeed, setRolloverSeed] = useState(0);

  const localizedCountry = getLocalizedCountryName(countryMeta, language);

  const referenceNow = useMemo(
    () => new Date(),
    // Re-evaluate when country changes or countdown expires
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [country, rolloverSeed]
  );

  // 100% frontend country- & timezone-aware upcoming festival calendar
  const allEvents = useMemo(
    () => getAllEventsSorted(referenceNow, country),
    [referenceNow, country]
  );
  const nextFestival = useMemo(
    () => getNextUpcomingFestival(referenceNow, country),
    [referenceNow, country]
  );
  const scopedEvents = useMemo(
    () => filterEventsByCountry(allEvents, country, showAllCountries),
    [allEvents, country, showAllCountries]
  );

  const upcomingStrip = useMemo(() => {
    const countryEvents = filterEventsByCountry(allEvents, country, false);
    return countryEvents
      .filter((e) => e.occurrence.isUpcoming && e.id !== nextFestival?.id)
      .slice(0, 4);
  }, [allEvents, country, nextFestival?.id]);

  // Only show categories that have festivals in the active scope
  const availableCategories = useMemo(() => {
    const present = new Set(scopedEvents.map((e) => e.category));
    return EVENT_CATEGORIES.filter(
      (cat) => cat === "All Events" || present.has(cat)
    );
  }, [scopedEvents]);

  useEffect(() => {
    if (
      activeCategory !== "All Events" &&
      !availableCategories.includes(activeCategory)
    ) {
      setActiveCategory("All Events");
    }
  }, [activeCategory, availableCategories]);

  const previewCards = useMemo(() => {
    const filtered =
      activeCategory === "All Events"
        ? scopedEvents
        : scopedEvents.filter((item) => item.category === activeCategory);
    return filtered.slice(0, 12);
  }, [activeCategory, scopedEvents]);

  const nextFestivalTitle = nextFestival
    ? getLocalizedFestivalName(nextFestival, language)
    : "";
  const nextDisplayDate = nextFestival?.occurrence?.date
    ? formatFestivalDate(
        nextFestival.occurrence.date,
        languageMeta.locale,
        nextFestival.occurrence.timeZone || countryMeta.timezone
      )
    : t("dateTba");

  const handleCountdownExpire = useCallback(() => {
    setRolloverSeed((n) => n + 1);
  }, []);

  return (
    <div>
      {/* Dynamic Country- & Timezone-Aware Next Upcoming Festival Hero */}
      <section className="hero-section" aria-label={t("nextUpcoming")}>
        <div className="container">
          {nextFestival ? (
            <div
              className="hero-card"
              style={{ background: nextFestival.banner }}
            >
              <div className="hero-slide" style={{ width: "100%" }}>
                <img
                  src={nextFestival.image || "/logo.png"}
                  alt={nextFestival.name}
                  loading="eager"
                  decoding="sync"
                  fetchPriority="high"
                  width="800"
                  height="500"
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = "/logo.png";
                  }}
                />
              </div>

              <div className="hero-overlay">
                <div className="hero-content">
                  <span className="hero-badge">
                    <FaStar aria-hidden="true" />
                    <span>
                      {nextFestival.occurrence.isToday
                        ? t("celebratedTodayIn", { country: localizedCountry })
                        : t("nextUpcomingIn", { country: localizedCountry })}
                      {" · "}
                      {localizeCountdown(nextFestival.occurrence, t)}
                    </span>
                  </span>

                  <h1 className="hero-brand-heading">{nextFestivalTitle}</h1>

                  <p
                    className="hero-subtitle"
                    style={{
                      display: "flex",
                      flexWrap: "wrap",
                      alignItems: "center",
                      gap: "0.5rem",
                      marginBottom: "0.35rem",
                      fontWeight: 600,
                      color: "#fde68a",
                    }}
                  >
                    <FaCalendarAlt aria-hidden="true" />
                    <span>{nextDisplayDate}</span>
                    {nextFestival.region && <span>· {nextFestival.region}</span>}
                    <span>
                      · {translateCategory(language, nextFestival.category)}
                    </span>
                    {nextFestival.occurrence.isProvisional && (
                      <span
                        style={{
                          fontSize: "0.75rem",
                          padding: "0.15rem 0.55rem",
                          borderRadius: "999px",
                          background: "rgba(255,255,255,0.18)",
                          color: "#fff",
                        }}
                      >
                        {t("provisional")}
                      </span>
                    )}
                  </p>

                  {/* Live Days / Hours / Minutes / Seconds Countdown */}
                  <CountdownTimer
                    targetTimestampUtc={nextFestival.occurrence.targetTimestampUtc}
                    isToday={nextFestival.occurrence.isToday}
                    todayLabel={t("celebratedTodayIn", {
                      country: localizedCountry,
                    })}
                    onExpire={handleCountdownExpire}
                  />

                  <p className="hero-subtitle">{nextFestival.description}</p>

                  <div className="hero-cta-group">
                    <Link
                      to={buildWishingUrl(nextFestival.name, language)}
                      className="btn btn-gold"
                    >
                      <FaGift aria-hidden="true" />
                      <span>{t("createGreeting")}</span>
                    </Link>
                    <Link to="/events" className="btn btn-ghost-light">
                      <FaCalendarAlt aria-hidden="true" />
                      <span>{t("browseEvents")}</span>
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div
              className="surface-card"
              style={{ textAlign: "center", padding: "2.5rem 1.5rem" }}
            >
              <h1 style={{ margin: "0 0 0.5rem" }}>
                No upcoming festivals found for {localizedCountry}
              </h1>
              <p style={{ color: "var(--text-secondary)", margin: "0 0 1rem" }}>
                Please explore all festivals on the Events page or choose another
                country in Settings.
              </p>
              <Link to="/events" className="btn btn-primary">
                <FaCalendarAlt aria-hidden="true" />
                <span>{t("browseEvents")}</span>
              </Link>
            </div>
          )}

          {/* Coming Up Next — Multiple Upcoming Festivals Strip */}
          {upcomingStrip.length > 0 && (
            <div style={{ marginTop: "1.35rem" }}>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: "0.75rem",
                  flexWrap: "wrap",
                }}
              >
                <h2
                  style={{
                    margin: 0,
                    fontSize: "1.05rem",
                    color: "var(--text)",
                  }}
                >
                  Coming Up Next in {localizedCountry}
                </h2>
                <Link
                  to="/events"
                  style={{
                    fontSize: "0.84rem",
                    fontWeight: 600,
                    color: "var(--heading-accent)",
                    textDecoration: "none",
                  }}
                >
                  {t("browseEvents")} →
                </Link>
              </div>
              <div className="sg-upcoming-strip">
                {upcomingStrip.map((item) => (
                  <Link
                    key={item.id}
                    to={buildWishingUrl(item.name, language)}
                    className="sg-upcoming-mini-card"
                  >
                    <img
                      src={item.image || "/logo.png"}
                      alt={item.name}
                      className="sg-upcoming-mini-img"
                      loading="lazy"
                      onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src = "/logo.png";
                      }}
                    />
                    <div className="sg-upcoming-mini-body">
                      <h3 className="sg-upcoming-mini-title">
                        {getLocalizedFestivalName(item, language)}
                      </h3>
                      <p className="sg-upcoming-mini-meta">
                        {item.occurrence.date
                          ? formatFestivalDate(
                              item.occurrence.date,
                              languageMeta.locale,
                              item.occurrence.timeZone || countryMeta.timezone
                            )
                          : t("dateTba")}
                      </p>
                      <span className="sg-upcoming-mini-badge">
                        {localizeCountdown(item.occurrence, t)}
                        {item.occurrence.isProvisional ? " *" : ""}
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Featured Festival Greetings Grid */}
      <section className="section" aria-labelledby="featured-heading">
        <div className="container">
          <ScrollReveal>
            <div className="section-header">
              <span className="section-eyebrow">{t("featuredEyebrow")}</span>
              <h2 id="featured-heading" className="section-title">
                {t("featuredTitle")}
              </h2>
              <p className="section-subtitle">
                {t("featuredSubtitle", { country: localizedCountry })}
              </p>
            </div>
          </ScrollReveal>

          <div className="sg-country-scope-bar">
            <button
              type="button"
              className={`chip ${!showAllCountries ? "active" : ""}`}
              onClick={() => setShowAllCountries(false)}
              aria-pressed={!showAllCountries}
            >
              <span aria-hidden="true">{countryMeta.flag}</span>{" "}
              {t("showingForCountry", { country: localizedCountry })}
            </button>
            <button
              type="button"
              className={`chip ${showAllCountries ? "active" : ""}`}
              onClick={() => setShowAllCountries(true)}
              aria-pressed={showAllCountries}
            >
              <FaGlobe aria-hidden="true" size={12} />{" "}
              {t("showAllFestivalsBtn")}
            </button>
          </div>

          <div
            className="filter-bar"
            role="group"
            aria-label="Filter featured festivals by category"
          >
            {availableCategories.map((cat) => (
              <button
                key={cat}
                type="button"
                className={`chip ${activeCategory === cat ? "active" : ""}`}
                onClick={() => setActiveCategory(cat)}
                aria-pressed={activeCategory === cat}
              >
                {translateCategory(language, cat)}
              </button>
            ))}
          </div>

          <div className="cards-grid">
            {previewCards.map((card, index) => {
              const cardTitle = getLocalizedFestivalName(card, language);
              return (
                <ScrollReveal key={card.id} delay={(index % 4) * 35}>
                  <article
                    className="festival-card"
                    style={{ cursor: "pointer" }}
                    onClick={() =>
                      navigate(buildWishingUrl(card.name, language))
                    }
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        navigate(buildWishingUrl(card.name, language));
                      }
                    }}
                    role="link"
                    tabIndex={0}
                    aria-label={`${t("createGreeting")} - ${card.name}`}
                  >
                    <div className="festival-card-media">
                      <img
                        src={card.image}
                        alt={card.name}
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
                        {translateCategory(language, card.category)}
                      </span>
                    </div>
                    <div className="festival-card-body">
                      <h3 className="festival-card-title">
                        {language === "hi"
                          ? `${card.nameHi} · ${card.name}`
                          : cardTitle === card.name
                          ? `${card.name} · ${card.nameHi}`
                          : cardTitle}
                      </h3>
                      <p className="festival-card-desc">{card.description}</p>
                      <div className="festival-card-footer">
                        <span className="festival-card-month">
                          {localizeCountdown(card.occurrence, t)}
                        </span>
                        <Link
                          to={buildWishingUrl(card.name, language)}
                          onClick={(e) => e.stopPropagation()}
                          className="event-create-btn"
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

          <div style={{ textAlign: "center", marginTop: "2.25rem" }}>
            <Link to="/events" className="btn btn-primary">
              <FaCalendarAlt aria-hidden="true" />
              <span>{t("viewAllFestivals", { count: allEvents.length })}</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Custom Wishes Creator Feature Promo */}
      <section
        className="section"
        style={{ paddingTop: 0 }}
        aria-label="Custom Wishes Creator"
      >
        <div className="container">
          <div className="sg-cel-promo-card">
            <div>
              <h3>✨ Custom Wishes Creator</h3>
              <p>
                Create personalized greeting cards for Birthday, Anniversary,
                Wedding, Friendship, Thank You, Congratulations, Farewell, and
                more — with custom photo cropping, frames, stickers, PNG/JPG
                export, and private browser saving.
              </p>
            </div>
            <div style={{ display: "flex", gap: "0.6rem", flexWrap: "wrap" }}>
              <Link
                to="/celebrations"
                className="btn btn-gold"
              >
                <span>Open Wishes Creator</span>
              </Link>
              <Link
                to="/celebrations?occasion=birthday"
                className="btn btn-ghost-light"
              >
                <span>Birthday</span>
              </Link>
              <Link
                to="/celebrations?occasion=anniversary"
                className="btn btn-ghost-light"
              >
                <span>Anniversary</span>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export default HomePage;
