// Each matrix turns a color into how it looks with that color vision type.
// Values come from Machado, Oliveira, and Fernandes (2009), at full severity.
const MATRICES = {
  protanopia: [
    [0.152286, 1.052583, -0.204868],
    [0.114503, 0.786281, 0.099216],
    [-0.003882, -0.048116, 1.051998],
  ],
  deuteranopia: [
    [0.367322, 0.860646, -0.227968],
    [0.280085, 0.672501, 0.047413],
    [-0.01182, 0.04294, 0.968881],
  ],
  tritanopia: [
    [1.255528, -0.076749, -0.178779],
    [-0.078411, 0.930809, 0.147602],
    [0.004733, 0.691367, 0.3039],
  ],
};

// Converts one screen value (0 to 255) to linear light (0 to 1).
function toLinear(value) {
  const c = value / 255;
  return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
}

// Converts linear light (0 to 1) back to a screen value (0 to 255).
function toScreen(value) {
  const c = value <= 0.0031308 ? 12.92 * value : 1.055 * Math.pow(value, 1 / 2.4) - 0.055;
  return Math.round(Math.min(1, Math.max(0, c)) * 255);
}

// Returns [r, g, b] as seen with the given color vision type.
export function simulate(rgb, mode) {
  const matrix = MATRICES[mode];
  if (!matrix) return rgb;

  const linear = rgb.map(toLinear);
  return matrix.map((row) => row[0] * linear[0] + row[1] * linear[1] + row[2] * linear[2]).map((v) => toScreen(v));
}