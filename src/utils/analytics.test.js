import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import {
  __resetAnalyticsForTest,
  GA_CONSENT_KEY,
  getAnalyticsConsent,
  getMeasurementId,
  initAnalytics,
  sanitizeEventParams,
  setAnalyticsConsent,
  stripQueryAndHash,
  trackEvent,
  trackGreetingCreated,
  trackGreetingDownloaded,
  trackGreetingShared,
  trackPageView,
} from "./analytics";
import AnalyticsConsentBanner from "../components/AnalyticsConsentBanner";

const ORIGINAL_ENV = { ...process.env };

beforeEach(() => {
  __resetAnalyticsForTest();
  window.localStorage.clear();
  window.dataLayer = [];
  delete window.gtag;
  document.querySelectorAll("script[data-ga-measurement-id]").forEach((el) => el.remove());
  process.env.REACT_APP_GA_MEASUREMENT_ID = "G-TEST123456";
  process.env.REACT_APP_GA_DEBUG = "true";
});

afterEach(() => {
  process.env = { ...ORIGINAL_ENV };
});

test("validates GA4 Measurement ID format", () => {
  expect(getMeasurementId()).toBe("G-TEST123456");
  process.env.REACT_APP_GA_MEASUREMENT_ID = "UA-12345";
  expect(getMeasurementId()).toBe("");
  process.env.REACT_APP_GA_MEASUREMENT_ID = "";
  expect(getMeasurementId()).toBe("");
});

test("blocks initialization without consent or on localhost without debug flag", () => {
  // Without consent
  expect(initAnalytics()).toBe(false);
  expect(document.querySelectorAll("script[data-ga-measurement-id]")).toHaveLength(0);

  // With consent granted, but localhost without debug mode
  window.localStorage.setItem(GA_CONSENT_KEY, "granted");
  process.env.REACT_APP_GA_DEBUG = "false";
  expect(initAnalytics()).toBe(false);
  expect(document.querySelectorAll("script[data-ga-measurement-id]")).toHaveLength(0);
});

test("loads Google tag asynchronously only once with send_page_view disabled", () => {
  window.localStorage.setItem(GA_CONSENT_KEY, "granted");
  const gtagMock = jest.fn();
  window.gtag = gtagMock;

  expect(initAnalytics()).toBe(true);
  expect(initAnalytics()).toBe(true);

  const scripts = document.querySelectorAll("script[data-ga-measurement-id]");
  expect(scripts).toHaveLength(1);
  expect(scripts[0].async).toBe(true);
  expect(scripts[0].src).toContain("G-TEST123456");

  expect(gtagMock).toHaveBeenCalledWith(
    "consent",
    "default",
    expect.objectContaining({ analytics_storage: "denied", ad_storage: "denied" })
  );
  expect(gtagMock).toHaveBeenCalledWith(
    "consent",
    "update",
    expect.objectContaining({ analytics_storage: "granted" })
  );
  expect(gtagMock).toHaveBeenCalledWith(
    "config",
    "G-TEST123456",
    expect.objectContaining({ send_page_view: false, anonymize_ip: true })
  );
});

test("strips query strings and PII from page views and event parameters", () => {
  expect(stripQueryAndHash("/wishing?festival=Diwali&sender=Aarav&msg=Secret#top")).toBe(
    "/wishing"
  );

  const clean = sanitizeEventParams({
    occasion: "birthday",
    relationship_category: "Mother",
    sender_name: "Aarav",
    recipient_name: "Mom",
    email: "user@example.com",
    message: "Happy Birthday!",
    photo: "data:image/png;base64,abc",
    style: "user@leak.com",
    template_category: "floral",
    language: "en",
  });

  expect(clean).toEqual({
    occasion: "birthday",
    relationship_category: "Mother",
    template_category: "floral",
    language: "en",
  });
});

test("tracks single page_view per navigation and deduplicates repeats", () => {
  window.localStorage.setItem(GA_CONSENT_KEY, "granted");
  const gtagMock = jest.fn();
  window.gtag = gtagMock;

  expect(trackPageView("/wishing?sender=Rahul&msg=Hi", "Wishing")).toBe(true);
  expect(trackPageView("/wishing?sender=Other", "Wishing")).toBe(false);
  expect(trackPageView("/celebrations", "Celebrations")).toBe(true);

  const pvCalls = gtagMock.mock.calls.filter((c) => c[0] === "event" && c[1] === "page_view");
  expect(pvCalls).toHaveLength(2);
  expect(pvCalls[0][2].page_path).toBe("/wishing");
  expect(pvCalls[0][2].page_location).not.toContain("Rahul");
});

test("helper functions emit expected GA4 events without PII", () => {
  window.localStorage.setItem(GA_CONSENT_KEY, "granted");
  const gtagMock = jest.fn();
  window.gtag = gtagMock;

  trackGreetingCreated({
    occasion: "birthday",
    relationshipCategory: "Mother",
    templateCategory: "parents",
    language: "en",
    style: "emotional",
    hasPhoto: true,
  });
  trackGreetingShared({
    occasion: "festival",
    sharingPlatform: "whatsapp",
    festivalCategory: "Lights & Prosperity",
    language: "hi",
  });
  trackGreetingDownloaded({
    occasion: "anniversary",
    downloadFormat: "png",
    relationshipCategory: "Wife",
  });
  trackEvent("contact_form_success");

  const eventNames = gtagMock.mock.calls
    .filter((c) => c[0] === "event")
    .map((c) => c[1]);
  expect(eventNames).toEqual([
    "greeting_created",
    "festival_greeting_shared",
    "greeting_downloaded",
    "contact_form_success",
  ]);
});

test("AnalyticsConsentBanner persists user choice and hides after decision", () => {
  const { rerender } = render(<AnalyticsConsentBanner />);
  expect(screen.getByRole("region", { name: /Analytics privacy consent/i })).toBeInTheDocument();

  fireEvent.click(screen.getByRole("button", { name: /Accept/i }));
  expect(getAnalyticsConsent()).toBe("granted");
  expect(screen.queryByRole("region", { name: /Analytics privacy consent/i })).not.toBeInTheDocument();

  setAnalyticsConsent("denied");
  expect(getAnalyticsConsent()).toBe("denied");
  rerender(<AnalyticsConsentBanner />);
  expect(screen.queryByRole("region", { name: /Analytics privacy consent/i })).not.toBeInTheDocument();
});
