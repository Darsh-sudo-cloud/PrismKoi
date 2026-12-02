<p align="center">
<img src="assets/banner.png" alt="PrismKoi banner" width="100%">
</p>

<h1 align="center">PrismKoi</h1>

<p align="center">
  Turn any photo into a color palette, with names, mood, contrast checks, and ready-to-paste code.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/license-MIT-blue.svg" alt="MIT License">
  <img src="https://img.shields.io/badge/open%20source-yes-brightgreen.svg" alt="Open source">
  <img src="https://img.shields.io/badge/PRs-welcome-ff69b4.svg" alt="PRs welcome">
  <img src="https://img.shields.io/badge/built%20with-JavaScript-f7df1e.svg" alt="Built with JavaScript">
  <img src="https://img.shields.io/badge/three.js-r160-black.svg" alt="Three.js">
  <img src="https://img.shields.io/badge/no-build%20step-orange.svg" alt="No build step">
  <img src="https://img.shields.io/github/stars/Darsh-sudo-cloud/PrismKoi?style=social" alt="GitHub stars">
</p>

---

## Overview

PrismKoi takes a photo and pulls out its main colors. Each color gets a readable name, the palette gets a short mood description, and every color pair is checked against the WCAG readability standard. You can then copy the palette as code for CSS, Tailwind, Android, Flutter, and more.

Everything runs in your browser. Your photos are never uploaded to a server, and no API key or account is needed.

## Access it through

https://darsh-sudo-cloud.github.io/PrismKoi/

## Features

- **Palette from a photo:** Extracts dominant colors using k-means clustering.
- **Color naming:** Gives each swatch a readable name, such as "Coral" or "Forest green."
- **Mood mapping:** Describes the palette's feel, such as "Bold Warm" or "Gentle Fresh."
- **Live preview:** Shows the palette on a sample website, assigning colors by role (background, text, primary, accent).
- **Harmony generator:** Suggests matching colors using complementary, analogous, triadic, split complementary, and monochrome rules.
- **Contrast checker:** Tests every color pair against the WCAG 4.5:1 standard for normal text.
- **Export:** Generates code for 20 formats, including CSS, SCSS, Tailwind v3 and v4, React, JSON, Android, iOS, Flutter, GIMP, JASC, GLSL, Three.js, VS Code, Windows Terminal, and CSV. You can change naming style and color format, and add color names as comments.
- **Animated 3D background:** A starfield, galaxy, and planets that adapt to your palette. Respects the reduced-motion setting.

## Limitations

- **Internet needed for the background:** Three.js loads from a CDN. The tools still work without it, but the 3D background won't appear.
- **Color extraction is approximate:** Photos are shrunk to 120 pixels for speed, so fine detail can be lost. Very similar colors may merge into one swatch.
- **Small naming list:** Color names come from a list of about 45 entries, so some colors get the nearest name rather than an exact one.
- **Mood is a heuristic:** The mood label is based on average hue, saturation, and lightness. It's a quick summary, not a design judgment.
- **Contrast checks only pairs:** The tool tests text-on-background readability. It doesn't simulate color blindness or check non-text contrast.
- **No saved history:** Palettes aren't stored between visits.
- **Tested in modern browsers only:** Older browsers may not support every feature.

## Getting started

### Requirements

- A modern web browser (Chrome, Edge, Firefox, or Safari)
- [Visual Studio Code](https://code.visualstudio.com/) with the **Live Server** extension (recommended)

### Run it locally

1. Clone or download this repository.
2. Open the folder in VS Code.
3. Right-click `index.html` and choose **Open with Live Server**.
4. Click **Choose a photo** and pick any image.

You can also open `index.html` directly in a browser, but Live Server is recommended because the app uses JavaScript modules, which browsers block when a page is opened from a file path.

## Project structure

```
PrismKoi/
├── index.html          Page layout and sidebar
├── css/
│   └── style.css       Styles, layout, and animations
├── js/
│   ├── app.js          Connects the page to the color tools
│   ├── background.js   Animated 3D background (Three.js)
│   ├── extract.js      Palette extraction (k-means)
│   ├── names.js        Named color lookup
│   ├── mood.js         Mood description and HSL conversion
│   ├── preview.js      Live preview mockup and color roles
│   ├── harmony.js      Harmony color rules
│   ├── contrast.js     WCAG contrast checks
│   └── export.js       Code generation for each export format
├── assets/
│   └── banner.png      Project banner
├── LICENSE
└── README.md
```

## Adding an export format

Each export format is one entry in the `FORMATS` list in `js/export.js`. Add a new builder function, then add an entry with an ID, label, group, file extension, and build function. The dropdown updates automatically.

## Contributing

Contributions are welcome, including small fixes and documentation improvements.

1. Fork the repository and create a branch for your change.
2. Make your change and test it in the browser with Live Server.
3. Open a pull request with a short description of what changed and why.

For larger changes, please open an issue first so we can discuss the approach.

### Good first issues

- Add more colors to the named color list in `js/names.js`.
- Add a color-blindness preview to the live preview section.
- Add a new export format, such as Figma-style variables JSON.
- Improve the layout or keyboard accessibility of the sidebar.
- Add a "copy to clipboard" confirmation that works on mobile.

## Roadmap

- Color-blindness simulation
- A downloadable PNG swatch image
- Dark-mode palette generation
- Saved palette history in local storage

## Acknowledgements

- [Three.js](https://threejs.org/) for the 3D background
- The [WCAG](https://www.w3.org/WAI/standards-guidelines/wcag/) guidelines for contrast calculations

## Project status

This is a learning project, maintained as time allows. Issues and pull requests are reviewed when possible, but responses may be slow.

## Author

Made by **Darsh Vora**.

## License

Released under the [MIT License](LICENSE).