import React, { useEffect, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import {
  FaBars,
  FaCalendarAlt,
  FaEnvelope,
  FaGift,
  FaHome,
  FaInfoCircle,
  FaLock,
  FaTimes,
} from "react-icons/fa";
import ThemeSwitcher from "./ThemeSwitcher";

const SECTION_LINKS = [
  { id: "home", label: "Home", icon: FaHome },
  { id: "events", label: "Events", icon: FaCalendarAlt },
  { id: "contact", label: "Contact Us", icon: FaEnvelope },
];

const ROUTE_LINKS = [
  { to: "/wishing", label: "Wishing", icon: FaGift },
  { to: "/about", label: "About Us", icon: FaInfoCircle },
];

export default function Navbar() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState("home");
  const location = useLocation();
  const navigate = useNavigate();

  const onHome = location.pathname === "/";

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Track which vertical section is visible on the homepage
  useEffect(() => {
    if (!onHome || typeof window === "undefined") return undefined;

    const sectionIds = ["home", "events", "contact"];
    const elements = sectionIds
      .map((id) => document.getElementById(id))
      .filter(Boolean);

    if (!elements.length || !("IntersectionObserver" in window)) {
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target?.id) {
          setActiveSection(visible[0].target.id);
        }
      },
      {
        rootMargin: "-25% 0px -55% 0px",
        threshold: [0.05, 0.25, 0.5],
      }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [onHome]);

  useEffect(() => {
    if (!drawerOpen) return undefined;
    const onKeyDown = (event) => {
      if (event.key === "Escape") setDrawerOpen(false);
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [drawerOpen]);

  const handleSectionClick = (event, sectionId) => {
    event.preventDefault();
    setDrawerOpen(false);
    if (onHome) {
      const target = document.getElementById(sectionId);
      if (target) {
        setActiveSection(sectionId);
        target.scrollIntoView({ behavior: "smooth", block: "start" });
        window.history.replaceState(
          null,
          "",
          sectionId === "home" ? "/" : `/#${sectionId}`
        );
      }
    } else {
      navigate(sectionId === "home" ? "/" : `/#${sectionId}`);
    }
  };

  return (
    <>
      <header
        className={`navbar sg-nav-enter ${scrolled ? "navbar-scrolled" : ""}`}
      >
        <div className="container navbar-inner">
          {/* Brand Logo & Name */}
          <Link
            to="/"
            className="navbar-brand"
            aria-label="Shubh Greetings Home"
            onClick={(e) => {
              if (onHome) handleSectionClick(e, "home");
              else setDrawerOpen(false);
            }}
          >
            <img
              src="/logo.png"
              alt="Shubh Greetings logo"
              className="navbar-logo"
              width="40"
              height="40"
            />
            <span className="navbar-title">Shubh Greetings</span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="navbar-links" aria-label="Primary navigation">
            {SECTION_LINKS.map(({ id, label }) => {
              const isActive =
                (onHome && activeSection === id) ||
                (!onHome && location.pathname === `/${id}`);
              return (
                <a
                  key={id}
                  href={id === "home" ? "/" : `/#${id}`}
                  onClick={(e) => handleSectionClick(e, id)}
                  className={`nav-link ${isActive ? "active" : ""}`}
                  aria-current={isActive ? "location" : undefined}
                >
                  {label}
                </a>
              );
            })}

            {ROUTE_LINKS.map(({ to, label }) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  `nav-link ${isActive ? "active" : ""}`
                }
              >
                {label}
              </NavLink>
            ))}
          </nav>

          {/* Top-Right Theme Switcher & Mobile Menu Button */}
          <div className="navbar-actions">
            <ThemeSwitcher />
            <button
              type="button"
              className="mobile-menu-btn"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open navigation menu"
              aria-expanded={drawerOpen}
              aria-controls="mobile-drawer"
            >
              <FaBars aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Drawer Backdrop */}
      <div
        className={`drawer-backdrop ${drawerOpen ? "open" : ""}`}
        onClick={() => setDrawerOpen(false)}
        aria-hidden="true"
      />

      {/* Mobile Slide-Out Drawer */}
      <aside
        id="mobile-drawer"
        className={`mobile-drawer ${drawerOpen ? "open" : ""}`}
        aria-label="Mobile navigation"
        aria-hidden={!drawerOpen}
      >
        <div className="drawer-header">
          <span className="navbar-title" style={{ fontSize: "1.6rem" }}>
            Shubh Greetings
          </span>
          <button
            type="button"
            className="mobile-menu-btn"
            onClick={() => setDrawerOpen(false)}
            aria-label="Close navigation menu"
          >
            <FaTimes aria-hidden="true" />
          </button>
        </div>

        <nav className="drawer-nav">
          {SECTION_LINKS.map(({ id, label, icon: Icon }) => {
            const isActive =
              (onHome && activeSection === id) ||
              (!onHome && location.pathname === `/${id}`);
            return (
              <a
                key={id}
                href={id === "home" ? "/" : `/#${id}`}
                onClick={(e) => handleSectionClick(e, id)}
                className={`drawer-link ${isActive ? "active" : ""}`}
              >
                <Icon aria-hidden="true" />
                <span>{label}</span>
              </a>
            );
          })}

          {ROUTE_LINKS.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              onClick={() => setDrawerOpen(false)}
              className={({ isActive }) =>
                `drawer-link ${isActive ? "active" : ""}`
              }
            >
              <Icon aria-hidden="true" />
              <span>{label}</span>
            </NavLink>
          ))}

          <NavLink
            to="/privacy"
            onClick={() => setDrawerOpen(false)}
            className={({ isActive }) =>
              `drawer-link ${isActive ? "active" : ""}`
            }
          >
            <FaLock aria-hidden="true" />
            <span>Privacy &amp; Security</span>
          </NavLink>
        </nav>

        <div className="drawer-footer">
          <Link
            to="/wishing"
            className="btn btn-gold btn-block"
            onClick={() => setDrawerOpen(false)}
          >
            <FaGift aria-hidden="true" />
            <span>Create a Wish</span>
          </Link>
        </div>
      </aside>
    </>
  );
}
