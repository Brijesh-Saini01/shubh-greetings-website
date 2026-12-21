// Compatibility layer powered strictly by the centralized festivalCalendar.js source of truth.
import {
  FESTIVAL_CALENDAR,
  findFestival,
  getAllEventsSorted,
} from "./festivalCalendar";

export const FESTIVAL_CARDS = FESTIVAL_CALENDAR.map((f) => ({
  id: f.id,
  festivalKey: f.name,
  slug: f.id,
  group: f.category,
  category: f.category,
  region: f.region,
  title: f.name,
  titleHi: f.nameHi,
  description: f.description,
  image: f.image,
  effect: f.effect,
  colors: f.colors,
  curtain: f.curtain,
  banner: f.banner,
  tieColor: f.tieColor,
  accent: f.accent,
}));

export const FESTIVAL_OPTIONS = FESTIVAL_CALENDAR.map((f) => f.name);

export function normalizeFestivalKey(key) {
  if (!key) return "";
  return findFestival(key).name;
}

export function getFestivalByKey(key) {
  const f = findFestival(key);
  return {
    id: f.id,
    festivalKey: f.name,
    slug: f.id,
    group: f.category,
    category: f.category,
    region: f.region,
    title: f.name,
    titleHi: f.nameHi,
    description: f.description,
    image: f.image,
    effect: f.effect,
    colors: f.colors,
    curtain: f.curtain,
    banner: f.banner,
    tieColor: f.tieColor,
    accent: f.accent,
    defaultMessageEn: f.defaultMessageEn,
    defaultMessageHi: f.defaultMessageHi,
  };
}

export function getFestivalLabel(key, lang) {
  const f = findFestival(key);
  return lang === "Hindi" ? f.nameHi : f.name;
}

export function getFestivalStyle(key) {
  const f = findFestival(key);
  return {
    curtain: f.curtain,
    banner: f.banner,
    tieColor: f.tieColor,
    accent: f.accent,
    colors: f.colors,
    effect: f.effect,
    image: f.image,
  };
}

export const UPCOMING_EVENTS = getAllEventsSorted();
