const KEY = "prismkoi-history";
const MAX_ENTRIES = 8;

// Reads the saved palettes. Returns an empty list if nothing is saved or storage is blocked.
export function loadHistory() {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (err) {
    console.error("Could not read saved palettes:", err);
    return [];
  }
}

// Adds a palette to the front of the list, skipping it if it matches the latest entry.
export function saveToHistory(palette) {
  const history = loadHistory();
  const newHexes = palette.map((c) => c.hex).join(",");
  if (history.length && history[0].palette.map((c) => c.hex).join(",") === newHexes) {
    return history;
  }

  const entry = {
    date: new Date().toLocaleString(),
    palette: palette.map(({ hex, rgb, name }) => ({ hex, rgb, name })),
  };
  const updated = [entry, ...history].slice(0, MAX_ENTRIES);

  try {
    localStorage.setItem(KEY, JSON.stringify(updated));
  } catch (err) {
    console.error("Could not save palette:", err);
  }
  return updated;
}

export function clearHistory() {
  localStorage.removeItem(KEY);
}