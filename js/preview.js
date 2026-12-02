import { relativeLuminance } from "./contrast.js";

// Picks a readable text color (near-black or white) for a given background.
function textOn(rgb) {
  return relativeLuminance(rgb) > 0.4 ? "#1a1a1a" : "#ffffff";
}

// Assigns each palette color a role.
// The palette is already sorted by how common each color is.
export function assignRoles(palette) {
  const byLightness = [...palette].sort(
    (a, b) => relativeLuminance(b.rgb) - relativeLuminance(a.rgb)
  );
  const background = byLightness[0];
  const text = byLightness[byLightness.length - 1];

  const rest = palette.filter((c) => c !== background && c !== text);
  const primary = rest[0] || background;
  const accent = rest[1] || primary;

  return { background, text, primary, accent };
}

// Draws the mockup and the role legend into the two given elements.
export function renderPreview(palette, mockupEl, rolesEl) {
  const roles = assignRoles(palette);

  mockupEl.style.setProperty("--p-bg", roles.background.hex);
  mockupEl.style.setProperty("--p-text", roles.text.hex);
  mockupEl.style.setProperty("--p-primary", roles.primary.hex);
  mockupEl.style.setProperty("--p-accent", roles.accent.hex);
  mockupEl.style.setProperty("--p-primary-text", textOn(roles.primary.rgb));
  mockupEl.style.setProperty("--p-accent-text", textOn(roles.accent.rgb));

  mockupEl.innerHTML = `
    <nav class="mockup-nav">
      <strong>Your Brand</strong>
      <span>Home &nbsp; About &nbsp; Contact</span>
    </nav>
    <div class="mockup-card">
      <h3>Welcome to our site</h3>
      <p>This sample text shows how your palette works together on a real layout.</p>
      <button class="mockup-btn primary">Get started</button>
      <button class="mockup-btn outline">Learn more</button>
    </div>
  `;

  rolesEl.innerHTML = "";
  for (const [name, color] of Object.entries(roles)) {
    const item = document.createElement("div");
    item.className = "role";

    const chip = document.createElement("span");
    chip.className = "role-chip";
    chip.style.background = color.hex;

    const label = document.createElement("span");
    label.textContent = `${name}: ${color.hex}`;

    item.append(chip, label);
    rolesEl.append(item);
  }
}