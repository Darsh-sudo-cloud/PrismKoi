import { extractPalette, rgbToHex } from "./extract.js";

const fileInput = document.getElementById("file-input");
const preview = document.getElementById("preview");
const canvas = document.getElementById("work-canvas");
const statusText = document.getElementById("status");
const paletteEl = document.getElementById("palette");

const MAX_SIZE = 120; // shrink the photo to this many pixels wide/tall for speed

fileInput.addEventListener("change", (event) => {
  const file = event.target.files[0];
  if (!file) return;

  statusText.textContent = "Reading photo...";
  paletteEl.innerHTML = "";

  const url = URL.createObjectURL(file);
  preview.onload = () => {
    URL.revokeObjectURL(url);
    const pixels = getPixels(preview);
    const palette = extractPalette(pixels, 6);
    showPalette(palette);
    statusText.textContent = `Found ${palette.length} main colors.`;
  };
  preview.src = url;
  preview.hidden = false;
});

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
    // Skip transparent pixels (alpha below 128).
    if (data[i + 3] < 128) continue;
    pixels.push([data[i], data[i + 1], data[i + 2]]);
  }
  return pixels;
}

function showPalette(palette) {
  paletteEl.innerHTML = "";
  for (const color of palette) {
    const hex = rgbToHex(color.rgb);

    const swatch = document.createElement("div");
    swatch.className = "swatch";

    const block = document.createElement("div");
    block.className = "swatch-color";
    block.style.background = hex;

    const label = document.createElement("div");
    label.className = "swatch-label";
    label.textContent = hex;

    swatch.append(block, label);
    paletteEl.append(swatch);
  }
}