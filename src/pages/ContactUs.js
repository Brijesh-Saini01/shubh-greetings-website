import React from "react";
import { FaStar } from "react-icons/fa";
import ContactSection from "../components/sections/ContactSection";
import { usePreferences } from "../context/PreferencesContext";

function ContactUs() {
  const { t } = usePreferences();

  return (
    <div>
      <section className="page-hero">
        <span className="hero-deco-dot hero-deco-1" aria-hidden="true" />
        <span className="hero-deco-dot hero-deco-2" aria-hidden="true" />
        <span className="hero-deco-dot hero-deco-3" aria-hidden="true" />
        <div className="container page-hero-inner">
          <span className="hero-pill-tag">
            <FaStar aria-hidden="true" />
            <span>{t("contactTag")}</span>
          </span>
          <h1>{t("contactHeading")}</h1>
          <p>{t("contactSubtitle")}</p>
        </div>
      </section>

      <ContactSection id="contact-page" />
    </div>
  );
}

export default ContactUs;
