import React, { Suspense, lazy, useEffect, useRef } from "react";
import { BrowserRouter as Router, Routes, Route, useLocation } from "react-router-dom";
import { ThemeProvider } from "./context/ThemeContext";
import { PreferencesProvider, usePreferences } from "./context/PreferencesContext";
import ErrorBoundary from "./components/ErrorBoundary";
import PageLoader from "./components/PageLoader";
import Layout from "./components/layout";
import { initAnalytics, isAnalyticsConfigured, trackEvent, trackPageView } from "./utils/analytics";

// Keep HomePage eager for fastest first paint; code-split secondary routes & overlays
import HomePage from "./pages/HomePage";

const AboutUs = lazy(() => import("./pages/AboutUs"));
const ContactUs = lazy(() => import("./pages/ContactUs"));
const PrivacySecurity = lazy(() => import("./pages/PrivacySecurity"));
const Events = lazy(() => import("./pages/Events"));
const Wishing = lazy(() => import("./pages/Wishing"));
const Celebrations = lazy(() => import("./pages/Celebrations"));
const Settings = lazy(() => import("./pages/Settings"));
const NotFound = lazy(() => import("./pages/NotFound"));
const WelcomeModal = lazy(() => import("./components/WelcomeModal"));
const AnalyticsConsentBanner = lazy(() => import("./components/AnalyticsConsentBanner"));

function LazyOverlays() {
  const { showWelcomeModal } = usePreferences();
  const showConsent = isAnalyticsConfigured();

  if (!showWelcomeModal && !showConsent) {
    return null;
  }

  return (
    <Suspense fallback={null}>
      {showWelcomeModal && <WelcomeModal />}
      {showConsent && <AnalyticsConsentBanner />}
    </Suspense>
  );
}

function RouteAnalyticsTracker() {
  const location = useLocation();
  const lastSemanticRef = useRef("");

  useEffect(() => {
    initAnalytics();
  }, []);

  useEffect(() => {
    const pathname = location.pathname || "/";
    trackPageView(pathname);

    if (pathname === "/wishing" && lastSemanticRef.current !== "/wishing") {
      lastSemanticRef.current = "/wishing";
      trackEvent("festival_page_view", { page_path: "/wishing" });
    } else if (pathname === "/celebrations" || pathname === "/custom-wishes") {
      const occ =
        new URLSearchParams(location.search || "").get("occasion") === "anniversary"
          ? "anniversary"
          : "birthday";
      const key = `${pathname}:${occ}`;
      if (lastSemanticRef.current !== key) {
        lastSemanticRef.current = key;
        trackEvent(
          occ === "anniversary" ? "anniversary_page_view" : "birthday_page_view",
          { occasion: occ }
        );
      }
    } else if (lastSemanticRef.current !== pathname) {
      lastSemanticRef.current = pathname;
    }
  }, [location.pathname, location.search]);

  return null;
}

function App() {
  return (
    <ThemeProvider>
      <PreferencesProvider>
        <ErrorBoundary>
          <Router>
            <RouteAnalyticsTracker />
            <LazyOverlays />
            <Suspense fallback={<PageLoader />}>
              <Routes>
                <Route path="/" element={<Layout />}>
                  <Route index element={<HomePage />} />
                  <Route path="about" element={<AboutUs />} />
                  <Route path="contact" element={<ContactUs />} />
                  <Route path="privacy" element={<PrivacySecurity />} />
                  <Route path="events" element={<Events />} />
                  <Route path="wishing" element={<Wishing />} />
                  <Route path="celebrations" element={<Celebrations />} />
                  <Route path="custom-wishes" element={<Celebrations />} />
                  <Route path="settings" element={<Settings />} />
                  <Route path="*" element={<NotFound />} />
                </Route>
              </Routes>
            </Suspense>
          </Router>
        </ErrorBoundary>
      </PreferencesProvider>
    </ThemeProvider>
  );
}

export default App;
