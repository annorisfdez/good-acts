<div align="center">
  <img src="./public/favicon.svg" alt="Good Acts emblem" width="72" />

  <h1>Good Acts — Global Creative Studio for Social Impact</h1>

  <p>
    <strong>A bold social-impact studio experience driven by a kinetic 6-color hero, GSAP ScrollTrigger + SplitText + MorphSVG choreography, an interactive canvas logo, and a Matter.js physics footer.</strong>
  </p>

  <p>
    <a href="https://annorisfdez.github.io/good-acts/">
      <img src="https://img.shields.io/badge/Live%20Demo-annorisfdez.github.io%2Fgood--acts-FFFF50?style=for-the-badge&labelColor=111111" alt="Live Demo" />
    </a>
    &nbsp;
    <a href="https://github.com/annorisfdez/good-acts">
      <img src="https://img.shields.io/badge/GitHub-annorisfdez%2Fgood--acts-111111?style=for-the-badge&labelColor=FFFF50" alt="GitHub Repository" />
    </a>
  </p>

  <p>
    <img src="https://img.shields.io/badge/Vite-6-111111?style=for-the-badge&logo=vite&logoColor=FFFF50" alt="Vite 6" />
    <img src="https://img.shields.io/badge/GSAP-ScrollTrigger%20%26%20MorphSVG-88CE02?style=for-the-badge&logo=greensock&logoColor=111111" alt="GSAP" />
    <img src="https://img.shields.io/badge/Matter.js-2D%20Physics-111111?style=for-the-badge&logoColor=FFFF50" alt="Matter.js" />
    <img src="https://img.shields.io/badge/Canvas%202D-Interactive%20Logo-FF5C35?style=for-the-badge&logoColor=FFFFFF" alt="Canvas 2D" />
    <img src="https://img.shields.io/badge/GitHub%20Pages-Live-FFFF50?style=for-the-badge&labelColor=111111" alt="GitHub Pages" />
  </p>
</div>

---

<div align="center">
  <a href="https://annorisfdez.github.io/good-acts/">
    <img src="./good-acts-demo.gif" alt="Good Acts animated showcase walkthrough" width="100%" />
  </a>
  <br />
  <sub><em>Live motion preview — <a href="https://annorisfdez.github.io/good-acts/">explore the interactive site</a>.</em></sub>
</div>

---

## What It Does

**Good Acts** is a global creative studio showcase dedicated to social impact, art as activism, people, planet, play, and collective joy. Built with **Vite 6**, **GSAP** (`ScrollTrigger`, `SplitText`, `CustomEase`, `MorphSVGPlugin`), and **Matter.js**, it delivers editorial storytelling with a kinetic 6-color hero, animated line-masked typography, dual spinning visual wheels, an interactive **Canvas 2D** wordmark (`LogoCanvas`), and a playful physics-powered footer.

---

## What Problem It Solves

Mission-driven studios and nonprofits often end up with sterile, forgettable websites that under-communicate energy, humanity, and urgency. **Good Acts** proves that **social-impact storytelling** can feel **vibrant, tactile, and joyful**—using high-contrast editorial color, physics interactions, and crisp **60 FPS** scroll choreography without sacrificing fast load times or static-host simplicity.

---

## Who It's For

- **Creative studios and purpose-driven agencies** seeking a bold, joyful portfolio template for activism, culture, and community campaigns.
- **Nonprofits and social-impact teams** exploring expressive ways to showcase work, stats, partners, and editorial journals.
- **Frontend developers** studying real-world **GSAP SplitText + MorphSVG**, **Matter.js rigid-body physics**, and **Canvas 2D logo micro-interactions** in vanilla JavaScript.

---

## Key Features

- **Kinetic Hero & Line-Masked Typography:** Orchestrates custom-eased `SplitText` reveals (`customEase`, `whatWeDoOut`) with padded overflow masks so ascenders and descenders glide cleanly into place.
- **Interactive Canvas 2D Logo (`src/logoCanvas.js`):** Hovering the header emblem triggers a springy GSAP timeline that rotates and bounces individual letterforms on a crisp 2D canvas.
- **Matter.js Physics Footer:** Brings the bottom of the page to life with real 2D rigid-body collisions, turning studio tags and playful shapes into interactive elements you can knock around.
- **GSAP MorphSVG & ScrollTrigger Choreography:** Smoothly morphs vector stamps and drives scroll-linked transitions across **Work**, **Stats**, **Journal**, and **Partners** sections.
- **High-Contrast Editorial Color System:** Balances vibrant neon-yellow accents (`#FFFF50`), bold black ink, crisp photography, and expressive `Urbanist` typography.
- **Static Vite Bundle:** Uses relative asset base paths (`base: './'`) for dependable GitHub Pages deployment with zero backend dependencies.

---

## Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Build Tool** | Vite 6 (`base: './'`, ES modules) |
| **Language** | Vanilla JavaScript, HTML5, CSS3 (`src/style.css`) |
| **Motion & SVG** | GSAP 3.15 (`ScrollTrigger`, `SplitText`, `CustomEase`, `MorphSVGPlugin`) |
| **Physics Engine** | Matter.js 0.20 (2D rigid-body footer playground) |
| **Interactive Mark** | Custom HTML5 Canvas 2D controller (`src/logoCanvas.js`) |
| **Hosting** | GitHub Pages (zero-backend static deployment) |

---

## Live Demo

Explore the live interactive experience here: **[https://annorisfdez.github.io/good-acts/](https://annorisfdez.github.io/good-acts/)**

**What to try:**
1. Hover the **header wordmark** to trigger the springy **Canvas 2D** letter bounce driven by GSAP timelines.
2. Scroll slowly through **Work**, **Stats**, and **Journal** to watch the `SplitText` line-mask reveals and color shifts unfold.
3. Scroll all the way to the **footer** to interact with the **Matter.js physics** playground and morphing stamp visuals.

---

## How to Install & Run Locally

### Option 1 — Run locally with Bun (matches `bun.lock`)

```bash
git clone https://github.com/annorisfdez/good-acts.git
cd good-acts
bun install
bun run dev
```

### Option 2 — Run locally with npm

```bash
git clone https://github.com/annorisfdez/good-acts.git
cd good-acts
npm install
npm run dev
```

Open `http://localhost:5178` in your browser (configured in `vite.config.js`). To build and preview production output, run `bun run build && bun run preview` (or `npm run build && npm run preview`).

---

## Key Screenshots

### Live Website Walkthrough

| Desktop Hero (`1440×900`) | Work & Editorial Storytelling |
| :---: | :---: |
| <img src="./assets/showcase/01-hero.png" alt="Good Acts desktop hero" width="420" /> | <img src="./assets/showcase/02-mid-top.png" alt="Good Acts work and editorial section" width="420" /> |

| Stats, Journal & Visual Wheels | Matter.js Physics Footer |
| :---: | :---: |
| <img src="./assets/showcase/03-mid-bottom.png" alt="Good Acts stats and visual section" width="420" /> | <img src="./assets/showcase/04-footer.png" alt="Good Acts physics footer" width="420" /> |

<div align="center">
  <p><strong>Mobile View (<code>390×844</code>)</strong></p>
  <img src="./assets/showcase/05-mobile.png" alt="Good Acts mobile layout" width="280" />
</div>

### Featured Editorial & Campaign Media

| Anniversary Report (`anniversary-report.png`) | Orange Sunburst (`orange-sunburst.jpg`) | Orange Bricks (`orange-bricks.jpg`) |
| :---: | :---: | :---: |
| <img src="./public/media/anniversary-report.png" alt="Good Acts anniversary report visual" width="260" /> | <img src="./public/media/orange-sunburst.jpg" alt="Good Acts sunburst visual" width="260" /> | <img src="./public/media/orange-bricks.jpg" alt="Good Acts bricks visual" width="260" /> |

---

## What I Learned Building It

- **Clean SplitText mask padding:** Adding symmetrical overflow padding (`0.2em`) around wrapped lines prevents clipped glyphs during fast vertical slide reveals.
- **Combining GSAP with Canvas 2D:** Animating plain state objects (`cY`, `cRot`, `tY`, `tRot`, `aX`) inside a GSAP timeline makes bespoke canvas logos feel buttery and lightweight.
- **Bridging DOM layout and Matter.js:** Syncing physics body bounds accurately with responsive container resizes keeps the footer playful on both wide screens and phones.
- **Plugin discipline:** Coordinating `ScrollTrigger`, `CustomEase`, and `MorphSVGPlugin` together without layout thrash or competing timelines.

---

## Project Status & Future Improvements

**Current status:** Live, responsive, and deployed on GitHub Pages with full desktop/mobile motion fidelity and zero backend dependencies.

**Planned improvements:**
- Dedicated **case-study detail drawers** for individual Work projects and Journal essays.
- Interactive **color-theme switcher** allowing visitors to preview alternate hero palettes.
- Enhanced **`prefers-reduced-motion` support** that gracefully pauses continuous wheels and physics gravity.
- Keyboard-accessible **newsletter subscription validation** and feedback states inside the footer banner.
