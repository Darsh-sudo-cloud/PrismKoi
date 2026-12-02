<p align="center">
  <img src="assets/banner.png" alt="PrismKoi banner" width="100%">
</p>

<h1 align="center">PrismKoi</h1>

<p align="center">
  <strong>An open-source tool that turns any photo into a color palette.</strong>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/license-MIT-blue.svg" alt="MIT License">
  <img src="https://img.shields.io/badge/open%20source-yes-brightgreen.svg" alt="Open source">
  <img src="https://img.shields.io/badge/PRs-welcome-ff69b4.svg" alt="PRs welcome">
  <img src="https://img.shields.io/badge/built%20with-JavaScript-f7df1e.svg" alt="Built with JavaScript">
  <img src="https://img.shields.io/badge/no-build%20step-orange.svg" alt="No build step">
</p>

<p align="center">
  <a href="https://darsh-sudo-cloud.github.io/PrismKoi/"><strong>Try the live demo</strong></a>
</p>

---

## Description

PrismKoi is an open-source web tool that turns any photo into a color palette. Upload a picture, or drop it anywhere on the page, and get its main colors, names, mood, contrast checks, a color blindness preview, and ready-to-paste code for CSS, Tailwind, Android, Flutter, and more. It is free to use, free to read, and free to change. Everything runs in your browser, so your photos never leave your computer.

## Overview

PrismKoi takes a photo and pulls out its main colors. Each color gets a readable name, the palette gets a short mood description, and every color pair is checked against the WCAG readability standard. You can then copy the palette as code for CSS, Tailwind, Android, Flutter, and more.

Everything runs in your browser. Your photos are never uploaded to a server, and no API key, account, or server is needed. The whole source code is public on GitHub.

## Features

- **Palette from a photo:** Extracts dominant colors using k-means clustering.
- **Drag and drop:** Drop a photo anywhere on the page, or use the file picker.
- **Click to copy:** Click any swatch to copy its hex code.
- **Color naming:** Gives each swatch a readable name, such as "Coral" or "Forest green."
- **Mood mapping:** Describes the palette's feel, such as "Bold Warm" or "Gentle Fresh."
- **Recent palettes:** The last eight palettes are saved on your device and can be restored with one click.
- **Live preview:** Shows the palette on a sample website, assigning colors by role (background, text, primary, accent).
- **Harmony generator:** Suggests matching colors using complementary, analogous, triadic, split complementary, and monochrome rules.
- **Color blindness preview:** Shows how the palette may look with protanopia, deuteranopia, or tritanopia.
- **Contrast checker:** Tests every color pair against the WCAG 4.5:1 standard for normal text.
- **Export:** Generates code for 20 formats, including CSS, SCSS, Tailwind v3 and v4, React, JSON, Android, iOS, Flutter, GIMP, JASC, GLSL, Three.js, VS Code, Windows Terminal, and CSV.
- **Animated 3D background:** A starfield, galaxy, and planets that adapt to your palette. Respects the reduced-motion setting.

## Limitations

- **Internet needed for the background:** Three.js loads from a CDN. The tools still work without it, but the 3D background won't appear.
- **Color extraction is approximate:** Photos are shrunk to 120 pixels for speed, so fine detail can be lost, and very similar colors may merge into one swatch.
- **Small naming list:** Color names come from about 45 entries, so some colors get the nearest name rather than an exact one.
- **Mood is a heuristic:** The mood label is based on average hue, saturation, and lightness. It's a quick summary, not a design judgment.
- **Color blindness is an approximation:** The preview uses standard simulation matrices, which show typical cases. Individual vision varies.
- **History stays on one device:** Recent palettes are stored in your browser, so they don't sync between devices and are lost if browser storage is cleared.
- **Modern browsers only:** Older browsers may not support every feature.

## Getting started

### Requirements

- A modern web browser (Chrome, Edge, Firefox, or Safari)
- [Visual Studio Code](https://code.visualstudio.com/) with the **Live Server** extension (recommended)

### Run it locally

1. Clone or download this repository.
2. Open the folder in VS Code.
3. Right-click `index.html` and choose **Open with Live Server**.
4. Click **Choose a photo** and pick any image, or drag one onto the page.

You can also open `index.html` directly in a browser, but Live Server is recommended because the app uses JavaScript modules, which browsers block when a page is opened from a file path.

## Project structure

```
PrismKoi/
├── index.html            Page layout and sidebar
├── css/
│   └── style.css         Styles, layout, and animations
├── js/
│   ├── app.js            Connects the page to the color tools
│   ├── background.js     Animated 3D background (Three.js)
│   ├── extract.js        Palette extraction (k-means)
│   ├── names.js          Named color lookup
│   ├── mood.js           Mood description and HSL conversion
│   ├── preview.js        Live preview mockup and color roles
│   ├── harmony.js        Harmony color rules
│   ├── contrast.js       WCAG contrast checks
│   ├── colorblind.js     Color blindness simulation
│   ├── history.js        Recent palettes (localStorage)
│   └── export.js         Code generation for each export format
├── assets/
│   └── banner.png        Project banner
├── LICENSE
└── README.md
```

## Open source

PrismKoi is open source under the MIT License. This means you can:

- Use it for personal or commercial projects.
- Read, copy, and modify the code.
- Share your own versions, as long as the license notice is kept.

You don't need permission to do any of this. The full terms are in [LICENSE](LICENSE).

The source code is public on GitHub, so you can read how each part works, report bugs, suggest features, or submit improvements.

## Adding an export format

Each export format is one entry in the `FORMATS` list in `js/export.js`. Add a builder function, then add an entry with an ID, label, group, file extension, and build function. The dropdown updates automatically.

## Contributing

Contributions are welcome. This is an open-source project, and small fixes and documentation improvements are just as valuable as big features.

1. Fork the repository and create a branch for your change.
2. Make your change and test it in the browser with Live Server.
3. Open a pull request with a short description of what changed and why.

For larger changes, please open an issue first so we can discuss the approach.

### Good first issues

- Add more colors to the named color list in `js/names.js`.
- Add a new export format, such as Figma-style variables JSON.
- Add a downloadable PNG swatch image.
- Improve the layout or keyboard accessibility of the sidebar.
- Add keyboard shortcuts for moving between swatches.

## Roadmap

- A downloadable PNG swatch image
- Dark-mode palette generation
- Editable swatches, where you type a hex code and see the preview update
- Shareable links that encode a palette in the URL

## Acknowledgements

- [Three.js](https://threejs.org/) for the 3D background
- The [WCAG](https://www.w3.org/WAI/standards-guidelines/wcag/) guidelines for contrast calculations
- Machado, Oliveira, and Fernandes (2009) for the color blindness simulation matrices

## Project status

PrismKoi is actively maintained by a single developer. Issues and pull requests are reviewed as time allows, so replies may take a few days. Contributions of any size are welcome.

## Author

Made by **Darsh Vora**.

## License

Released under the [MIT License](LICENSE). Open source and free to use, with attribution appreciated.