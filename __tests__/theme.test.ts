import palette from "@/constants/palette.json";
import reducer, { setTheme } from "@/store/settings/settingsSlice";

// WCAG contrast ratio between two #rrggbb colours.
const luminance = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const value = parseInt(hex.slice(i, i + 2), 16) / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a: string, b: string) => {
  const [low, high] = [luminance(a), luminance(b)].sort((x, y) => x - y);
  return (high + 0.05) / (low + 0.05);
};

test("dark is the default and the choice can be changed", () => {
  const initial = reducer(undefined, { type: "" });
  expect(initial.theme).toBe("dark");
  expect(reducer(initial, setTheme("light")).theme).toBe("light");
});

test.each(["dark", "light"] as const)("%s text is easy to read", (theme) => {
  const c = palette[theme];
  expect(Object.keys(c)).toEqual(Object.keys(palette.dark));

  const pairs: [string, string][] = [
    [c.onAccent, c.accent],
    [c.onDanger, c.danger],
    ...[c.canvas, c.card, c.raised, c.accentSoft].flatMap(
      (background): [string, string][] => [
        [c.ink, background],
        [c.muted, background],
        [c.accentInk, background],
      ],
    ),
    [c.danger, c.card],
    [c.onBar, c.bar],
    [c.accent, c.bar],
  ];
  const tooFaint = pairs.filter(([text, bg]) => contrast(text, bg) < 4.5);
  expect(tooFaint).toEqual([]);
});
