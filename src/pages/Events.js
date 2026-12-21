import React from "react";
import EventsSection from "../components/sections/EventsSection";
import { usePreferences } from "../context/PreferencesContext";

function Events() {
  const { t } = usePreferences();

  return (
    <div>
      <section className="page-hero">
        <span className="hero-deco-dot hero-deco-1" aria-hidden="true" />
        <span className="hero-deco-dot hero-deco-2" aria-hidden="true" />
        <div className="container page-hero-inner">
          <h1>{t("eventsHeading")}</h1>
          <p>{t("eventsHeroSubtitle")}</p>
        </div>
      </section>

      <EventsSection id="events-page" />
    </div>
  );
}

export default Events;
