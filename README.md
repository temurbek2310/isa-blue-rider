<div align="center">

# ISA — Blue Rider

**An interactive full-screen hero where your cursor paints a racing helmet and suit onto the portrait.**

![HTML5](https://img.shields.io/badge/HTML5-1f5eff?style=flat-square&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1f5eff?style=flat-square&logo=css&logoColor=white)
![JavaScript](https://img.shields.io/badge/Vanilla_JS-1f5eff?style=flat-square&logo=javascript&logoColor=white)
![Dependencies](https://img.shields.io/badge/dependencies-0-0d1420?style=flat-square)

<img src="docs/preview.gif" alt="A cursor moves down the portrait, revealing a white racing helmet and suit that fade away again" width="100%">

</div>

## Overview

ISA — Blue Rider is a single-page hero section built with plain HTML, CSS and JavaScript. Two aligned images sit on top of each other. Moving the cursor, or dragging a finger, paints a torn-edged brush trail that reveals the rider beneath the portrait. The trail holds for a moment, then shrinks away in about 1.1 seconds.

There is no framework and no build step.

## Preview

### Desktop

| Portrait | Reveal |
| :---: | :---: |
| <img src="docs/desktop.jpg" alt="Desktop view showing the portrait in front of two rows of large moving text"> | <img src="docs/reveal.jpg" alt="Desktop view with the racing helmet partly revealed"> |

### Mobile

| Portrait | Reveal |
| :---: | :---: |
| <img src="docs/mobile.jpg" alt="Phone view showing the portrait and the hint Drag to suit up" width="280"> | <img src="docs/mobile-reveal.jpg" alt="Phone view with the racing helmet revealed" width="280"> |

## Features

- **Brush reveal:** organic, torn-edged strokes drawn on a canvas, with smooth trails even on fast movements.
- **Aligned layers:** the helmet, collar and shoulders line up with the portrait.
- **Moving typography:** two oversized text rows slide in opposite directions behind the figure.
- **Touch support:** drag to reveal. When the screen is idle, the effect moves on its own.
- **Responsive layout:** the complete figure stays in view on desktop and phones, with no sideways scrolling.
- **High-resolution screens:** the canvas renders at up to 2x pixel density.
- **Reduced motion:** the moving text slows down for visitors who prefer less animation.

## Built with

| Part | Technology |
| --- | --- |
| Structure and styling | HTML5, CSS3 |
| Interaction | Vanilla JavaScript, Canvas 2D API, Pointer Events |
| Typeface | [Inter Tight](https://fonts.google.com/specimen/Inter+Tight) from Google Fonts |
| Images | WebP with transparency |
| Image preparation (optional) | Node.js, [sharp](https://sharp.pixelplumbing.com/) |

## Getting started

Clone the repository:

```bash
git clone https://github.com/temurbek2310/isa-blue-rider.git
```

Then open `index.html` in a modern browser. Nothing needs to be installed.

## Project structure

```text
isa-blue-rider/
├── index.html              Main page: markup, styles and script
├── assets/
│   ├── favicon.svg         Browser tab icon
│   ├── front.webp          Portrait layer
│   └── back.webp           Rider layer
├── docs/                   README previews
├── pink-rider/
│   └── index.html          Original design reference
└── tools/
    └── make-images.mjs     Builds the two aligned image layers
```

## How the reveal works

1. Each pointer movement adds a brush stamp made of three to five overlapping circles.
2. The stamps are drawn onto a hidden mask canvas, then shrink until they disappear.
3. The mask erases the portrait inside the trail.
4. The rider image is clipped to the same mask and drawn into the gap.

Because the portrait is fully erased inside the trail, it never shows through transparent parts of the rider layer.

## Customization

**Colors** are CSS variables at the top of `index.html`:

| Variable | Value | Used for |
| --- | --- | --- |
| `--bg` | `#edf2f8` | Background, top |
| `--bg-2` | `#dce5f0` | Background, bottom |
| `--ink` | `#0d1420` | Main text |
| `--muted` | `#566579` | Secondary text |
| `--ghost` | `#b9c6d6` | Light text row |
| `--accent` | `#1f5eff` | Logo, button and cursor |

**Effect length** is the `LIFE` constant in the script, in milliseconds. The default is `1100`.

**Images** can be replaced directly in `assets/`. Both files must have the same dimensions and a transparent background so the layers stay aligned.

To rebuild them from full-size originals, place `portrait.png` and `rider.png` in `assets/source/`, then run:

```bash
npm install --no-save sharp@0.32
node tools/make-images.mjs
```

The original source images are not included in this repository. The position settings in the script are specific to them, so new images will need their own values.

## Deployment

The site is static and works on any static host. Upload these files, keeping the folder structure:

- `index.html`
- `assets/favicon.svg`
- `assets/front.webp`
- `assets/back.webp`

## Contact

Telegram: [@aesthetics_max](https://t.me/aesthetics_max)

## Usage rights

All rights reserved. The portrait and other images may not be copied, reused or redistributed without permission.
