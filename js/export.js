// Each function takes a palette: an array of { hex, rgb } objects.
// Each returns a string of code.

export function toCssVariables(palette) {
  const lines = palette.map((c, i) => `  --prism-${i + 1}: ${c.hex};`);
  return `:root {\n${lines.join("\n")}\n}`;
}

export function toTailwind(palette) {
  const lines = palette.map((c, i) => `      ${i + 1}: "${c.hex}",`);
  return `// tailwind.config.js
module.exports = {
  theme: {
    extend: {
      colors: {
        prism: {
${lines.join("\n")}
        },
      },
    },
  },
};`;
}

export function toJson(palette) {
  const tokens = palette.map((c, i) => ({
    name: `prism-${i + 1}`,
    hex: c.hex,
    rgb: c.rgb,
  }));
  return JSON.stringify({ palette: tokens }, null, 2);
}