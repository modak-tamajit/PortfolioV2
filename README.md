# Tamajit Modak · First PC · Phase 4

Scroll through an LG 700E into four interactive case studies. The computer, peripherals, room and project diagrams are original real-time Three.js models. The curved display shows Tamajit’s Windows XP wallpaper and four game shortcuts from the era. Select the sky to enlarge the desktop, or go straight to Explore work. See [the complete Phase 1–5 plan](STEPS.md) for design decisions, sources, tests and future work.

## A short tour

Open **Work** and select one of the four questions. Story, Try it and Evidence move within the case. Use **DevOps** to inspect a failed request, validate a backup or compare a test’s output streams. **Lab** offers a local terminal, deployment simulation, architecture explorer and a contribution walkthrough. **DevRel** opens the paired Git workshop, facilitator guide and community records.

Read [the visitor guide](help.md) for examples and [the verification notes](TESTING.md) for checks and limits. With scripting disabled, project links still reach complete HTML articles. The interactive exercises require JavaScript.

## Open or build

Double-click `First-PC.html` for the offline site. Alternatively open `index.html` beside the bundled scripts, styles and assets. A modern JavaScript browser enables all controls. WebGL 2 enables the 3D camera and inspection view. If WebGL is unavailable or its context is lost, the illustrated desk and project diagrams preserve navigation. No credentials, environment file, CDN or server are needed to browse.

To develop from source, use Node.js 20 or later with npm. Run from the directory containing this README.

```sh
npm ci
npm run build
npm test
node preview.mjs
```

The preview listens at http://127.0.0.1:4895/ until Ctrl+C. Use `node preview.mjs 4995` for another port. `npm start` rebuilds before serving. Rebuild after editing. `node build.mjs another-file.html` writes a named export. Install development dependencies when building because esbuild packs Three.js. The generated files `scene.min.js`, `index.html` and `First-PC.html` ship with this version.

## Source guide

- Edit `shell.html` for the main layout. Building inserts the articles and chapter templates into `index.html`, then packs the offline page. The shell provides semantic navigation, text, desktop links, the accessible project dialog and SVG symbols. The links work independently of the rendering canvas.
- `site.css`, `responsive.css` and `phase2.css` handle typography, layout, the sticky scene, inspect controls, project labels and compatibility view.
- `desktop.js` and `desktop.css` share the shortcuts between the projected display and its enlarged, keyboard-accessible desktop. Start switches the wallpaper and Properties links to the N.E.X.U.X detective game.
- `interaction.js` maps native scroll to normalized travel, provides keyboard and pointer input, manages history and powers contact controls. It moves each built article into a native dialog, preserves its URL and cleans up the simulation on exit.
- `models/runtime.js` sets up the renderer, fixed shadow map, light sources and off-axis perspective. It projects the desktop and power switch hit areas into CSS coordinates.
- `models/monitor.js`, `tower.js`, `peripherals.js` and `room.js` define the physical scene. The unit is one decimetre. Geometry and materials are generated locally.
- `models/path.mjs` defines the reversible camera curve. The projected wallpaper covers the frame by 61.3% of travel. The camera crosses the glass plane at 69%. The two views share a texture and fragment shader in `models/glass.js`. `models/gallery.js` places four diagrams in the space behind the display.
- `lake.js` draws the optional pixel lake at up to 15 fps. The XP wallpaper uses a still texture. Motion and power preferences, page visibility and the current section determine when it animates.
- `projects.js` contains the stories, evidence links and illustrated previews. `case-demos.js` and `case-demos.css` contain the four local simulations.
- `chapters/articles.mjs` draws each study’s illustration and builds the HTML from `projects.js`. `chapters/reader.css` styles both reading modes.
- `chapters/operations.mjs` contains the evidence, diagrams and exercise text. `operations.js` drives the simulated steps and conditional failures. `archive.html` and `archive.js` contain the storefront and route model.
- `lab/template.html` keeps each of the four scripts inside an inert template. `lab/lab.js` starts the selected module on demand. Each module gets an abort signal, a transcript and a related destination. The portable page embeds each script for offline access.
- `community/` provides the workshop, illustrated laptops, five linked roles and the guide. The guide download uses the same ordered steps shown on screen.
- `build.mjs` bundles the model code, embeds CSS, scripts, images, fonts and license notices. `preview.mjs` only serves the single-file export on loopback.

## Art and references

The hardware is a stylized reconstruction from Tamajit’s reference photographs. The supplied Phase 1 illustration in `assets/my-pc.png` serves as the fallback. Its original prompt is in `art-direction/my-pc.txt`. The portrait and journal photograph come from the earlier portfolio. Font and library licenses are under `licenses/`.

`assets/windows-xp.jpg` is the original image supplied for this portfolio. [Phase 3 in the plan](STEPS.md#phase-3) lists the source of each shortcut graphic and the editions chosen for this reconstruction. The four games are represented by information windows. Their software is not included.

[Moncy’s scroll sequence](https://github.com/MoncyDev/Portfolio-Website/blob/5dcb5446b65832a22abd0ef9dca08cd19089cacc/src/components/utils/GsapScroll.ts#L63-L131) informed the continuity of the subject. The [Figma demonstration](https://www.youtube.com/shorts/bvOQC-tJ0wI) at roughly 7–12 seconds informed the typography change around that subject. The portfolio uses its own imagery, code and navigation. No reference-site assets or scripts are included.

The [storefront source](https://github.com/modak-tamajit/Maa-Ambika-Sweets/tree/a09f5619c35b1eed2e61a9da606eeab41a0826ec/public/hero) supplied original frames 1, 125 and 250. The [Monsoon Map model](https://github.com/modak-tamajit/MonsoonMap/blob/b43d2a45f75a1b1e4b2921079553c7f8f439ec82/MonsoonMap/FloodDrill.swift) supplied six fictional edges and two closure conditions. The project notes credit AI-assisted prototyping. The diagram and JavaScript here are a local teaching example.

## Scope

The review build is local and marked noindex. It includes a homepage and four technical case studies. The demos illustrate selected mechanics. They do not run the native projects. The N.E.X.U.X case study credits the original game concept, early build and interface work. New links use `#nexux`. Earlier `#nexus` bookmarks still open the case. Later recovery features are described at project level. Direct mail links hand off to the visitor’s mail application. There is no simulated delivery, server-side mailer or public deployment.

The complete working source lives in main. Frozen milestone copies live in phases/phase-N and must build independently. Keep future changes in main. See TESTING.md and help.md before reviewing.
