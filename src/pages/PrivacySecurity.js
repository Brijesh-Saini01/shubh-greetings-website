import React from "react";
import { Link } from "react-router-dom";
import { usePreferences } from "../context/PreferencesContext";

function SecurityPrivacy() {
  const { t } = usePreferences();

  return (
    <div>
      <section className="page-hero">
        <div className="container page-hero-inner">
          <h1>{t("privacyTitle")}</h1>
          <p>{t("privacySubtitle")}</p>
        </div>
      </section>

      <section className="section">
        <div className="container policy-wrap">
          <div className="surface-card policy-card">
            <h2>1. How Shubh Greetings Works</h2>
            <ul>
              <li>
                <strong>No account required:</strong> You can browse festivals
                and create personalized greeting banners without signing up.
              </li>
              <li>
                <strong>Theme, language &amp; country preferences:</strong> Your
                selected theme, preferred language, and country are saved
                strictly in your browser&apos;s local storage and never leave
                your device. We never request GPS permission or access precise
                location.
              </li>
              <li>
                <strong>Locally saved custom wishes &amp; photos:</strong>{" "}
                Designs created in Custom Wishes Creator are saved locally in
                your browser (<code>localStorage</code> for text/settings and{" "}
                <code>IndexedDB</code> for uploaded photos). Uploaded photos
                never leave your device unless you download the card, and you
                can delete saved designs anytime from <em>My Saved Wishes</em>.
              </li>
              <li>
                <strong>Shareable wish links:</strong> Personalized greeting
                details (name, festival, language, optional message) are encoded
                in the link you choose to share — we do not store them in a
                database.
              </li>
            </ul>
          </div>

          <div className="surface-card policy-card">
            <h2>2. Contact Form &amp; Third-Party Services</h2>
            <ul>
              <li>
                <strong>Email delivery:</strong> Messages submitted via the{" "}
                <Link to="/contact">Contact Us</Link>{" "}
                page are delivered to us using EmailJS so we can respond to your
                inquiry.
              </li>
              <li>
                <strong>Optional analytics (consent-based):</strong> When
                configured in production, optional Google Analytics 4 (GA4) runs
                only after you click <em>Accept</em> on the consent banner. We
                never send sender/recipient names, email addresses, personal
                messages, URL query strings, or uploaded photos to analytics.
              </li>
              <li>
                <strong>External media &amp; fonts:</strong> Web fonts are loaded
                over HTTPS from Google Fonts. Festival imagery and greeting
                audio are served locally with the app.
              </li>
              <li>
                <strong>Social sharing:</strong> Clicking WhatsApp, Facebook,
                Telegram, or Instagram opens their respective platforms under
                their own privacy policies.
              </li>
            </ul>
          </div>

          <div className="surface-card policy-card">
            <h2>3. Security Practices &amp; Your Choices</h2>
            <ul>
              <li>
                <strong>Minimal data handling:</strong> We only process the
                information you voluntarily submit through our contact form.
              </li>
              <li>
                <strong>Safe transport:</strong> When hosted over HTTPS, traffic
                between your browser and the site is encrypted in transit using
                modern TLS.
              </li>
              <li>
                <strong>Questions or requests:</strong> Have questions about
                privacy or want us to remove an email inquiry you sent? Please{" "}
                <Link to="/contact">contact us</Link>{" "}
                anytime.
              </li>
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
}

export default SecurityPrivacy;
