// Centralized Language & Country Configuration (zero external dependencies)

export const PREFERENCES_STORAGE_KEY = "sg-preferences";

export const POPULAR_COUNTRY_CODES = ["IN", "US", "GB", "CA", "AU"];

export const LANGUAGES = [
  {
    code: "en",
    name: "English",
    nativeName: "English",
    flag: "🇬🇧",
    shortLabel: "EN",
    locale: "en-GB",
  },
  {
    code: "hi",
    name: "Hindi",
    nativeName: "हिंदी",
    flag: "🇮🇳",
    shortLabel: "हिं",
    locale: "hi-IN",
  },
  {
    code: "gu",
    name: "Gujarati",
    nativeName: "ગુજરાતી",
    flag: "🇮🇳",
    shortLabel: "ગુજ",
    locale: "gu-IN",
  },
  {
    code: "pa",
    name: "Punjabi",
    nativeName: "ਪੰਜਾਬੀ",
    flag: "🇮🇳",
    shortLabel: "ਪੰ",
    locale: "pa-IN",
  },
  {
    code: "mr",
    name: "Marathi",
    nativeName: "मराठी",
    flag: "🇮🇳",
    shortLabel: "मरा",
    locale: "mr-IN",
  },
  {
    code: "bn",
    name: "Bengali",
    nativeName: "বাংলা",
    flag: "🇮🇳",
    shortLabel: "বাং",
    locale: "bn-IN",
  },
  {
    code: "ta",
    name: "Tamil",
    nativeName: "தமிழ்",
    flag: "🇮🇳",
    shortLabel: "தமி",
    locale: "ta-IN",
  },
  {
    code: "te",
    name: "Telugu",
    nativeName: "తెలుగు",
    flag: "🇮🇳",
    shortLabel: "తె",
    locale: "te-IN",
  },
  {
    code: "kn",
    name: "Kannada",
    nativeName: "ಕನ್ನಡ",
    flag: "🇮🇳",
    shortLabel: "ಕನ್",
    locale: "kn-IN",
  },
  {
    code: "ml",
    name: "Malayalam",
    nativeName: "മലയാളം",
    flag: "🇮🇳",
    shortLabel: "മല",
    locale: "ml-IN",
  },
];

// Convert ISO 3166-1 alpha-2 code to Unicode regional indicator flag emoji
export function codeToFlag(code) {
  const upper = String(code || "").toUpperCase();
  if (!/^[A-Z]{2}$/.test(upper)) return "🌍";
  return String.fromCodePoint(
    127397 + upper.charCodeAt(0),
    127397 + upper.charCodeAt(1)
  );
}

// Primary timezone hints for accurate local "today" calculations
const COUNTRY_TIMEZONES = {
  IN: "Asia/Kolkata",
  US: "America/New_York",
  GB: "Europe/London",
  CA: "America/Toronto",
  AU: "Australia/Sydney",
  NZ: "Pacific/Auckland",
  SG: "Asia/Singapore",
  AE: "Asia/Dubai",
  NP: "Asia/Kathmandu",
  LK: "Asia/Colombo",
  BD: "Asia/Dhaka",
  PK: "Asia/Karachi",
  DE: "Europe/Berlin",
  FR: "Europe/Paris",
  JP: "Asia/Tokyo",
  CN: "Asia/Shanghai",
  ZA: "Africa/Johannesburg",
  BR: "America/Sao_Paulo",
  MX: "America/Mexico_City",
  MY: "Asia/Kuala_Lumpur",
  ID: "Asia/Jakarta",
  PH: "Asia/Manila",
  TH: "Asia/Bangkok",
  NL: "Europe/Amsterdam",
  IT: "Europe/Rome",
  ES: "Europe/Madrid",
  IE: "Europe/Dublin",
  SE: "Europe/Stockholm",
  NO: "Europe/Oslo",
  CH: "Europe/Zurich",
  KR: "Asia/Seoul",
  SA: "Asia/Riyadh",
  QA: "Asia/Qatar",
  KW: "Asia/Kuwait",
  OM: "Asia/Muscat",
  BH: "Asia/Bahrain",
  MU: "Indian/Mauritius",
  FJ: "Pacific/Fiji",
};

// Popular countries pinned at the top of dropdowns
export const POPULAR_COUNTRIES = [
  { code: "IN", name: "India", nameHi: "भारत", flag: "🇮🇳", timezone: "Asia/Kolkata", popular: true },
  { code: "US", name: "United States", nameHi: "संयुक्त राज्य अमेरिका", flag: "🇺🇸", timezone: "America/New_York", popular: true },
  { code: "GB", name: "United Kingdom", nameHi: "यूनाइटेड किंगडम", flag: "🇬🇧", timezone: "Europe/London", popular: true },
  { code: "CA", name: "Canada", nameHi: "कनाडा", flag: "🇨🇦", timezone: "America/Toronto", popular: true },
  { code: "AU", name: "Australia", nameHi: "ऑस्ट्रेलिया", flag: "🇦🇺", timezone: "Australia/Sydney", popular: true },
];

// All other world countries (ISO 3166-1 alpha-2, sorted alphabetically by English name)
const OTHER_COUNTRY_ENTRIES = [
  ["AF", "Afghanistan"],
  ["AL", "Albania"],
  ["DZ", "Algeria"],
  ["AD", "Andorra"],
  ["AO", "Angola"],
  ["AG", "Antigua and Barbuda"],
  ["AR", "Argentina"],
  ["AM", "Armenia"],
  ["AT", "Austria"],
  ["AZ", "Azerbaijan"],
  ["BS", "Bahamas"],
  ["BH", "Bahrain"],
  ["BD", "Bangladesh"],
  ["BB", "Barbados"],
  ["BY", "Belarus"],
  ["BE", "Belgium"],
  ["BZ", "Belize"],
  ["BJ", "Benin"],
  ["BT", "Bhutan"],
  ["BO", "Bolivia"],
  ["BA", "Bosnia and Herzegovina"],
  ["BW", "Botswana"],
  ["BR", "Brazil"],
  ["BN", "Brunei"],
  ["BG", "Bulgaria"],
  ["BF", "Burkina Faso"],
  ["BI", "Burundi"],
  ["CV", "Cabo Verde"],
  ["KH", "Cambodia"],
  ["CM", "Cameroon"],
  ["CF", "Central African Republic"],
  ["TD", "Chad"],
  ["CL", "Chile"],
  ["CN", "China"],
  ["CO", "Colombia"],
  ["KM", "Comoros"],
  ["CG", "Congo"],
  ["CD", "Congo (Democratic Republic)"],
  ["CR", "Costa Rica"],
  ["CI", "Côte d'Ivoire"],
  ["HR", "Croatia"],
  ["CU", "Cuba"],
  ["CY", "Cyprus"],
  ["CZ", "Czechia"],
  ["DK", "Denmark"],
  ["DJ", "Djibouti"],
  ["DM", "Dominica"],
  ["DO", "Dominican Republic"],
  ["EC", "Ecuador"],
  ["EG", "Egypt"],
  ["SV", "El Salvador"],
  ["GQ", "Equatorial Guinea"],
  ["ER", "Eritrea"],
  ["EE", "Estonia"],
  ["SZ", "Eswatini"],
  ["ET", "Ethiopia"],
  ["FJ", "Fiji"],
  ["FI", "Finland"],
  ["FR", "France"],
  ["GA", "Gabon"],
  ["GM", "Gambia"],
  ["GE", "Georgia"],
  ["DE", "Germany"],
  ["GH", "Ghana"],
  ["GR", "Greece"],
  ["GD", "Grenada"],
  ["GT", "Guatemala"],
  ["GN", "Guinea"],
  ["GW", "Guinea-Bissau"],
  ["GY", "Guyana"],
  ["HT", "Haiti"],
  ["HN", "Honduras"],
  ["HK", "Hong Kong"],
  ["HU", "Hungary"],
  ["IS", "Iceland"],
  ["ID", "Indonesia"],
  ["IR", "Iran"],
  ["IQ", "Iraq"],
  ["IE", "Ireland"],
  ["IL", "Israel"],
  ["IT", "Italy"],
  ["JM", "Jamaica"],
  ["JP", "Japan"],
  ["JO", "Jordan"],
  ["KZ", "Kazakhstan"],
  ["KE", "Kenya"],
  ["KI", "Kiribati"],
  ["KW", "Kuwait"],
  ["KG", "Kyrgyzstan"],
  ["LA", "Laos"],
  ["LV", "Latvia"],
  ["LB", "Lebanon"],
  ["LS", "Lesotho"],
  ["LR", "Liberia"],
  ["LY", "Libya"],
  ["LI", "Liechtenstein"],
  ["LT", "Lithuania"],
  ["LU", "Luxembourg"],
  ["MO", "Macao"],
  ["MG", "Madagascar"],
  ["MW", "Malawi"],
  ["MY", "Malaysia"],
  ["MV", "Maldives"],
  ["ML", "Mali"],
  ["MT", "Malta"],
  ["MH", "Marshall Islands"],
  ["MR", "Mauritania"],
  ["MU", "Mauritius"],
  ["MX", "Mexico"],
  ["FM", "Micronesia"],
  ["MD", "Moldova"],
  ["MC", "Monaco"],
  ["MN", "Mongolia"],
  ["ME", "Montenegro"],
  ["MA", "Morocco"],
  ["MZ", "Mozambique"],
  ["MM", "Myanmar"],
  ["NA", "Namibia"],
  ["NR", "Nauru"],
  ["NP", "Nepal"],
  ["NL", "Netherlands"],
  ["NZ", "New Zealand"],
  ["NI", "Nicaragua"],
  ["NE", "Niger"],
  ["NG", "Nigeria"],
  ["KP", "North Korea"],
  ["MK", "North Macedonia"],
  ["NO", "Norway"],
  ["OM", "Oman"],
  ["PK", "Pakistan"],
  ["PW", "Palau"],
  ["PS", "Palestine"],
  ["PA", "Panama"],
  ["PG", "Papua New Guinea"],
  ["PY", "Paraguay"],
  ["PE", "Peru"],
  ["PH", "Philippines"],
  ["PL", "Poland"],
  ["PT", "Portugal"],
  ["PR", "Puerto Rico"],
  ["QA", "Qatar"],
  ["RO", "Romania"],
  ["RU", "Russia"],
  ["RW", "Rwanda"],
  ["KN", "Saint Kitts and Nevis"],
  ["LC", "Saint Lucia"],
  ["VC", "Saint Vincent and the Grenadines"],
  ["WS", "Samoa"],
  ["SM", "San Marino"],
  ["ST", "São Tomé and Príncipe"],
  ["SA", "Saudi Arabia"],
  ["SN", "Senegal"],
  ["RS", "Serbia"],
  ["SC", "Seychelles"],
  ["SL", "Sierra Leone"],
  ["SG", "Singapore"],
  ["SK", "Slovakia"],
  ["SI", "Slovenia"],
  ["SB", "Solomon Islands"],
  ["SO", "Somalia"],
  ["ZA", "South Africa"],
  ["KR", "South Korea"],
  ["SS", "South Sudan"],
  ["ES", "Spain"],
  ["LK", "Sri Lanka"],
  ["SD", "Sudan"],
  ["SR", "Suriname"],
  ["SE", "Sweden"],
  ["CH", "Switzerland"],
  ["SY", "Syria"],
  ["TW", "Taiwan"],
  ["TJ", "Tajikistan"],
  ["TZ", "Tanzania"],
  ["TH", "Thailand"],
  ["TL", "Timor-Leste"],
  ["TG", "Togo"],
  ["TO", "Tonga"],
  ["TT", "Trinidad and Tobago"],
  ["TN", "Tunisia"],
  ["TR", "Turkey"],
  ["TM", "Turkmenistan"],
  ["TV", "Tuvalu"],
  ["UG", "Uganda"],
  ["UA", "Ukraine"],
  ["AE", "United Arab Emirates"],
  ["UY", "Uruguay"],
  ["UZ", "Uzbekistan"],
  ["VU", "Vanuatu"],
  ["VA", "Vatican City"],
  ["VE", "Venezuela"],
  ["VN", "Vietnam"],
  ["YE", "Yemen"],
  ["ZM", "Zambia"],
  ["ZW", "Zimbabwe"],
];

export const OTHER_COUNTRIES = OTHER_COUNTRY_ENTRIES.map(([code, name]) => ({
  code,
  name,
  flag: codeToFlag(code),
  timezone: COUNTRY_TIMEZONES[code] || "UTC",
  popular: false,
}));

export const COUNTRIES = [...POPULAR_COUNTRIES, ...OTHER_COUNTRIES];

const VALID_LANGUAGES = new Set(LANGUAGES.map((l) => l.code));
const VALID_COUNTRIES = new Set(COUNTRIES.map((c) => c.code));

export function normalizeLanguage(code) {
  const raw = String(code || "").trim().toLowerCase();
  if (!raw) return "en";
  if (raw === "hindi" || raw === "hi" || raw.startsWith("hi-") || raw.startsWith("hi_")) return "hi";
  if (raw === "gujarati" || raw === "gu" || raw.startsWith("gu-") || raw.startsWith("gu_")) return "gu";
  if (raw === "punjabi" || raw === "pa" || raw.startsWith("pa-") || raw.startsWith("pa_")) return "pa";
  if (raw === "marathi" || raw === "mr" || raw.startsWith("mr-") || raw.startsWith("mr_")) return "mr";
  if (raw === "bengali" || raw === "bn" || raw.startsWith("bn-") || raw.startsWith("bn_")) return "bn";
  if (raw === "tamil" || raw === "ta" || raw.startsWith("ta-") || raw.startsWith("ta_")) return "ta";
  if (raw === "telugu" || raw === "te" || raw.startsWith("te-") || raw.startsWith("te_")) return "te";
  if (raw === "kannada" || raw === "kn" || raw.startsWith("kn-") || raw.startsWith("kn_")) return "kn";
  if (raw === "malayalam" || raw === "ml" || raw.startsWith("ml-") || raw.startsWith("ml_")) return "ml";
  if (raw === "english" || raw === "en" || raw.startsWith("en-") || raw.startsWith("en_")) return "en";
  return VALID_LANGUAGES.has(raw) ? raw : "en";
}

export function normalizeCountry(code) {
  const raw = String(code || "").trim().toUpperCase();
  return VALID_COUNTRIES.has(raw) ? raw : "IN";
}

export function isValidLanguageCode(code) {
  return VALID_LANGUAGES.has(String(code || "").trim().toLowerCase());
}

export function isValidCountryCode(code) {
  return VALID_COUNTRIES.has(String(code || "").trim().toUpperCase());
}

export function getLanguageMeta(code) {
  const normalized = normalizeLanguage(code);
  return LANGUAGES.find((l) => l.code === normalized) || LANGUAGES[0];
}

export function getLanguageDisplayLabel(code) {
  const meta = getLanguageMeta(code);
  if (meta.code === "en") return meta.name;
  return `${meta.nativeName} (${meta.name})`;
}

export function getCountryMeta(code) {
  const normalized = normalizeCountry(code);
  return COUNTRIES.find((c) => c.code === normalized) || COUNTRIES[0];
}

export function getCountryTimezone(code) {
  const meta = getCountryMeta(code);
  return meta?.timezone || "Asia/Kolkata";
}

// Timezone -> ISO country code hints for non-invasive country suggestion
const TIMEZONE_TO_COUNTRY = [
  { match: (tz) => tz === "Asia/Kolkata" || tz === "Asia/Calcutta", code: "IN" },
  { match: (tz) => tz === "Europe/London" || tz === "Europe/Belfast", code: "GB" },
  { match: (tz) => tz.startsWith("Australia/"), code: "AU" },
  {
    match: (tz) =>
      tz === "America/Toronto" ||
      tz === "America/Vancouver" ||
      tz === "America/Edmonton" ||
      tz === "America/Winnipeg" ||
      tz === "America/Halifax" ||
      tz === "America/St_Johns" ||
      tz === "America/Regina",
    code: "CA",
  },
  {
    match: (tz) =>
      tz === "America/New_York" ||
      tz === "America/Chicago" ||
      tz === "America/Denver" ||
      tz === "America/Los_Angeles" ||
      tz === "America/Phoenix" ||
      tz === "America/Anchorage" ||
      tz === "Pacific/Honolulu",
    code: "US",
  },
  { match: (tz) => tz === "Pacific/Auckland", code: "NZ" },
  { match: (tz) => tz === "Asia/Singapore", code: "SG" },
  { match: (tz) => tz === "Asia/Dubai", code: "AE" },
  { match: (tz) => tz === "Asia/Kathmandu", code: "NP" },
  { match: (tz) => tz === "Asia/Colombo", code: "LK" },
  { match: (tz) => tz === "Asia/Dhaka", code: "BD" },
  { match: (tz) => tz === "Asia/Karachi", code: "PK" },
  { match: (tz) => tz === "Europe/Berlin", code: "DE" },
  { match: (tz) => tz === "Europe/Paris", code: "FR" },
  { match: (tz) => tz === "Asia/Tokyo", code: "JP" },
  { match: (tz) => tz === "Europe/Dublin", code: "IE" },
  { match: (tz) => tz === "Asia/Kuala_Lumpur", code: "MY" },
  { match: (tz) => tz === "Africa/Johannesburg", code: "ZA" },
];

// Non-invasive suggestion using browser language settings & timezone only.
// Never requests GPS permission or precise location.
export function detectBrowserSuggestions() {
  let suggestedLanguage = "en";
  let languageWasSuggested = false;
  let suggestedCountry = "IN";
  let countryWasSuggested = false;

  if (typeof navigator !== "undefined") {
    const candidates =
      Array.isArray(navigator.languages) && navigator.languages.length
        ? navigator.languages
        : [navigator.language || ""];

    // Suggest language if the primary browser language matches one of our 10 languages
    const primary = String(candidates[0] || "").trim().toLowerCase();
    const primaryBase = primary.split(/[-_]/)[0];
    if (primaryBase && VALID_LANGUAGES.has(primaryBase)) {
      suggestedLanguage = primaryBase;
      languageWasSuggested = true;
    }

    // Extract region code from browser locales (e.g., en-IN -> IN, en-US -> US)
    for (const locale of candidates) {
      const match = String(locale || "").match(/[-_]([A-Za-z]{2})(?:$|[-_])/);
      if (match) {
        const region = match[1].toUpperCase();
        if (VALID_COUNTRIES.has(region)) {
          suggestedCountry = region;
          countryWasSuggested = true;
          break;
        }
      }
    }
  }

  // Refine country suggestion using browser timezone (still strictly non-invasive)
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
    const found = TIMEZONE_TO_COUNTRY.find((entry) => entry.match(tz));
    if (found && VALID_COUNTRIES.has(found.code)) {
      suggestedCountry = found.code;
      countryWasSuggested = true;
    }
  } catch {
    // Ignore Intl errors
  }

  return {
    language: suggestedLanguage,
    languageWasSuggested,
    country: suggestedCountry,
    countryWasSuggested,
  };
}
