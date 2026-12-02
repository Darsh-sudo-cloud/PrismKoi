import { extractPalette, rgbToHex } from "./extract.js";
import { FORMATS, getFormat, buildExport } from "./export.js";
import { checkAllPairs } from "./contrast.js";
import { describeMood } from "./mood.js";
import { renderPreview } from "./preview.js";
import { nearestColorName } from "./names.js";
import { generateHarmony } from "./harmony.js";
import { loadHistory, saveToHistory, clearHistory } from "./history.js";
import { simulate } from "./colorblind.js";

const fileInput = document.getElementById("file-input");
const preview = document.getElementById("preview");
const canvas = document.getElementById("work-canvas");
const statusText = document.getElementById("status");
const moodText = document.getElementById("mood");
const paletteEl = document.getElementById("palette");
const previewSection = document.getElementById("live-preview");
const mockupEl = document.getElementById("mockup");
const rolesEl = document.getElementById("roles");
const harmonySection = document.getElementById("harmony");
const ruleSelect = document.getElementById("rule");
const harmonyEl = document.getElementById("harmony-palette");
const cbSection = document.getElementById("colorblind");
const cbSelect = document.getElementById("cb-mode");
const cbPalette = document.getElementById("cb-palette");
const historySection = document.getElementById("history");
const historyList = document.getElementById("history-list");
const clearHistoryBtn = document.getElementById("clear-history");
const contrastSection = document.getElementById("contrast");
const contrastList = document.getElementById("contrast-list");
const exportOutput = document.getElementById("export-output");
const formatSelect = document.getElementById("format");
const formatNote = document.getElementById("format-note");
const namingSelect = document.getElementById("naming");
const colorFormatSelect = document.getElementById("color-format");
const commentsCheckbox = document.getElementById("include-comments");
const copyBtn = document.getElementById("copy-btn");
const downloadBtn = document.getElementById("download-btn");

const MAX_SIZE = 120;
let currentPalette = [];

// A small message that appears at the bottom of the screen.
const toast = document.createElement("div");
toast.className = "toast";
document.body.append(toast);
let toastTimer;

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 1400);
}

// Fill the format dropdown in groups, straight from the FORMATS list in export.js.
function populateFormats() {
  const groups = {};
  for (const f of FORMATS) {
    if (!groups[f.group]) groups[f.group] = [];
    groups[f.group].push(f);
  }
  for (const [group, items] of Object.entries(groups)) {
    const optgroup = document.createElement("optgroup");
    optgroup.label = group;
    for (const f of items) {
      const option = document.createElement("option");
      option.value = f.id;
      option.textContent = f.label;
      optgroup.append(option);
    }
    formatSelect.append(optgroup);
  }
}

// Runs the full pipeline for one image file. Used by the file picker and drag and drop.
function loadFile(file) {
  if (!file || !file.type.startsWith("image/")) {
    statusText.textContent = "Please choose an image file.";
    return;
  }

  statusText.textContent = "Reading photo...";
  moodText.textContent = "";
  paletteEl.innerHTML = "";
  previewSection.hidden = true;
  harmonySection.hidden = true;
  cbSection.hidden = true;
  contrastSection.hidden = true;

  const url = URL.createObjectURL(file);
  preview.onload = () => {
    URL.revokeObjectURL(url);
    const pixels = getPixels(preview);
    const raw = extractPalette(pixels, 6);

    const palette = raw.map((c) => ({
      hex: rgbToHex(c.rgb),
      rgb: c.rgb,
      name: nearestColorName(c.rgb),
    }));

    renderAll(palette);
    saveToHistory(palette);
    renderHistory();
  };
  preview.src = url;
  preview.hidden = false;
}

// Draws every result section for a palette. Used for new photos and for restored palettes.
function renderAll(palette) {
  currentPalette = palette;

  showPalette(palette);
  statusText.textContent = `Found ${palette.length} main colors.`;
  showMood(palette);

  renderPreview(palette, mockupEl, rolesEl);
  previewSection.hidden = false;

  showHarmony();
  harmonySection.hidden = false;

  showColorBlind();
  cbSection.hidden = false;

  showContrast(palette);
  contrastSection.hidden = false;

  updateExport();

  // Tell the 3D background to switch to these colors.
  window.dispatchEvent(
    new CustomEvent("palette-change", { detail: palette.map((c) => c.hex) })
  );
}

// Lists saved palettes. Clicking one restores it.
function renderHistory() {
  const history = loadHistory();
  historyList.innerHTML = "";
  historySection.hidden = history.length === 0;

  for (const entry of history) {
    const item = document.createElement("button");
    item.type = "button";
    item.className = "history-item";
    item.title = `Palette from ${entry.date}`;

    for (const color of entry.palette) {
      const chip = document.createElement("span");
      chip.className = "history-chip";
      chip.style.background = color.hex;
      item.append(chip);
    }

    item.addEventListener("click", () => {
      renderAll(entry.palette);
      statusText.textContent = "Showing a saved palette.";
    });
    historyList.append(item);
  }
}

// Draws the palette as seen with the selected color vision type.
function showColorBlind() {
  cbPalette.innerHTML = "";
  const mode = cbSelect.value;

  for (const color of currentPalette) {
    const shown = mode === "normal" ? color.rgb : simulate(color.rgb, mode);
    const hex = rgbToHex(shown);

    const swatch = document.createElement("div");
    swatch.className = "cb-swatch";
    swatch.style.background = hex;
    swatch.title = `${color.hex} looks like ${hex}`;
    swatch.textContent = hex;
    cbPalette.append(swatch);
  }
}

// Drag and drop: highlight the page while a file is held over it, then load the file on drop.
window.addEventListener("dragover", (event) => {
  event.preventDefault();
  document.body.classList.add("dragging");
});

window.addEventListener("dragleave", (event) => {
  if (!event.relatedTarget) document.body.classList.remove("dragging");
});

window.addEventListener("drop", (event) => {
  event.preventDefault();
  document.body.classList.remove("dragging");
  loadFile(event.dataTransfer.files[0]);
});

fileInput.addEventListener("change", (event) => {
  loadFile(event.target.files[0]);
});

ruleSelect.addEventListener("change", showHarmony);
cbSelect.addEventListener("change", showColorBlind);

clearHistoryBtn.addEventListener("click", () => {
  clearHistory();
  renderHistory();
  showToast("History cleared");
});

for (const control of [formatSelect, namingSelect, colorFormatSelect, commentsCheckbox]) {
  control.addEventListener("change", updateExport);
}

copyBtn.addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(exportOutput.textContent);
    copyBtn.textContent = "Copied!";
    setTimeout(() => (copyBtn.textContent = "Copy code"), 1500);
  } catch (err) {
    copyBtn.textContent = "Copy failed";
    console.error(err);
  }
});

downloadBtn.addEventListener("click", () => {
  if (currentPalette.length === 0) return;
  const format = getFormat(formatSelect.value);
  const blob = new Blob([exportOutput.textContent], { type: "text/plain" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `prismkoi-palette.${format.ext}`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
});

// Writes the code for the current options into the output box.
function updateExport() {
  const format = getFormat(formatSelect.value);
  formatNote.textContent = format.note;

  if (currentPalette.length === 0) {
    exportOutput.textContent = "Upload a photo to generate code.";
    return;
  }

  exportOutput.textContent = buildExport(format.id, currentPalette, {
    naming: namingSelect.value,
    colorFormat: colorFormatSelect.value,
    comments: commentsCheckbox.checked,
  });
}

// Draws the harmony colors for the base (first) color and the chosen rule.
function showHarmony() {
  if (currentPalette.length === 0) return;

  const colors = generateHarmony(currentPalette[0].rgb, ruleSelect.value);
  harmonyEl.innerHTML = "";

  for (const rgb of colors) {
    const hex = rgbToHex(rgb);

    const swatch = document.createElement("div");
    swatch.className = "swatch";

    const block = document.createElement("div");
    block.className = "swatch-color";
    block.style.background = hex;

    const label = document.createElement("div");
    label.className = "swatch-label";
    label.textContent = hex;

    swatch.append(block, label);
    harmonyEl.append(swatch);
  }
}

// Shows the mood name and description for the palette.
function showMood(palette) {
  const mood = describeMood(palette);
  moodText.innerHTML = `Mood: <strong>${mood.name}</strong>`;

  const detail = document.createElement("span");
  detail.className = "mood-detail";
  detail.textContent = mood.description;
  moodText.append(document.createElement("br"), detail);
}

// Draws one row per color pair, with a sample showing the text on the background.
function showContrast(palette) {
  contrastList.innerHTML = "";
  for (const pair of checkAllPairs(palette)) {
    const row = document.createElement("div");
    row.className = "contrast-row";

    const sample = document.createElement("span");
    sample.className = "contrast-sample";
    sample.style.background = pair.b.hex;
    sample.style.color = pair.a.hex;
    sample.textContent = "Aa";

    const info = document.createElement("span");
    info.className = "contrast-info";
    info.textContent = `${pair.a.hex} on ${pair.b.hex}: ${pair.ratio.toFixed(2)}:1`;

    const badge = document.createElement("span");
    badge.className = pair.passes ? "badge pass" : "badge fail";
    badge.textContent = pair.passes ? "Pass" : "Fail";

    row.append(sample, info, badge);
    contrastList.append(row);
  }
}

// Draws the image onto a small canvas and returns its pixels as [r, g, b] arrays.
function getPixels(img) {
  const scale = Math.min(MAX_SIZE / img.naturalWidth, MAX_SIZE / img.naturalHeight, 1);
  canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
  canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));

  const ctx = canvas.getContext("2d");
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  const { data } = ctx.getImageData(0, 0, canvas.width, canvas.height);

  const pixels = [];
  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] < 128) continue;
    pixels.push([data[i], data[i + 1], data[i + 2]]);
  }
  return pixels;
}

// Draws one swatch per color. Clicking a swatch copies its hex code.
function showPalette(palette) {
  paletteEl.innerHTML = "";
  for (const color of palette) {
    const swatch = document.createElement("div");
    swatch.className = "swatch";
    swatch.title = "Click to copy";

    const block = document.createElement("div");
    block.className = "swatch-color";
    block.style.background = color.hex;

    const label = document.createElement("div");
    label.className = "swatch-label";

    const name = document.createElement("strong");
    name.textContent = color.name;

    const hex = document.createElement("div");
    hex.textContent = color.hex;

    label.append(name, hex);
    swatch.append(block, label);

    swatch.addEventListener("click", () => {
      navigator.clipboard
        .writeText(color.hex)
        .then(() => showToast(`Copied ${color.hex}`))
        .catch(() => showToast("Copy blocked by the browser"));
    });

    paletteEl.append(swatch);
  }
}

populateFormats();
updateExport();
renderHistory();