import { rgbToHsl } from "./mood.js";

// Converts h (degrees), s (0-1), l (0-1) back to [r, g, b] (0-255).
export function hslToRgb(h, s, l) {
  h = ((h % 360) + 360) % 360;
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = l - c / 2;

  let r = 0;
  let g = 0;
  let b = 0;
  if (h < 60) [r, g, b] = [c, x, 0];
  else if (h < 120) [r, g, b] = [x, c, 0];
  else if (h < 180) [r, g, b] = [0, c, x];
  else if (h < 240) [r, g, b] = [0, x, c];
  else if (h < 300) [r, g, b] = [x, 0, c];
  else [r, g, b] = [c, 0, x];

  return [
    Math.round((r + m) * 255),
    Math.round((g + m) * 255),
    Math.round((b + m) * 255),
  ];
}

// Each rule lists the hue offsets (in degrees) from the base color.
const RULES = {
  complementary: [0, 180],
  analogous: [-30, 0, 30],
  triadic: [0, 120, 240],
  split: [0, 150, 210],
};

// Returns an array of rgb colors that follow the chosen rule.
export function generateHarmony(baseRgb, rule) {
  const { h, s, l } = rgbToHsl(baseRgb);

  if (rule === "monochrome") {
    // Same hue, with lightness spread from dark to light.
    return [0.25, 0.4, 0.55, 0.7, 0.85].map((lightness) =>
      hslToRgb(h, s, lightness)
    );
  }

  const offsets = RULES[rule] || RULES.complementary;
  return offsets.map((offset) => hslToRgb(h + offset, s, l));
}