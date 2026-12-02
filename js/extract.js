// Groups pixels into k clusters of similar colors (k-means).
// pixels: array of [r, g, b] values, each 0-255.
// Returns an array of { rgb: [r, g, b], count } sorted by how common each color is.
export function extractPalette(pixels, k = 6, maxIter = 12) {
  if (pixels.length === 0) return [];

  // Start with k pixels spread evenly across the image as initial centers.
  const step = Math.max(1, Math.floor(pixels.length / k));
  let centroids = [];
  for (let i = 0; i < k; i++) {
    centroids.push([...pixels[(i * step) % pixels.length]]);
  }

  let assignments = new Array(pixels.length).fill(-1);

  for (let iter = 0; iter < maxIter; iter++) {
    let changed = false;

    // Step A: assign each pixel to its nearest center.
    for (let i = 0; i < pixels.length; i++) {
      const best = nearestCentroid(pixels[i], centroids);
      if (best !== assignments[i]) {
        assignments[i] = best;
        changed = true;
      }
    }

    // Stop early if nothing moved.
    if (!changed) break;

    // Step B: move each center to the average color of its pixels.
    centroids = recomputeCentroids(pixels, assignments, centroids);
  }

  // Count how many pixels belong to each cluster.
  const counts = new Array(centroids.length).fill(0);
  for (const a of assignments) counts[a]++;

  return centroids
    .map((c, i) => ({ rgb: c.map(Math.round), count: counts[i] }))
    .filter((c) => c.count > 0)
    .sort((a, b) => b.count - a.count);
}

// Returns the index of the centroid closest to this pixel.
function nearestCentroid(pixel, centroids) {
  let bestIndex = 0;
  let bestDist = Infinity;
  for (let j = 0; j < centroids.length; j++) {
    const d = colorDistanceSquared(pixel, centroids[j]);
    if (d < bestDist) {
      bestDist = d;
      bestIndex = j;
    }
  }
  return bestIndex;
}

// Averages the pixels in each cluster. Empty clusters keep their old center.
function recomputeCentroids(pixels, assignments, oldCentroids) {
  const k = oldCentroids.length;
  const sums = Array.from({ length: k }, () => [0, 0, 0]);
  const counts = new Array(k).fill(0);

  for (let i = 0; i < pixels.length; i++) {
    const a = assignments[i];
    sums[a][0] += pixels[i][0];
    sums[a][1] += pixels[i][1];
    sums[a][2] += pixels[i][2];
    counts[a]++;
  }

  return sums.map((s, j) =>
    counts[j] === 0
      ? oldCentroids[j]
      : [s[0] / counts[j], s[1] / counts[j], s[2] / counts[j]]
  );
}

// Squared distance between two colors. Squaring avoids a slow square root
// and is enough for comparing which color is closer.
function colorDistanceSquared(a, b) {
  const dr = a[0] - b[0];
  const dg = a[1] - b[1];
  const db = a[2] - b[2];
  return dr * dr + dg * dg + db * db;
}

// Converts [r, g, b] to a hex string like "#1a2b3c".
export function rgbToHex([r, g, b]) {
  return (
    "#" +
    [r, g, b].map((v) => v.toString(16).padStart(2, "0")).join("")
  );
}