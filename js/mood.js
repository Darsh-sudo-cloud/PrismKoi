// Converts [r, g, b] (0-255) to { h, s, l }:
// h = hue in degrees (0-360), s = saturation (0-1), l = lightness (0-1).
export function rgbToHsl([r, g, b]) {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;

  let h = 0;
  let s = 0;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    if (max === rn) h = (gn - bn) / d + (gn < bn ? 6 : 0);
    else if (max === gn) h = (bn - rn) / d + 2;
    else h = (rn - gn) / d + 4;
    h *= 60;
  }

  return { h, s, l };
}

// Takes a palette and returns a short mood name and a description.
export function describeMood(palette) {
  let sumX = 0;
  let sumY = 0;
  let totalS = 0;
  let totalL = 0;

  for (const color of palette) {
    const { h, s, l } = rgbToHsl(color.rgb);
    const radians = (h * Math.PI) / 180;

    // Average hues on a circle, weighted by saturation.
    // A plain average would treat 350 degrees (red) and 10 degrees (red) as far apart.
    sumX += Math.cos(radians) * s;
    sumY += Math.sin(radians) * s;
    totalS += s;
    totalL += l;
  }

  const n = palette.length || 1;
  const avgS = totalS / n;
  const avgL = totalL / n;

  // Nearly gray palettes have no meaningful hue.
  if (avgS < 0.12) {
    return {
      name: "Neutral",
      description: "This palette is mostly neutral, with little color.",
    };
  }

  let hue = (Math.atan2(sumY, sumX) * 180) / Math.PI;
  if (hue < 0) hue += 360;

  const family = hueFamily(hue);
  const energy = avgS > 0.6 ? "Bold" : avgS > 0.3 ? "Balanced" : "Gentle";
  const light = avgL > 0.7 ? "light" : avgL < 0.3 ? "deep" : "";

  const name = `${energy} ${family}`;
  const description =
    `This palette feels ${energy.toLowerCase()} and ${family.toLowerCase()}` +
    (light ? `, with ${light} tones.` : ".");

  return { name, description };
}

// Groups hues into color families.
function hueFamily(hue) {
  if (hue < 40 || hue >= 330) return "Warm";
  if (hue < 70) return "Golden";
  if (hue < 170) return "Fresh";
  if (hue < 250) return "Cool";
  return "Dreamy";
}