// Centralized Country-Wise Festival Configuration (100% Frontend-Only)
// Easy to extend: add a country entry to COUNTRY_FESTIVAL_PROFILES with its timezone,
// default locale, and any extra country-specific festival IDs.
// Globally celebrated festivals are included automatically for every country.

export const GLOBAL_FESTIVAL_IDS = [
  "new-year",
  "valentines-day",
  "good-friday",
  "easter",
  "mothers-day",
  "fathers-day",
  "friendship-day",
  "eid-al-fitr",
  "eid-al-adha",
  "muharram",
  "milad-un-nabi",
  "christmas",
  "birthday",
  "anniversary",
];

const GLOBAL_SET = new Set(GLOBAL_FESTIVAL_IDS);

// Country-specific profiles covering the 5 primary countries + 14 additional countries.
// Any other ISO country code automatically receives GLOBAL_FESTIVAL_IDS.
export const COUNTRY_FESTIVAL_PROFILES = {
  IN: {
    code: "IN",
    timezone: "Asia/Kolkata",
    defaultLocale: "en-IN",
    includeAllIndianFestivals: true,
    extraFestivalIds: [],
  },
  US: {
    code: "US",
    timezone: "America/New_York",
    defaultLocale: "en-US",
    extraFestivalIds: [
      "memorial-day",
      "us-independence-day",
      "labor-day-us",
      "halloween",
      "veterans-day",
      "us-thanksgiving",
      "st-patricks-day",
    ],
  },
  GB: {
    code: "GB",
    timezone: "Europe/London",
    defaultLocale: "en-GB",
    extraFestivalIds: [
      "st-patricks-day",
      "halloween",
      "bonfire-night",
      "remembrance-day",
      "boxing-day",
    ],
  },
  CA: {
    code: "CA",
    timezone: "America/Toronto",
    defaultLocale: "en-CA",
    extraFestivalIds: [
      "family-day-ca",
      "st-patricks-day",
      "victoria-day",
      "canada-day",
      "ca-thanksgiving",
      "halloween",
      "remembrance-day",
      "boxing-day",
    ],
  },
  AU: {
    code: "AU",
    timezone: "Australia/Sydney",
    defaultLocale: "en-AU",
    extraFestivalIds: [
      "australia-day",
      "st-patricks-day",
      "anzac-day",
      "kings-birthday-au",
      "labour-day-au",
      "halloween",
      "boxing-day",
    ],
  },
  NZ: {
    code: "NZ",
    timezone: "Pacific/Auckland",
    defaultLocale: "en-NZ",
    extraFestivalIds: ["waitangi-day", "anzac-day", "halloween", "boxing-day"],
  },
  IE: {
    code: "IE",
    timezone: "Europe/Dublin",
    defaultLocale: "en-IE",
    extraFestivalIds: ["st-patricks-day", "halloween"],
  },
  FR: {
    code: "FR",
    timezone: "Europe/Paris",
    defaultLocale: "fr-FR",
    extraFestivalIds: ["bastille-day", "halloween"],
  },
  DE: {
    code: "DE",
    timezone: "Europe/Berlin",
    defaultLocale: "de-DE",
    extraFestivalIds: ["german-unity-day", "halloween"],
  },
  JP: {
    code: "JP",
    timezone: "Asia/Tokyo",
    defaultLocale: "ja-JP",
    extraFestivalIds: ["childrens-day-jp", "halloween"],
  },
  CN: {
    code: "CN",
    timezone: "Asia/Shanghai",
    defaultLocale: "zh-CN",
    extraFestivalIds: ["lunar-new-year"],
  },
  HK: {
    code: "HK",
    timezone: "Asia/Hong_Kong",
    defaultLocale: "en-HK",
    extraFestivalIds: ["lunar-new-year"],
  },
  TW: {
    code: "TW",
    timezone: "Asia/Taipei",
    defaultLocale: "zh-TW",
    extraFestivalIds: ["lunar-new-year"],
  },
  KR: {
    code: "KR",
    timezone: "Asia/Seoul",
    defaultLocale: "ko-KR",
    extraFestivalIds: ["lunar-new-year"],
  },
  VN: {
    code: "VN",
    timezone: "Asia/Ho_Chi_Minh",
    defaultLocale: "vi-VN",
    extraFestivalIds: ["lunar-new-year"],
  },
  SG: {
    code: "SG",
    timezone: "Asia/Singapore",
    defaultLocale: "en-SG",
    extraFestivalIds: [
      "lunar-new-year",
      "pongal",
      "buddha-purnima",
      "singapore-national-day",
      "diwali",
    ],
  },
  MY: {
    code: "MY",
    timezone: "Asia/Kuala_Lumpur",
    defaultLocale: "en-MY",
    extraFestivalIds: ["lunar-new-year", "pongal", "buddha-purnima", "diwali"],
  },
  NP: {
    code: "NP",
    timezone: "Asia/Kathmandu",
    defaultLocale: "ne-NP",
    extraFestivalIds: [
      "makar-sankranti",
      "maha-shivaratri",
      "holi",
      "buddha-purnima",
      "janmashtami",
      "dussehra",
      "diwali",
      "chhath-puja",
    ],
  },
  BD: {
    code: "BD",
    timezone: "Asia/Dhaka",
    defaultLocale: "bn-BD",
    extraFestivalIds: ["durga-puja", "buddha-purnima"],
  },
  LK: {
    code: "LK",
    timezone: "Asia/Colombo",
    defaultLocale: "en-LK",
    extraFestivalIds: ["pongal", "buddha-purnima", "diwali"],
  },
  MX: {
    code: "MX",
    timezone: "America/Mexico_City",
    defaultLocale: "es-MX",
    extraFestivalIds: ["dia-de-los-muertos", "halloween"],
  },
  AE: {
    code: "AE",
    timezone: "Asia/Dubai",
    defaultLocale: "en-AE",
    extraFestivalIds: ["uae-national-day", "diwali"],
  },
  ZA: {
    code: "ZA",
    timezone: "Africa/Johannesburg",
    defaultLocale: "en-ZA",
    extraFestivalIds: ["south-africa-heritage-day", "diwali"],
  },
  MU: {
    code: "MU",
    timezone: "Indian/Mauritius",
    defaultLocale: "en-MU",
    extraFestivalIds: ["maha-shivaratri", "diwali"],
  },
  FJ: {
    code: "FJ",
    timezone: "Pacific/Fiji",
    defaultLocale: "en-FJ",
    extraFestivalIds: ["diwali", "holi"],
  },
};

export function getCountryProfile(countryCode = "IN") {
  const code = String(countryCode || "IN").trim().toUpperCase();
  if (COUNTRY_FESTIVAL_PROFILES[code]) {
    return COUNTRY_FESTIVAL_PROFILES[code];
  }
  return {
    code,
    timezone: "UTC",
    defaultLocale: "en-GB",
    extraFestivalIds: [],
  };
}

export function getCountryCalendarTimezone(countryCode = "IN", fallbackTimezone = "Asia/Kolkata") {
  const code = String(countryCode || "IN").trim().toUpperCase();
  return COUNTRY_FESTIVAL_PROFILES[code]?.timezone || fallbackTimezone || "UTC";
}

export function isFestivalConfiguredForCountry(festival, countryCode = "IN") {
  if (!festival) return false;
  const code = String(countryCode || "IN").trim().toUpperCase();

  // Globally celebrated festivals appear for every country
  if (GLOBAL_SET.has(festival.id)) return true;

  const profile = COUNTRY_FESTIVAL_PROFILES[code];
  if (profile) {
    if (profile.extraFestivalIds && profile.extraFestivalIds.includes(festival.id)) {
      return true;
    }
    if (profile.includeAllIndianFestivals) {
      // India includes all Indian festivals (everything except non-IN International entries)
      if (festival.category !== "International") return true;
      return Array.isArray(festival.countries) && festival.countries.includes("IN");
    }
    return Array.isArray(festival.countries) && festival.countries.includes(code);
  }

  // Fallback for countries without an explicit custom profile: show global festivals + any tagged match
  return Array.isArray(festival.countries) &&
    (festival.countries.includes("GLOBAL") || festival.countries.includes(code));
}

export function getConfiguredCountryCodes() {
  return Object.keys(COUNTRY_FESTIVAL_PROFILES);
}
