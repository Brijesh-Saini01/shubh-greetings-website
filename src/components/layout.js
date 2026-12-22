import React, { useCallback, useEffect, useRef, useState } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import {
  FaBars,
  FaBirthdayCake,
  FaCalendarAlt,
  FaChevronLeft,
  FaChevronRight,
  FaCog,
  FaEnvelope,
  FaGift,
  FaHome,
  FaInfoCircle,
  FaLock,
  FaTimes,
} from "react-icons/fa";
import { usePreferences } from "../context/PreferencesContext";
import { trackEvent } from "../utils/analytics";
import Footer from "./Footer";
import ThemeSwitcher from "./ThemeSwitcher";

const WIDTH_KEY = "sg-sidebar-width";
const COLLAPSED_KEY = "sg-sidebar-collapsed";
const MIN_WIDTH = 228;
const MAX_WIDTH = 380;
const DEFAULT_WIDTH = 256;
const COLLAPSED_WIDTH = 72;
const MIN_CONTENT_WIDTH = 360;

const NAV_ITEMS = [
  { to: "/", labelKey: "home", icon: FaHome, end: true },
  { to: "/events", labelKey: "events", icon: FaCalendarAlt },
  { to: "/wishing", labelKey: "wishing", icon: FaGift },
  { to: "/celebrations", labelKey: "celebrations", icon: FaBirthdayCake },
  { to: "/contact", labelKey: "contactUs", icon: FaEnvelope },
  { to: "/about", labelKey: "aboutUs", icon: FaInfoCircle },
  { to: "/settings", labelKey: "settings", icon: FaCog },
  { to: "/privacy", labelKey: "privacySecurity", icon: FaLock },
];

const PAGE_TITLE_KEYS = {
  "/": "home",
  "/events": "events",
  "/wishing": "wishingStudio",
  "/celebrations": "celebrations",
  "/custom-wishes": "celebrations",
  "/contact": "contactUs",
  "/about": "aboutUs",
  "/settings": "settings",
  "/privacy": "privacySecurity",
};

// Lightweight route chunk prefetchers so hovering/focusing a nav link makes transitions instant
const ROUTE_PREFETCHERS = {
  "/events": () => import("../pages/Events"),
  "/wishing": () => import("../pages/Wishing"),
  "/celebrations": () => import("../pages/Celebrations"),
  "/contact": () => import("../pages/ContactUs"),
  "/about": () => import("../pages/AboutUs"),
  "/settings": () => import("../pages/Settings"),
  "/privacy": () => import("../pages/PrivacySecurity"),
};
const prefetchedRoutes = new Set();

function prefetchRoute(to) {
  if (prefetchedRoutes.has(to)) return;
  const loader = ROUTE_PREFETCHERS[to];
  if (loader) {
    prefetchedRoutes.add(to);
    loader().catch(() => {
      prefetchedRoutes.delete(to);
    });
  }
}

function clampWidth(width) {
  const viewportMax =
    typeof window !== "undefined"
      ? Math.max(MIN_WIDTH, Math.min(MAX_WIDTH, window.innerWidth - MIN_CONTENT_WIDTH))
      : MAX_WIDTH;
  return Math.max(MIN_WIDTH, Math.min(viewportMax, Math.round(width)));
}

function readStoredWidth() {
  try {
    const raw = Number(window.localStorage.getItem(WIDTH_KEY));
    if (Number.isFinite(raw) && raw >= MIN_WIDTH) return clampWidth(raw);
  } catch {
    // Ignore storage access errors
  }
  return DEFAULT_WIDTH;
}

function readStoredCollapsed() {
  try {
    return window.localStorage.getItem(COLLAPSED_KEY) === "true";
  } catch {
    return false;
  }
}

export default function Layout() {
  const { pathname } = useLocation();
  const { t, languageMeta, countryMeta } = usePreferences();
  const [sidebarWidth, setSidebarWidth] = useState(readStoredWidth);
  const [collapsed, setCollapsed] = useState(readStoredCollapsed);
  const [isDragging, setIsDragging] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const dragStartRef = useRef({ x: 0, width: DEFAULT_WIDTH });
  const mainPanelRef = useRef(null);

  const currentTitle = PAGE_TITLE_KEYS[pathname]
    ? t(PAGE_TITLE_KEYS[pathname])
    : t("brandName");

  // Automatically clamp sidebar width on tablet/window resize so content never gets too narrow
  useEffect(() => {
    let rafId = null;
    const handleResize = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = null;
        setSidebarWidth((prev) => clampWidth(prev));
        if (window.innerWidth >= 768) {
          setDrawerOpen(false);
        }
      });
    };
    window.addEventListener("resize", handleResize, { passive: true });
    setSidebarWidth((prev) => clampWidth(prev));
    if (window.innerWidth >= 768) {
      setDrawerOpen(false);
    }
    return () => {
      window.removeEventListener("resize", handleResize);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, []);

  // Reset right panel scroll position to top when switching navigation pages
  useEffect(() => {
    if (mainPanelRef.current && typeof mainPanelRef.current.scrollTo === "function") {
      mainPanelRef.current.scrollTo({ top: 0, behavior: "auto" });
    }
    setDrawerOpen(false);
  }, [pathname]);

  // Lock body scroll when mobile drawer is open + Escape close
  useEffect(() => {
    if (!drawerOpen) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (event) => {
      if (event.key === "Escape") setDrawerOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [drawerOpen]);

  // Persist collapse toggle
  const toggleCollapsed = useCallback(() => {
    setCollapsed((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(COLLAPSED_KEY, String(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  }, []);

  // Pointer-based draggable divider (works on mouse, trackpad, touch, stylus)
  const handleResizeStart = useCallback(
    (event) => {
      if (event.button !== undefined && event.button !== 0) return;
      event.preventDefault();
      const startWidth = collapsed ? COLLAPSED_WIDTH : sidebarWidth;
      dragStartRef.current = { x: event.clientX, width: startWidth };
      setIsDragging(true);
      document.body.classList.add("is-resizing-sidebar");
    },
    [collapsed, sidebarWidth]
  );

  useEffect(() => {
    if (!isDragging) return undefined;

    const handleMove = (event) => {
      const delta = event.clientX - dragStartRef.current.x;
      const rawNext = dragStartRef.current.width + delta;
      if (rawNext < 120) {
        setCollapsed(true);
      } else {
        setCollapsed(false);
        setSidebarWidth(clampWidth(rawNext));
      }
    };

    const handleEnd = () => {
      setIsDragging(false);
      document.body.classList.remove("is-resizing-sidebar");
      setSidebarWidth((latest) => {
        try {
          window.localStorage.setItem(WIDTH_KEY, String(latest));
        } catch {
          // Ignore storage errors
        }
        return latest;
      });
      setCollapsed((isCol) => {
        try {
          window.localStorage.setItem(COLLAPSED_KEY, String(isCol));
        } catch {
          // Ignore storage errors
        }
        return isCol;
      });
    };

    window.addEventListener("pointermove", handleMove);
    window.addEventListener("pointerup", handleEnd);
    window.addEventListener("pointercancel", handleEnd);
    return () => {
      window.removeEventListener("pointermove", handleMove);
      window.removeEventListener("pointerup", handleEnd);
      window.removeEventListener("pointercancel", handleEnd);
      document.body.classList.remove("is-resizing-sidebar");
    };
  }, [isDragging]);

  // Keyboard support for accessible resizable separator
  const handleResizerKeyDown = (event) => {
    if (event.key === "ArrowRight") {
      event.preventDefault();
      if (collapsed) {
        setCollapsed(false);
        return;
      }
      setSidebarWidth((prev) => {
        const next = clampWidth(prev + 16);
        try {
          window.localStorage.setItem(WIDTH_KEY, String(next));
        } catch {
          // ignore
        }
        return next;
      });
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      setSidebarWidth((prev) => {
        const next = clampWidth(prev - 16);
        try {
          window.localStorage.setItem(WIDTH_KEY, String(next));
        } catch {
          // ignore
        }
        return next;
      });
    } else if (event.key === "Home") {
      event.preventDefault();
      setSidebarWidth(MIN_WIDTH);
    } else if (event.key === "End") {
      event.preventDefault();
      setSidebarWidth(clampWidth(MAX_WIDTH));
    }
  };

  const effectiveWidth = collapsed ? COLLAPSED_WIDTH : sidebarWidth;

  return (
    <div
      className="dash-shell"
      style={{ "--sidebar-width": `${effectiveWidth}px` }}
    >
      {/* LEFT PANEL — Fixed Stationary Sidebar */}
      <aside
        className={`dash-sidebar ${collapsed ? "is-collapsed" : ""} ${
          isDragging ? "is-dragging" : ""
        }`}
        aria-label="Primary sidebar navigation"
      >
        <div className="dash-sidebar-header">
          <Link
            to="/"
            className="dash-brand"
            aria-label="Shubh Greetings Home"
            title="Shubh Greetings"
          >
            <img
              src="/logo.png"
              alt="Shubh Greetings logo"
              className="dash-brand-logo"
              width="38"
              height="38"
            />
            <span className="dash-brand-title">Shubh Greetings</span>
          </Link>
        </div>

        <nav className="dash-nav" aria-label="Sidebar menu">
          <span className="dash-nav-section-label">{t("menu")}</span>
          {NAV_ITEMS.map(({ to, labelKey, icon: Icon, end }) => {
            const label = t(labelKey);
            return (
              <NavLink
                key={to}
                to={to}
                end={end}
                title={collapsed ? label : undefined}
                aria-label={label}
                onMouseEnter={() => prefetchRoute(to)}
                onFocus={() => prefetchRoute(to)}
                onClick={() => trackEvent("navigation_clicked", { nav_target: to })}
                className={({ isActive }) =>
                  `dash-nav-link ${isActive ? "active" : ""}`
                }
              >
                <span className="dash-nav-icon" aria-hidden="true">
                  <Icon />
                </span>
                <span className="dash-nav-label">{label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="dash-sidebar-footer">
          <button
            type="button"
            className="dash-collapse-btn"
            onClick={toggleCollapsed}
            aria-label={collapsed ? t("expand") : t("collapse")}
            aria-expanded={!collapsed}
            title={collapsed ? t("expand") : t("collapse")}
          >
            {collapsed ? (
              <FaChevronRight aria-hidden="true" />
            ) : (
              <>
                <FaChevronLeft aria-hidden="true" />
                <span>{t("collapse")}</span>
              </>
            )}
          </button>
        </div>
      </aside>

      {/* DRAGGABLE VERTICAL DIVIDER */}
      <div
        className={`dash-resizer ${isDragging ? "is-dragging" : ""}`}
        role="separator"
        tabIndex={0}
        aria-orientation="vertical"
        aria-label="Resize navigation sidebar"
        aria-valuemin={MIN_WIDTH}
        aria-valuemax={MAX_WIDTH}
        aria-valuenow={effectiveWidth}
        title="Drag to resize sidebar"
        onPointerDown={handleResizeStart}
        onKeyDown={handleResizerKeyDown}
        onDoubleClick={toggleCollapsed}
      />

      {/* RIGHT PANEL — Independently Scrollable Main Content */}
      <div
        ref={mainPanelRef}
        className={`dash-main ${isDragging ? "is-dragging" : ""}`}
      >
        <header className="dash-topbar">
          <div className="dash-topbar-left">
            <button
              type="button"
              className="dash-mobile-trigger"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open navigation menu"
              aria-expanded={drawerOpen}
              aria-controls="mobile-dash-drawer"
            >
              <FaBars aria-hidden="true" />
            </button>

            <Link to="/" className="dash-mobile-brand">
              <img
                src="/logo.png"
                alt="Shubh Greetings logo"
                width="32"
                height="32"
              />
              <span className="dash-brand-title">Shubh Greetings</span>
            </Link>

            <span className="dash-page-title">{currentTitle}</span>
          </div>

          <div className="sg-topbar-actions">
            <Link
              to="/settings"
              className="sg-pref-quick-btn"
              title={`${t("settingsTitle")}: ${languageMeta.name} · ${countryMeta.name}`}
              aria-label={`${t("settingsTitle")}: ${languageMeta.name}, ${countryMeta.name}`}
            >
              <span aria-hidden="true">{countryMeta.flag}</span>
              <span className="sg-pref-quick-label">
                {languageMeta.shortLabel}
              </span>
            </Link>
            <ThemeSwitcher />
          </div>
        </header>

        <main className="dash-content" id="main-content">
          <div key={pathname} className="sg-page-enter">
            <Outlet />
          </div>
        </main>

        <Footer />
      </div>

      {/* MOBILE DRAWER BACKDROP */}
      <div
        className={`dash-drawer-backdrop ${drawerOpen ? "open" : ""}`}
        onClick={() => setDrawerOpen(false)}
        aria-hidden="true"
      />

      {/* MOBILE SLIDE-OUT NAVIGATION DRAWER */}
      <aside
        id="mobile-dash-drawer"
        className={`dash-drawer ${drawerOpen ? "open" : ""}`}
        aria-label="Mobile navigation drawer"
        aria-hidden={!drawerOpen}
      >
        <div className="dash-sidebar-header">
          <Link
            to="/"
            className="dash-brand"
            onClick={() => setDrawerOpen(false)}
          >
            <img
              src="/logo.png"
              alt="Shubh Greetings logo"
              className="dash-brand-logo"
              width="38"
              height="38"
            />
            <span className="dash-brand-title">Shubh Greetings</span>
          </Link>
          <button
            type="button"
            className="dash-mobile-trigger"
            onClick={() => setDrawerOpen(false)}
            aria-label="Close navigation menu"
          >
            <FaTimes aria-hidden="true" />
          </button>
        </div>

        <nav className="dash-nav">
          <span className="dash-nav-section-label">{t("menu")}</span>
          {NAV_ITEMS.map(({ to, labelKey, icon: Icon, end }) => {
            const label = t(labelKey);
            return (
              <NavLink
                key={to}
                to={to}
                end={end}
                onMouseEnter={() => prefetchRoute(to)}
                onFocus={() => prefetchRoute(to)}
                onClick={() => {
                  trackEvent("navigation_clicked", { nav_target: to });
                  setDrawerOpen(false);
                }}
                className={({ isActive }) =>
                  `dash-nav-link ${isActive ? "active" : ""}`
                }
              >
                <span className="dash-nav-icon" aria-hidden="true">
                  <Icon />
                </span>
                <span className="dash-nav-label">{label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="dash-sidebar-footer">
          <Link
            to="/wishing"
            className="btn btn-gold btn-block"
            onClick={() => setDrawerOpen(false)}
          >
            <FaGift aria-hidden="true" />
            <span>{t("createAWish")}</span>
          </Link>
        </div>
      </aside>
    </div>
  );
}
