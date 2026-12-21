import fs from "fs";
import path from "path";
import {
  EVENT_CATEGORIES,
  FESTIVAL_CALENDAR,
  findFestival,
  getAllEventsSorted,
  getNextUpcomingFestival,
  searchAndFilterEvents,
} from "./festivalCalendar";

test("has unique festival IDs and every festival image exists in public/", () => {
  const ids = FESTIVAL_CALENDAR.map((f) => f.id);
  expect(new Set(ids).size).toBe(ids.length);

  FESTIVAL_CALENDAR.forEach((f) => {
    const absPath = path.join(process.cwd(), "public", f.image);
    expect(fs.existsSync(absPath)).toBe(true);
    expect(f.defaultMessageEn.length).toBeGreaterThan(30);
    expect(f.defaultMessageHi.length).toBeGreaterThan(20);
  });
});

test("covers all required categories with non-empty entries", () => {
  EVENT_CATEGORIES.filter((c) => c !== "All Events").forEach((cat) => {
    const matches = FESTIVAL_CALENDAR.filter((f) => f.category === cat);
    expect(matches.length).toBeGreaterThan(0);
  });
});

test("dynamically selects Today, Future, and Next Festival after expiry (Asia/Kolkata)", () => {
  // Future scenario: 2026-12-19 -> Christmas 2026-12-25 is In 6 days
  const dec19 = new Date("2026-12-19T10:00:00Z");
  const nextFromDec19 = getNextUpcomingFestival(dec19);
  expect(nextFromDec19.id).toBe("christmas");
  expect(nextFromDec19.occurrence.isToday).toBe(false);
  expect(nextFromDec19.occurrence.countdown).toBe("In 6 days");

  // Today scenario: 2026-12-25 -> Christmas shows Today
  const dec25 = new Date("2026-12-25T06:00:00Z");
  const nextFromDec25 = getNextUpcomingFestival(dec25);
  expect(nextFromDec25.id).toBe("christmas");
  expect(nextFromDec25.occurrence.isToday).toBe(true);
  expect(nextFromDec25.occurrence.countdown).toBe("Today");

  // Passed scenario: 2026-12-26 -> rolls past Christmas to New Year's Day 2027-01-01
  const dec26 = new Date("2026-12-26T06:00:00Z");
  const nextFromDec26 = getNextUpcomingFestival(dec26);
  expect(nextFromDec26.id).toBe("new-year");
  expect(nextFromDec26.occurrence.date).toBe("2027-01-01");
  expect(nextFromDec26.occurrence.countdown).toBe("In 6 days");
});

test("search supports name, regional aliases, religion/category, and no-results", () => {
  const all = getAllEventsSorted(new Date("2026-12-19T10:00:00Z"));

  expect(searchAndFilterEvents(all, "Deepavali", "All Events").some((e) => e.id === "diwali")).toBe(true);
  expect(searchAndFilterEvents(all, "Rakhi", "All Events").some((e) => e.id === "raksha-bandhan")).toBe(true);
  expect(searchAndFilterEvents(all, "Bakrid", "Muslim").some((e) => e.id === "eid-al-adha")).toBe(true);
  expect(searchAndFilterEvents(all, "Gurpurab", "Sikh").some((e) => e.id === "guru-nanak-jayanti")).toBe(true);
  expect(searchAndFilterEvents(all, "Vesak", "Buddhist").some((e) => e.id === "buddha-purnima")).toBe(true);
  expect(searchAndFilterEvents(all, "xyznonexistent123", "All Events")).toHaveLength(0);
});

test("resolves alternate spelling aliases without duplicate entries", () => {
  expect(findFestival("Gowardhan Puja").id).toBe("govardhan-puja");
  expect(findFestival("Karwa Chauth").id).toBe("karwa-chauth");
  expect(findFestival("Maha Shivratri").id).toBe("maha-shivaratri");
  expect(findFestival("BhaiDooj").id).toBe("bhai-dooj");
});

test("Create Event URL format encodes festivals and resolves back cleanly", () => {
  const sampleFestivals = [
    "Makar Sankranti",
    "Diwali",
    "Holi",
    "Raksha Bandhan",
    "Eid al-Fitr",
    "Christmas",
  ];

  sampleFestivals.forEach((name) => {
    const params = new URLSearchParams();
    params.set("festival", name);
    params.set("lang", "en");
    const url = `/wishing?${params.toString()}`;
    if (name === "Makar Sankranti") {
      expect(url).toBe("/wishing?festival=Makar+Sankranti&lang=en");
    }
    const parsed = new URLSearchParams(url.split("?")[1]);
    expect(findFestival(parsed.get("festival")).name).toBe(name);
    expect(parsed.get("lang")).toBe("en");
  });
});
