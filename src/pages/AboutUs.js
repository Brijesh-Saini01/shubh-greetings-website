import React from "react";
import { Link } from "react-router-dom";
import {
  FaGift,
  FaHeart,
  FaMobileAlt,
  FaShareAlt,
} from "react-icons/fa";
import { usePreferences } from "../context/PreferencesContext";
import ScrollReveal from "../components/ScrollReveal";

const HIGHLIGHTS = [
  {
    icon: FaGift,
    title: "Unique Festival Greetings",
    description:
      "Tailored banners and thoughtful messages in both English and Hindi for 75+ celebrations.",
  },
  {
    icon: FaShareAlt,
    title: "Effortless Sharing",
    description:
      "Share personalized links via WhatsApp, Facebook, Instagram, or your device's native share menu.",
  },
  {
    icon: FaHeart,
    title: "Designed with Warmth",
    description:
      "Crafted typography, festive palettes, and celebratory animations that feel truly personal.",
  },
  {
    icon: FaMobileAlt,
    title: "Fast & Mobile-Friendly",
    description:
      "Responsive layout with Light, Dark, and System themes designed for every screen size.",
  },
];

function AboutUs() {
  const { t } = usePreferences();

  return (
    <div>
      <section className="page-hero">
        <div className="container page-hero-inner">
          <h1>{t("aboutTitle")}</h1>
          <p>{t("aboutSubtitle")}</p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="about-split">
            <ScrollReveal>
              <div>
                <span className="section-eyebrow">Our Story</span>
                <h2 className="section-title" style={{ marginBottom: "1rem" }}>
                  Who We Are
                </h2>
                <p style={{ color: "var(--text-secondary)", marginTop: 0 }}>
                  At <strong>Shubh Greetings</strong>, we believe festivals bring
                  joy, unity, and positivity. Our mission is to help people
                  celebrate every occasion by sharing heartfelt greetings,
                  messages, and wishes with family and friends everywhere.
                </p>

                <h2
                  className="section-title"
                  style={{ fontSize: "1.6rem", marginTop: "1.75rem" }}
                >
                  Our Vision
                </h2>
                <p style={{ color: "var(--text-secondary)", marginTop: 0 }}>
                  We aim to be your go-to destination for festival wishes —
                  whether it&apos;s Diwali, Holi, Raksha Bandhan, Onam,
                  Christmas, or New Year. With creative, personalized greetings
                  in English and Hindi, we spread happiness across cultures and
                  communities.
                </p>

                <div style={{ marginTop: "1.75rem" }}>
                  <Link to="/wishing" className="btn btn-primary">
                    <FaGift aria-hidden="true" />
                    <span>Start Creating a Wish</span>
                  </Link>
                </div>
              </div>
            </ScrollReveal>

            <ScrollReveal delay={100}>
              <div className="about-media">
                <img
                  src={`${process.env.PUBLIC_URL || ""}/assets/festivals/diwali/card.svg`}
                  alt="Warm Diwali diyas celebrating the Festival of Lights"
                  loading="lazy"
                  decoding="async"
                  width="800"
                  height="600"
                />
              </div>
            </ScrollReveal>
          </div>

          <ScrollReveal delay={120}>
            <div className="feature-grid">
              {HIGHLIGHTS.map(({ icon: Icon, title, description }) => (
                <div key={title} className="feature-card">
                  <span className="feature-icon" aria-hidden="true">
                    <Icon />
                  </span>
                  <h3 style={{ margin: "0 0 0.4rem", fontSize: "1.05rem" }}>
                    {title}
                  </h3>
                  <p
                    style={{
                      margin: 0,
                      fontSize: "0.9rem",
                      color: "var(--text-secondary)",
                    }}
                  >
                    {description}
                  </p>
                </div>
              ))}
            </div>
          </ScrollReveal>
        </div>
      </section>
    </div>
  );
}

export default AboutUs;
