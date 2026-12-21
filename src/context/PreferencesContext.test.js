import React from "react";
import { fireEvent, render, screen, within } from "@testing-library/react";

jest.mock(
  "react-router-dom",
  () => {
    const ReactLib = require("react");
    return {
      MemoryRouter: ({ children }) => ReactLib.createElement(ReactLib.Fragment, null, children),
      Link: ({ to, children, ...rest }) =>
        ReactLib.createElement("a", { href: typeof to === "string" ? to : "/", ...rest }, children),
      NavLink: ({ to, children, className, end, ...rest }) =>
        ReactLib.createElement(
          "a",
          {
            href: typeof to === "string" ? to : "/",
            className: typeof className === "function" ? className({ isActive: false }) : className,
            ...rest,
          },
          children
        ),
      Outlet: () => ReactLib.createElement("div", { "data-testid": "outlet" }),
      useLocation: () => ({ pathname: "/", search: "", hash: "" }),
      useNavigate: () => jest.fn(),
      useSearchParams: () => [new URLSearchParams(), jest.fn()],
    };
  },
  { virtual: true }
);

import { MemoryRouter } from "react-router-dom";
import {
  COUNTRIES,
  LANGUAGES,
  normalizeCountry,
  normalizeLanguage,
  POPULAR_COUNTRIES,
  PREFERENCES_STORAGE_KEY,
} from "../data/preferencesConfig";
import { translate } from "../data/translations";
import {
  festivalAppliesToCountry,
  getAllEventsSorted,
  getNextUpcomingFestival,
} from "../data/festivalCalendar";
import { PreferencesProvider } from "./PreferencesContext";
import WelcomeModal from "../components/WelcomeModal";
import Settings from "../pages/Settings";
import Layout from "../components/layout";
import HomePage from "../pages/HomePage";
import EventsSection from "../components/sections/EventsSection";
import Wishing from "../pages/Wishing";
import { ThemeProvider } from "./ThemeContext";

beforeEach(() => {
  window.localStorage.clear();
});

test("exposes all 10 required languages and all countries with 5 popular first", () => {
  expect(LANGUAGES.map((l) => l.code)).toEqual([
    "en",
    "hi",
    "gu",
    "pa",
    "mr",
    "bn",
    "ta",
    "te",
    "kn",
    "ml",
  ]);
  expect(POPULAR_COUNTRIES.map((c) => c.code)).toEqual([
    "IN",
    "US",
    "GB",
    "CA",
    "AU",
  ]);
  expect(COUNTRIES.length).toBeGreaterThan(190);
  expect(COUNTRIES.slice(0, 5).map((c) => c.code)).toEqual([
    "IN",
    "US",
    "GB",
    "CA",
    "AU",
  ]);
});

test("handles invalid language/country codes and falls back gracefully to English translations", () => {
  expect(normalizeLanguage("unknown")).toBe("en");
  expect(normalizeLanguage("hi-IN")).toBe("hi");
  expect(normalizeLanguage("gu-IN")).toBe("gu");
  expect(normalizeCountry("ZZ")).toBe("IN");
  expect(normalizeCountry("us")).toBe("US");
  // Missing translation key falls back to English or key name, never blank
  expect(translate("ml", "hoverPreview")).toBe(translate("en", "hoverPreview"));
  expect(translate("hi", "welcomeTitle")).not.toBe("");
});

test("country personalization highlights India, US, UK, Canada, and Australia festivals", () => {
  const all = getAllEventsSorted(new Date("2026-12-19T10:00:00Z"));
  expect(all.some((e) => e.id === "diwali" && festivalAppliesToCountry(e, "IN"))).toBe(true);
  expect(all.some((e) => e.id === "us-thanksgiving" && festivalAppliesToCountry(e, "US"))).toBe(true);
  expect(all.some((e) => e.id === "bonfire-night" && festivalAppliesToCountry(e, "GB"))).toBe(true);
  expect(all.some((e) => e.id === "canada-day" && festivalAppliesToCountry(e, "CA"))).toBe(true);
  expect(all.some((e) => e.id === "anzac-day" && festivalAppliesToCountry(e, "AU"))).toBe(true);
  expect(all.some((e) => e.id === "christmas" && festivalAppliesToCountry(e, "US"))).toBe(true);

  // Dec 26 shows Boxing Day in UK, New Year's Day in India
  const dec26 = new Date("2026-12-26T06:00:00Z");
  expect(getNextUpcomingFestival(dec26, "GB").id).toBe("boxing-day");
  expect(getNextUpcomingFestival(dec26, "IN").id).toBe("new-year");
});

test("first-time visitor completes 3-step welcome popup (Hindi + India) and persists", () => {
  render(
    <ThemeProvider>
      <PreferencesProvider>
        <MemoryRouter>
          <WelcomeModal />
          <HomePage />
        </MemoryRouter>
      </PreferencesProvider>
    </ThemeProvider>
  );

  // Step 1: Welcome popup is visible, English selected by default
  expect(screen.getByText(/Welcome to Shubh Greetings!/i)).toBeInTheDocument();
  expect(screen.getByRole("radio", { name: /English/i })).toHaveAttribute("aria-checked", "true");

  // Select Hindi and advance to Step 2
  fireEvent.click(screen.getByRole("radio", { name: /Hindi/i }));
  fireEvent.click(screen.getByRole("button", { name: /आगे/i }));

  // Step 2: Searchable country dropdown -> select India
  const modal = screen.getByRole("dialog");
  expect(within(modal).getByText(/अपना देश चुनें/i)).toBeInTheDocument();
  const trigger = within(modal).getByRole("button", { name: /India/i });
  fireEvent.click(trigger);
  const searchInput = within(modal).getByPlaceholderText(/देश का नाम खोजें/i);
  fireEvent.change(searchInput, { target: { value: "United States" } });
  expect(within(modal).getByRole("option", { name: /United States/i })).toBeInTheDocument();
  fireEvent.change(searchInput, { target: { value: "India" } });
  fireEvent.click(within(modal).getByRole("option", { name: /^.*India.*$/i }));

  // Advance to Step 3: Confirmation summary
  fireEvent.click(within(modal).getByRole("button", { name: /आगे/i }));
  expect(within(modal).getByText(/हिंदी \(Hindi\)/i)).toBeInTheDocument();
  expect(within(modal).getByRole("button", { name: /आगे बढ़ें/i })).toBeInTheDocument();

  // Click Continue -> persists to localStorage and closes modal
  fireEvent.click(within(modal).getByRole("button", { name: /आगे बढ़ें/i }));
  const stored = JSON.parse(window.localStorage.getItem(PREFERENCES_STORAGE_KEY));
  expect(stored).toEqual({
    language: "hi",
    country: "IN",
    hasCompletedOnboarding: true,
  });
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  // Home page now displays Hindi text
  expect(screen.getByText(/लोकप्रिय त्योहारी शुभकामनाएँ/i)).toBeInTheDocument();
});

test("Skip for Now closes popup, persists onboarding complete, and prevents repeat popup", () => {
  const { unmount } = render(
    <ThemeProvider>
      <PreferencesProvider>
        <MemoryRouter>
          <WelcomeModal />
        </MemoryRouter>
      </PreferencesProvider>
    </ThemeProvider>
  );

  fireEvent.click(screen.getByRole("button", { name: /Skip for Now/i }));
  const stored = JSON.parse(window.localStorage.getItem(PREFERENCES_STORAGE_KEY));
  expect(stored.hasCompletedOnboarding).toBe(true);
  expect(stored.language).toBe("en");
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

  unmount();

  // Returning visitor does not see welcome popup again
  render(
    <ThemeProvider>
      <PreferencesProvider>
        <MemoryRouter>
          <WelcomeModal />
        </MemoryRouter>
      </PreferencesProvider>
    </ThemeProvider>
  );
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
});

test("corrupt localStorage is handled safely without crashing", () => {
  window.localStorage.setItem(PREFERENCES_STORAGE_KEY, "{not valid json");
  render(
    <ThemeProvider>
      <PreferencesProvider>
        <MemoryRouter>
          <WelcomeModal />
        </MemoryRouter>
      </PreferencesProvider>
    </ThemeProvider>
  );
  expect(screen.getByText(/Welcome to Shubh Greetings!/i)).toBeInTheDocument();
});

test("Settings updates language and country immediately without reload", () => {
  window.localStorage.setItem(
    PREFERENCES_STORAGE_KEY,
    JSON.stringify({ language: "en", country: "IN", hasCompletedOnboarding: true })
  );

  render(
    <ThemeProvider>
      <PreferencesProvider>
        <MemoryRouter>
          <Settings />
        </MemoryRouter>
      </PreferencesProvider>
    </ThemeProvider>
  );

  fireEvent.click(screen.getByRole("radio", { name: /Gujarati/i }));
  fireEvent.click(screen.getByRole("button", { name: /Save Preferences/i }));

  const stored = JSON.parse(window.localStorage.getItem(PREFERENCES_STORAGE_KEY));
  expect(stored.language).toBe("gu");
  expect(stored.hasCompletedOnboarding).toBe(true);
  expect(screen.getByText(/પસંદગીઓ સેવ થઈ ગઈ!/i)).toBeInTheDocument();
});

test("Layout sidebar renders Settings link and translated nav labels", () => {
  window.localStorage.setItem(
    PREFERENCES_STORAGE_KEY,
    JSON.stringify({ language: "hi", country: "IN", hasCompletedOnboarding: true })
  );

  render(
    <ThemeProvider>
      <PreferencesProvider>
        <MemoryRouter>
          <Layout />
        </MemoryRouter>
      </PreferencesProvider>
    </ThemeProvider>
  );

  expect(screen.getAllByText(/सेटिंग्स/i).length).toBeGreaterThan(0);
  expect(screen.getAllByText(/त्योहार/i).length).toBeGreaterThan(0);
});

test("country festival filtering accurately maps IN, US, GB, CA, AU, and additional countries", () => {
  const byId = (id) => getAllEventsSorted(new Date("2026-12-19T10:00:00Z")).find((e) => e.id === id);

  // India
  expect(festivalAppliesToCountry(byId("diwali"), "IN")).toBe(true);
  expect(festivalAppliesToCountry(byId("pongal"), "IN")).toBe(true);
  expect(festivalAppliesToCountry(byId("lohri"), "IN")).toBe(true);
  expect(festivalAppliesToCountry(byId("us-thanksgiving"), "IN")).toBe(false);
  expect(festivalAppliesToCountry(byId("bonfire-night"), "IN")).toBe(false);

  // United States
  ["memorial-day", "us-independence-day", "labor-day-us", "veterans-day", "us-thanksgiving", "halloween", "christmas", "easter", "new-year"].forEach((id) => {
    expect(festivalAppliesToCountry(byId(id), "US")).toBe(true);
  });
  expect(festivalAppliesToCountry(byId("pongal"), "US")).toBe(false);

  // United Kingdom
  ["bonfire-night", "boxing-day", "remembrance-day", "halloween", "christmas", "easter", "new-year"].forEach((id) => {
    expect(festivalAppliesToCountry(byId(id), "GB")).toBe(true);
  });
  expect(festivalAppliesToCountry(byId("canada-day"), "GB")).toBe(false);

  // Canada
  ["canada-day", "ca-thanksgiving", "victoria-day", "family-day-ca", "remembrance-day", "halloween", "christmas", "easter"].forEach((id) => {
    expect(festivalAppliesToCountry(byId(id), "CA")).toBe(true);
  });

  // Australia
  ["australia-day", "anzac-day", "kings-birthday-au", "labour-day-au", "halloween", "boxing-day", "christmas", "easter"].forEach((id) => {
    expect(festivalAppliesToCountry(byId(id), "AU")).toBe(true);
  });

  // Additional countries + fallback global
  expect(festivalAppliesToCountry(byId("waitangi-day"), "NZ")).toBe(true);
  expect(festivalAppliesToCountry(byId("bastille-day"), "FR")).toBe(true);
  expect(festivalAppliesToCountry(byId("german-unity-day"), "DE")).toBe(true);
  expect(festivalAppliesToCountry(byId("lunar-new-year"), "CN")).toBe(true);
  expect(festivalAppliesToCountry(byId("singapore-national-day"), "SG")).toBe(true);
  expect(festivalAppliesToCountry(byId("uae-national-day"), "AE")).toBe(true);
  expect(festivalAppliesToCountry(byId("south-africa-heritage-day"), "ZA")).toBe(true);
  expect(festivalAppliesToCountry(byId("childrens-day-jp"), "JP")).toBe(true);
  expect(festivalAppliesToCountry(byId("dia-de-los-muertos"), "MX")).toBe(true);
  expect(festivalAppliesToCountry(byId("christmas"), "BR")).toBe(true);
  expect(festivalAppliesToCountry(byId("eid-al-fitr"), "BR")).toBe(true);
});

test("language and country are independent (e.g., United States + Hindi)", () => {
  window.localStorage.setItem(
    PREFERENCES_STORAGE_KEY,
    JSON.stringify({ language: "hi", country: "US", hasCompletedOnboarding: true })
  );

  render(
    <ThemeProvider>
      <PreferencesProvider>
        <MemoryRouter>
          <EventsSection id="events-us-hi" />
        </MemoryRouter>
      </PreferencesProvider>
    </ThemeProvider>
  );

  // Hindi UI label is shown while US festivals are filtered
  expect(screen.getByText(/संयुक्त राज्य अमेरिका के त्योहार/i)).toBeInTheDocument();
  expect(screen.getByText(/Thanksgiving \(USA\)/i)).toBeInTheDocument();
  expect(screen.getByText(/Independence Day \(USA\)/i)).toBeInTheDocument();
  expect(screen.queryByText(/^Pongal$/i)).not.toBeInTheDocument();
});

test("Wishing dropdown filters by selected country and switches to All Countries on demand", () => {
  window.localStorage.setItem(
    PREFERENCES_STORAGE_KEY,
    JSON.stringify({ language: "en", country: "GB", hasCompletedOnboarding: true })
  );

  render(
    <ThemeProvider>
      <PreferencesProvider>
        <MemoryRouter>
          <Wishing />
        </MemoryRouter>
      </PreferencesProvider>
    </ThemeProvider>
  );

  const select = screen.getByLabelText(/Select Festival/i);
  const ukOptions = within(select).getAllByRole("option").map((o) => o.value);
  expect(ukOptions).toContain("Bonfire Night");
  expect(ukOptions).toContain("Boxing Day");
  expect(ukOptions).toContain("Remembrance Day");
  expect(ukOptions).not.toContain("Pongal");

  // Manual message is preserved even when switching dropdown scope
  const messageBox = screen.getByLabelText(/Your Message/i);
  fireEvent.change(messageBox, { target: { value: "My custom personal greeting!" } });

  fireEvent.click(screen.getByRole("button", { name: /All Countries/i }));
  const allOptions = within(select).getAllByRole("option").map((o) => o.value);
  expect(allOptions).toContain("Pongal");
  expect(allOptions).toContain("Diwali");
  expect(messageBox.value).toBe("My custom personal greeting!");
});
