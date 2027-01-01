# Tamajit Modak · First PC · Phase 8

Scroll through an LG 700E monitor into four interactive case studies, or choose **Explore work** to jump straight to them. The desk and project gallery use Three.js when available, with a pre-rendered fallback and full HTML reading path when WebGL or JavaScript is unavailable. See [the execution plan](STEPS.md) for design decisions, sources and release history.

## The 2008 desk

The CRT and Beetel tower fill the tabletop, while the keyboard, mouse and silver Sony CD Walkman sit on the pull-out tray below. Click the Windows XP login tile or any desktop item on the CRT screen to explore the Windows XP Luna desktop, inspect My Computer (Intel Pentium, 2 GB RAM, 256 GB storage), or open Paint, Resume.txt, Minesweeper and Solitaire. Open **My Documents → My Projects** in Explorer for case studies. Minimized apps keep their session on the taskbar until you reload or leave. The four period game shortcuts open Properties windows linking to **N.E.X.U.X**.

Select **Dad’s Walkman** on the pull-out tray—or **Start → My Music** to browse silently—to open the silver Sony CD Walkman D-FJ210. It uses the 3D hinge, tray, spindle and disc model (`window.createWalkman`) with a static `assets/walkman.webp` fallback, live LCD readout, `Open lid → Seat disc → Play` sequence, seeking and Previous/Next controls. Closing stops playback cleanly.

## A short tour

- **Work**: Four numbered studies with **Story**, **Try it** and **Evidence** jumps, matching 3D, flat gallery and offline article artwork, and clear simulation/reconstruction labels. EchoNav uses a real street frame (`assets/echonav-frame.webp`) with an illustrative detection box overlay.
- **Also on my desk**: Frame 125 of **Maa Ambika Sweets** (live site + enquiry code) and **Monsoon Map**, a fictional flood drill (`Dry` 6 min, `Rising` 8 min, `Blocked` no route) with interactive route-time inspection.
- **DevOps**: An editorial evidence console separating two **Simulations** (two-sided client/server timeline for **Lost reply**, 4-step integrity pipeline for **Restore drill**) from one **Recorded run** (split `stdout`/`stderr` ledger for ForgeOS).
- **Lab**: On-demand local terminal, deployment simulation, architecture explorer and first-contribution walkthrough.
- **Community**: Reworked *Pass the keyboard* exercise contrasting local laptop edits with shared GitHub changes, a downloadable facilitator guide and five linked community notes.
- **About, Journal & Contact**: Personal story, two linked DEV essays, direct email/GitHub/LinkedIn links, clipboard copy feedback and four topic-specific email keys that open editable drafts with subjects and CRLF bodies.

Read [the visitor and editing guide](help.md) for controls and [the verification notes](TESTING.md) for test coverage and release limits.

## Open or build

Double-click `First-PC.html` for the offline site, or serve `index.html` beside its assets. To develop from source, use Node.js 22+ and npm from this directory:

```sh
npm ci --include=dev
npm run build
npm test
node preview.mjs
```

Open [the preview](http://127.0.0.1:4895/) (`Ctrl+C` to stop). `npm start` rebuilds before serving, and `node preview.mjs 4995 First-PC.html` serves the portable export. `npm run build` generates `scene.min.js`, `index.html`, `First-PC.html`, `assets/Resume.txt` and `dist/`. See [Hosting](HOSTING.md) for GitHub Pages, Vercel and Netlify setup—all three install dependencies, run `npm run build` and deploy `dist/`.

To re-render `assets/desk.webp` and `assets/walkman.webp` after 3D changes, run `npm run build`, start `node preview.mjs 4908 models/still.html`, save both images, and match the printed hit coordinates in `interaction.js` and `apps/music.css`.

## Repository hygiene (`.gitignore`)

Files generated at build time (`node_modules/`, `dist/`, `index.html`, `First-PC.html`, `scene.min.js`, `assets/Resume.txt`), personal audio files under `assets/music/` (keeping `README.txt`), unreferenced local working images (`assets/atlas-night.webp`, `assets/echonav-street.jpg`), `IMPLEMENTATION.md`, environment/hosting state, logs and OS/editor temp files are ignored so only clean source files are pushed.

## Customize the site

Edit `assets/site.json` for profile details, email drafts, hardware specs, colours, wallpaper, icons, photos, storefront links and music options. Edit root `Resume.txt` for the résumé. Run **Refresh.cmd** on Windows or `npm run build` after changes—never edit generated outputs by hand.

Place recordings in `assets/music/` (e.g. `01 - Artist - Title.mp3`) to build a local playlist. With `music.tracks` empty, every supported file in the folder is included; when empty and `demoWhenEmpty` is `true`, the player uses the original instrumental *Rain at the Window*. Check `assets/music/` before sharing or publishing—included recordings are embedded in `First-PC.html` and copied into `dist/`.

## Source guide

- `shell.html`, `site.css`, `responsive.css`, `phase2.css`, `finish.css`, `static-art.css`: Semantic layout, typography, sticky scene, controls, navigation and static artwork styling.
- `desktop.js`, `desktop.css`, `apps/`: Windows XP Luna desktop, Explorer, Start menu, Paint, Resume.txt, Minesweeper, Solitaire, Walkman (`apps/music.*`) and styles (`apps/xp.css`, `apps/programs.*`).
- `library.mjs`, `assets/site.json`: Settings validation, email draft formatting and local playlist generation.
- `interaction.js`, `lake.js`: Scroll-driven travel, focus/history management, lazy 3D loading and optional animated pixel lake.
- `models/`: `runtime.js`, `room.js`, `monitor.js`, `tower.js`, `peripherals.js`, `player.js`, `path.mjs`, `glass.js`, `gallery.js`, `objects.js` and `still.html`. (The retired CD wallet module has been removed.)
- `projects.js`, `case-demos.*`, `chapters/`: Case register, interactive walkthroughs, article generator (`articles.mjs`), reader (`reader.css`), Monsoon Map + storefront (`archive.*`), DevOps evidence console (`operations.*`), About/Journal (`paper.*`) and Contact (`contact.*`).
- `lab/`, `community/`: On-demand engineering experiments, paired Git workshop and community records.
- `build.mjs`, `publish.mjs`, `preview.mjs`: Bundling, static `dist/` staging and loopback preview server (with `404.html`).

## Art and references

The hardware is a stylized reconstruction from Tamajit’s reference photographs. `assets/desk.webp` (1672 × 941, 133,804 bytes) and `assets/walkman.webp` (27,308 bytes) are rendered directly from the 3D scene via `models/still.html`. The earlier Phase 1 illustration is kept in `assets/my-pc.png` (prompt in `art-direction/my-pc.txt`). Font and library notices live under `licenses/`.

`assets/windows-xp.jpg` is the supplied XP wallpaper; `art-direction/project-igi.png` preserves the supplied Project I.G.I. icon (displayed via `assets/igi.png`). [Phase 3 in the plan](STEPS.md#phase-3) lists shortcut sources. `assets/echonav-frame.webp` is cropped from `assets/echonav-street.jpg` for the EchoNav phone preview. Max Payne, Project I.G.I., Luxor and Hitman open informational Properties windows only; their software is not included.

[Maa Ambika Sweets](https://www.maaambikasweets.live/) uses frame 125 from the storefront sequence and links to its repository. **Monsoon Map** uses six fictional roads from [MonsoonMap](https://github.com/modak-tamajit/MonsoonMap/blob/b43d2a45f75a1b1e4b2921079553c7f8f439ec82/MonsoonMap/FloodDrill.swift) as an AI-assisted learning prototype run locally in the browser.

Scroll continuity and typography cues drew from [Moncy’s scroll sequence](https://github.com/MoncyDev/Portfolio-Website/blob/5dcb5446b65832a22abd0ef9dca08cd19089cacc/src/components/utils/GsapScroll.ts#L63-L131) and the [Figma demonstration](https://www.youtube.com/shorts/bvOQC-tJ0wI); no reference-site assets or scripts are included.

## Scope

The web résumé adapts Tamajit’s supplied two-page PDF (excluding the phone number, school entry and source PDF). The review build is local and marked `noindex`. All simulations and reconstructions are labeled and run in the browser; direct mail links hand off to the visitor’s mail app with no backend mailer.

Confirm third-party artwork permissions (including XP wallpaper, game icons and `echonav-street.jpg` attribution), production origin and indexing before any public launch. See [the release checklist](STEPS.md#phase-5) and [verification notes](TESTING.md). Frozen milestone copies live in `phases/phase-N/`; keep active development in `main/`.
