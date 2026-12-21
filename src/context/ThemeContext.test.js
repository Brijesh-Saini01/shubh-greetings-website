import { THEMES, getThemeMeta } from "./ThemeContext";

test("defines all 8 required premium themes", () => {
  const ids = THEMES.map((t) => t.id);
  expect(ids).toEqual([
    "pure-light",
    "midnight-dark",
    "ocean-blue",
    "royal-purple",
    "sunset-orange",
    "rose-pink",
    "nature-green",
    "golden-luxury",
  ]);
});

test("every theme has 3 color preview swatches and metadata", () => {
  THEMES.forEach((theme) => {
    expect(theme.name).toBeTruthy();
    expect(theme.description).toBeTruthy();
    expect(theme.swatches).toHaveLength(3);
    expect(theme.metaColor).toMatch(/^#[0-9a-f]{6}$/i);
  });
});

test("getThemeMeta falls back gracefully to Pure Light", () => {
  expect(getThemeMeta("unknown-theme").id).toBe("pure-light");
  expect(getThemeMeta("midnight-dark").isDark).toBe(true);
});
