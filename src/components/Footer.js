import React from "react";
import { Link } from "react-router-dom";
import { FaEnvelope } from "react-icons/fa";
import { usePreferences } from "../context/PreferencesContext";

function Footer() {
  const { t } = usePreferences();

  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <div className="footer-brand">
              <img
                src="/logo.png"
                alt="Shubh Greetings logo"
                width="44"
                height="44"
                loading="lazy"
                decoding="async"
              />
              <span className="footer-brand-name">Shubh Greetings</span>
            </div>
            <p className="footer-text">{t("footerTagline")}</p>
          </div>

          <div>
            <h3 className="footer-heading">{t("quickLinks")}</h3>
            <ul className="footer-links">
              <li>
                <Link to="/">{t("home")}</Link>
              </li>
              <li>
                <Link to="/wishing">{t("createAWish")}</Link>
              </li>
              <li>
                <Link to="/celebrations">{t("celebrations")}</Link>
              </li>
              <li>
                <Link to="/events">{t("events")}</Link>
              </li>
              <li>
                <Link to="/about">{t("aboutUs")}</Link>
              </li>
              <li>
                <Link to="/contact">{t("contactUs")}</Link>
              </li>
              <li>
                <Link to="/settings">{t("settingsTitle")}</Link>
              </li>
              <li>
                <Link to="/privacy">{t("privacySecurity")}</Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="footer-heading">{t("footerContactHeading")}</h3>
            <div className="footer-contact-list">
              <a
                href="mailto:greetingshubh@gmail.com"
                className="footer-contact-item"
              >
                <FaEnvelope aria-hidden="true" />
                <span>greetingshubh@gmail.com</span>
              </a>
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <p style={{ margin: 0 }}>
            &copy; {new Date().getFullYear()} <strong>Shubh Greetings</strong>.{" "}
            {t("allRightsReserved")}
          </p>
          <p style={{ margin: 0 }}>{t("celebratingWarmth")}</p>
        </div>
      </div>
    </footer>
  );
}

export default React.memo(Footer);
