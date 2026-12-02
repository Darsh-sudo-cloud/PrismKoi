import { rgbToHsl } from "./mood.js";
import { assignRoles } from "./preview.js";
import { relativeLuminance } from "./contrast.js";

/* ---------- Helpers ---------- */

// Returns the color value in the chosen format: hex, rgb, or hsl.
function colorValue(c, format) {
  if (format === "rgb") return `rgb(${c.rgb.join(", ")})`;
  if (format === "hsl") {
    const { h, s, l } = rgbToHsl(c.rgb);
    return `hsl(${Math.round(h)}, ${Math.round(s * 100)}%, ${Math.round(l * 100)}%)`;
  }
  return c.hex;
}

// Maps each palette color to its role (background, text, primary, accent).
function roleMap(palette) {
  const roles = assignRoles(palette);
  const map = new Map();
  for (const role of ["background", "text", "primary", "accent"]) {
    if (!map.has(roles[role])) map.set(roles[role], role);
  }
  return map;
}

// Gives each color a token name: prism-1, prism1, or a role such as primary.
function tokenNames(palette, style) {
  if (style === "camel") return palette.map((_, i) => `prism${i + 1}`);
  if (style === "semantic") {
    const roles = roleMap(palette);
    return palette.map((c, i) => roles.get(c) || `color-${i + 1}`);
  }
  return palette.map((_, i) => `prism-${i + 1}`);
}

// One object per color, ready for any builder.
function entries(palette, opts) {
  const names = tokenNames(palette, opts.naming);
  return palette.map((color, i) => ({
    name: names[i],
    color,
    value: colorValue(color, opts.colorFormat),
    note: opts.comments ? color.name || "" : "",
  }));
}

// Darkest and lightest colors, used for dark themes.
function extremes(palette) {
  const sorted = [...palette].sort(
    (a, b) => relativeLuminance(a.rgb) - relativeLuminance(b.rgb)
  );
  return { dark: sorted[0], light: sorted[sorted.length - 1] };
}

// Returns palette[i], wrapping around so short palettes still fill every slot.
const at = (palette, i) => palette[i % palette.length];

const cssNote = (e) => (e.note ? ` /* ${e.note} */` : "");
const slashNote = (e) => (e.note ? ` // ${e.note}` : "");
const hashNote = (e) => (e.note ? ` # ${e.note}` : "");
const camel = (s) => s.replace(/-([a-z0-9])/g, (_, ch) => ch.toUpperCase());
const snake = (s) => s.replace(/-/g, "_");
const argb = (c) => "FF" + c.hex.slice(1).toUpperCase();
const unit = (v) => (v / 255).toFixed(3);

/* ---------- Existing builders ---------- */

function buildCss(p, o) {
  const body = entries(p, o)
    .map((e) => `  --${e.name}: ${e.value};${cssNote(e)}`)
    .join("\n");
  return `:root {\n${body}\n}`;
}

function buildScss(p, o) {
  return entries(p, o)
    .map((e) => `$${e.name}: ${e.value};${cssNote(e)}`)
    .join("\n");
}

function buildTailwind3(p, o) {
  const body = entries(p, o)
    .map((e) => `        "${e.name}": "${e.value}",${slashNote(e)}`)
    .join("\n");
  return `/** @type {import('tailwindcss').Config} */
module.exports = {
  theme: {
    extend: {
      colors: {
${body}
      },
    },
  },
};`;
}

function buildTailwind4(p, o) {
  const body = entries(p, o)
    .map((e) => `  --color-${e.name}: ${e.value};${cssNote(e)}`)
    .join("\n");
  return `@theme {\n${body}\n}`;
}

function buildReact(p, o) {
  const body = entries(p, o)
    .map((e) => `    "${e.name}": "${e.value}",${slashNote(e)}`)
    .join("\n");
  return `export const theme = {\n  colors: {\n${body}\n  },\n};`;
}

function buildJson(p, o) {
  const tokens = entries(p, o).map((e) => ({
    name: e.name,
    hex: e.color.hex,
    rgb: e.color.rgb,
    colorName: e.color.name || null,
  }));
  return JSON.stringify({ palette: tokens }, null, 2);
}

function buildAndroid(p, o) {
  const body = entries(p, o)
    .map((e) => {
      const note = e.note ? `  <!-- ${e.note} -->\n` : "";
      return `${note}  <color name="${snake(e.name)}">#${argb(e.color)}</color>`;
    })
    .join("\n");
  return `<?xml version="1.0" encoding="utf-8"?>\n<resources>\n${body}\n</resources>`;
}

function buildSwift(p, o) {
  const body = entries(p, o)
    .map((e) => {
      const [r, g, b] = e.color.rgb.map((v) => (v / 255).toFixed(3));
      return `  static let ${camel(e.name)} = UIColor(red: ${r}, green: ${g}, blue: ${b}, alpha: 1.0)${slashNote(e)}`;
    })
    .join("\n");
  return `import UIKit\n\nextension UIColor {\n${body}\n}`;
}

function buildFlutter(p, o) {
  const body = entries(p, o)
    .map((e) => `  static const ${camel(e.name)} = Color(0x${argb(e.color)});${slashNote(e)}`)
    .join("\n");
  return `import 'package:flutter/material.dart';\n\nclass PrismColors {\n${body}\n}`;
}

function buildGpl(p, o) {
  const rows = entries(p, o)
    .map((e) => {
      const [r, g, b] = e.color.rgb.map((v) => String(v).padStart(3));
      return `${r} ${g} ${b}\t${e.name}`;
    })
    .join("\n");
  return `GIMP Palette\nName: PrismKoi\nColumns: 0\n#\n${rows}`;
}

function buildSvg(p, o) {
  const list = entries(p, o);
  const width = list.length * 120;
  const rects = list
    .map(
      (e, i) =>
        `  <rect x="${i * 120}" y="0" width="120" height="120" fill="${e.color.hex}"><title>${e.name}</title></rect>`
    )
    .join("\n");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="120" viewBox="0 0 ${width} 120">\n${rects}\n</svg>`;
}

function buildPython(p, o) {
  const body = entries(p, o)
    .map((e) => `    "${e.name}": "${e.value}",${hashNote(e)}`)
    .join("\n");
  return `PALETTE = {\n${body}\n}`;
}

/* ---------- New builders ---------- */

function buildGradient(p) {
  const stops = p.map((c) => c.hex).join(", ");
  return `/* Paste into a CSS rule, for example a hero background */\nbackground: linear-gradient(135deg, ${stops});`;
}

function buildVsCode(p) {
  const { dark, light } = extremes(p);
  const roles = assignRoles(p);
  const theme = {
    "workbench.colorCustomizations": {
      "editor.background": dark.hex,
      "editor.foreground": light.hex,
      "editorCursor.foreground": roles.accent.hex,
      "editor.selectionBackground": at(p, 2).hex + "66",
      "activityBar.background": dark.hex,
      "sideBar.background": dark.hex,
      "statusBar.background": roles.primary.hex,
      "button.background": roles.primary.hex,
      "focusBorder": roles.accent.hex,
      "terminal.background": dark.hex,
      "terminal.foreground": light.hex,
    },
  };
  return JSON.stringify(theme, null, 2);
}

function buildTerminal(p) {
  const { dark, light } = extremes(p);
  const c = (i) => at(p, i).hex;
  const scheme = {
    name: "PrismKoi",
    background: dark.hex,
    foreground: light.hex,
    cursorColor: c(0),
    selectionBackground: c(1),
    black: dark.hex,
    red: c(0),
    green: c(1),
    yellow: c(2),
    blue: c(3),
    purple: c(4),
    cyan: c(5),
    white: light.hex,
    brightBlack: c(6),
    brightRed: c(0),
    brightGreen: c(1),
    brightYellow: c(2),
    brightBlue: c(3),
    brightPurple: c(4),
    brightCyan: c(5),
    brightWhite: light.hex,
  };
  return JSON.stringify(scheme, null, 2);
}

function buildThree(p, o) {
  const rows = entries(p, o)
    .map((e) => `  new THREE.Color("${e.color.hex}"),${slashNote(e)}`)
    .join("\n");
  return `import * as THREE from "three";\n\nexport const prismPalette = [\n${rows}\n];`;
}

function buildGlsl(p, o) {
  const list = entries(p, o);
  const n = list.length;
  const rows = list
    .map((e, i) => {
      const comma = i < n - 1 ? "," : "";
      return `  vec3(${e.color.rgb.map(unit).join(", ")})${comma}${slashNote(e)}`;
    })
    .join("\n");
  return `// Paste above main() in a WebGL 2 (GLSL ES 3.00) fragment shader.\nconst vec3 PRISM[${n}] = vec3[${n}](\n${rows}\n);`;
}

function buildP5(p, o) {
  const rows = entries(p, o)
    .map((e) => `  "${e.color.hex}",${slashNote(e)}`)
    .join("\n");
  return `// Use in p5.js sketches. p5 accepts hex strings directly.\nconst PRISM = [\n${rows}\n];\n\n// Example: fill(PRISM[0]);`;
}

function buildJasc(p) {
  const rows = p.map((c) => c.rgb.join(" ")).join("\n");
  return `JASC-PAL\n0100\n${p.length}\n${rows}`;
}

function buildCsv(p, o) {
  const roles = roleMap(p);
  const rows = entries(p, o).map((e) =>
    [e.name, e.color.hex, e.color.rgb.join(" "), roles.get(e.color) || "", e.color.name || ""].join(",")
  );
  return ["name,hex,rgb,role,color_name", ...rows].join("\n");
}

function buildCoolors(p) {
  return `https://coolors.co/${p.map((c) => c.hex.slice(1)).join("-")}`;
}

/* ---------- Format list ---------- */

// Add a new format by adding one entry here. The app builds its dropdown from this list.
export const FORMATS = [
  { id: "css", label: "CSS variables", group: "Web", ext: "css", build: buildCss,
    note: "Paste into a stylesheet and use var(--name) in your CSS." },
  { id: "scss", label: "SCSS variables", group: "Web", ext: "scss", build: buildScss,
    note: "Variables for Sass projects, used as $name." },
  { id: "tailwind3", label: "Tailwind v3 config", group: "Web", ext: "js", build: buildTailwind3,
    note: "Merge the colors into theme.extend in tailwind.config.js." },
  { id: "tailwind4", label: "Tailwind v4 @theme", group: "Web", ext: "css", build: buildTailwind4,
    note: "Paste into your main CSS file. Use classes like bg-prism-1." },
  { id: "react", label: "React theme object", group: "Web", ext: "js", build: buildReact,
    note: "Import into a component or a theme provider." },
  { id: "json", label: "JSON tokens", group: "Web", ext: "json", build: buildJson,
    note: "A design token file for tools and build pipelines." },
  { id: "android", label: "Android colors.xml", group: "Mobile", ext: "xml", build: buildAndroid,
    note: "Save as res/values/colors.xml. Uses Android's own ARGB format." },
  { id: "swift", label: "iOS Swift extension", group: "Mobile", ext: "swift", build: buildSwift,
    note: "Adds static colors to UIColor. Uses its own RGB format." },
  { id: "flutter", label: "Flutter Dart class", group: "Mobile", ext: "dart", build: buildFlutter,
    note: "Save as a Dart file and import it. Uses Flutter's ARGB format." },
  { id: "gpl", label: "GIMP palette", group: "Design & data", ext: "gpl", build: buildGpl,
    note: "Import into GIMP, Krita, or Inkscape as a palette." },
  { id: "svg", label: "SVG swatch strip", group: "Design & data", ext: "svg", build: buildSvg,
    note: "An image of the palette you can open in a browser or design tool." },
  { id: "python", label: "Python dictionary", group: "Design & data", ext: "py", build: buildPython,
    note: "Use in scripts or data tools." },

  { id: "gradient", label: "CSS gradient", group: "Web", ext: "css", build: buildGradient,
    note: "A ready-made gradient made from your palette, for backgrounds." },
  { id: "vscode", label: "VS Code theme colors", group: "Developer", ext: "json", build: buildVsCode,
    note: "Paste into settings.json to recolor VS Code with your palette." },
  { id: "terminal", label: "Windows Terminal scheme", group: "Developer", ext: "json", build: buildTerminal,
    note: "Add to the schemes list in Windows Terminal settings, then select it." },
  { id: "three", label: "Three.js colors", group: "3D & graphics", ext: "js", build: buildThree,
    note: "Colors ready for Three.js materials and lights." },
  { id: "glsl", label: "GLSL shader array", group: "3D & graphics", ext: "glsl", build: buildGlsl,
    note: "A vec3 array you can use inside a shader." },
  { id: "p5", label: "p5.js colors", group: "3D & graphics", ext: "js", build: buildP5,
    note: "Constants for p5.js creative coding sketches." },
  { id: "jasc", label: "JASC palette (.pal)", group: "Design & data", ext: "pal", build: buildJasc,
    note: "Imports into Paint Shop Pro and many pixel-art tools." },
  { id: "csv", label: "CSV spreadsheet", group: "Design & data", ext: "csv", build: buildCsv,
    note: "Open in Excel or Google Sheets, with names and roles." },
  { id: "coolors", label: "Coolors link", group: "Share", ext: "txt", build: buildCoolors,
    note: "A link that opens this palette on Coolors for editing." },
];

export function getFormat(id) {
  return FORMATS.find((f) => f.id === id) || FORMATS[0];
}

// Builds the code for one format. Returns an empty string when there's no palette.
export function buildExport(id, palette, options = {}) {
  if (!palette.length) return "";
  const opts = { naming: "kebab", colorFormat: "hex", comments: false, ...options };
  return getFormat(id).build(palette, opts);
}