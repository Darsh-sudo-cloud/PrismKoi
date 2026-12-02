// A small list of named colors. Contributors can add more entries here.
const NAMED_COLORS = [
  { name: "Black", hex: "#000000" },
  { name: "White", hex: "#ffffff" },
  { name: "Charcoal", hex: "#36454f" },
  { name: "Slate gray", hex: "#708090" },
  { name: "Silver", hex: "#c0c0c0" },
  { name: "Ivory", hex: "#fffff0" },
  { name: "Cream", hex: "#fffdd0" },
  { name: "Beige", hex: "#f5f5dc" },
  { name: "Sand", hex: "#c2b280" },
  { name: "Tan", hex: "#d2b48c" },
  { name: "Brown", hex: "#8b4513" },
  { name: "Chocolate", hex: "#7b3f00" },
  { name: "Maroon", hex: "#800000" },
  { name: "Burgundy", hex: "#800020" },
  { name: "Dusty rose", hex: "#dcae96" },
  { name: "Rose", hex: "#ff007f" },
  { name: "Coral", hex: "#ff7f50" },
  { name: "Salmon", hex: "#fa8072" },
  { name: "Red", hex: "#ff0000" },
  { name: "Crimson", hex: "#dc143c" },
  { name: "Scarlet", hex: "#ff2400" },
  { name: "Orange", hex: "#ffa500" },
  { name: "Tangerine", hex: "#f28500" },
  { name: "Amber", hex: "#ffbf00" },
  { name: "Gold", hex: "#ffd700" },
  { name: "Mustard", hex: "#ffdb58" },
  { name: "Lemon", hex: "#fff44f" },
  { name: "Olive", hex: "#808000" },
  { name: "Lime", hex: "#bfff00" },
  { name: "Forest green", hex: "#228b22" },
  { name: "Emerald", hex: "#50c878" },
  { name: "Mint", hex: "#98ff98" },
  { name: "Sage", hex: "#9caf88" },
  { name: "Teal", hex: "#008080" },
  { name: "Turquoise", hex: "#40e0d0" },
  { name: "Aqua", hex: "#00ffff" },
  { name: "Sky blue", hex: "#87ceeb" },
  { name: "Cobalt", hex: "#0047ab" },
  { name: "Navy", hex: "#000080" },
  { name: "Royal blue", hex: "#4169e1" },
  { name: "Periwinkle", hex: "#ccccff" },
  { name: "Lavender", hex: "#e6e6fa" },
  { name: "Lilac", hex: "#c8a2c8" },
  { name: "Purple", hex: "#800080" },
  { name: "Plum", hex: "#8e4585" },
  { name: "Magenta", hex: "#ff00ff" },
  { name: "Pink", hex: "#ffc0cb" },
  { name: "Hot pink", hex: "#ff69b4" },
];

// Converts "#rrggbb" to [r, g, b].
function hexToRgb(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

// Precompute the RGB values once, so lookups are fast.
const NAMED_RGB = NAMED_COLORS.map((c) => ({ name: c.name, rgb: hexToRgb(c.hex) }));

// Returns the name of the closest named color to the given [r, g, b].
export function nearestColorName(rgb) {
  let best = NAMED_RGB[0];
  let bestDist = Infinity;

  for (const entry of NAMED_RGB) {
    const dr = rgb[0] - entry.rgb[0];
    const dg = rgb[1] - entry.rgb[1];
    const db = rgb[2] - entry.rgb[2];
    const dist = dr * dr + dg * dg + db * db;
    if (dist < bestDist) {
      bestDist = dist;
      best = entry;
    }
  }
  return best.name;
}