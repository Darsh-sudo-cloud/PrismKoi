// Relative brightness of a color, from 0 (black) to 1 (white).
// The formula follows the WCAG accessibility standard, which adjusts for how
// human eyes perceive red, green, and blue differently.
export function relativeLuminance([r, g, b]) {
  const [R, G, B] = [r, g, b].map((value) => {
    const c = value / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * R + 0.7152 * G + 0.0722 * B;
}

// Contrast ratio between two colors, from 1 to 21.
export function contrastRatio(colorA, colorB) {
  const la = relativeLuminance(colorA);
  const lb = relativeLuminance(colorB);
  const lighter = Math.max(la, lb);
  const darker = Math.min(la, lb);
  return (lighter + 0.05) / (darker + 0.05);
}

// Compares every pair of palette colors.
// Returns one entry per pair, sorted from highest to lowest contrast.
export function checkAllPairs(palette) {
  const results = [];
  for (let i = 0; i < palette.length; i++) {
    for (let j = i + 1; j < palette.length; j++) {
      const ratio = contrastRatio(palette[i].rgb, palette[j].rgb);
      results.push({
        a: palette[i],
        b: palette[j],
        ratio,
        passes: ratio >= 4.5,
      });
    }
  }
  return results.sort((x, y) => y.ratio - x.ratio);
}