# First PC · Owner’s manual

The working folder is **`T:\Portfolio V2\main`**. All paths below start there. The folders in `T:\Portfolio V2\phases` are independent rollback copies.

**For a quick edit**, open [assets/site.json](assets/site.json) in Notepad or a code editor, save your changes, double-click [Refresh.cmd](Refresh.cmd) and open [First-PC.html](First-PC.html) again. If you are changing songs, start with [Your music](#your-music). You can read this entire guide in Notepad.

[Your music](#your-music) · [Settings](#settings) · [Pictures and résumé](#pictures-and-resume) · [Visitor controls](#visitor-controls) · [Page and file map](#page-and-file-map) · [3D desk](#editing-the-desk) · [Case studies](#editing-the-projects) · [Build and publish](#build-and-publish) · [Fix a problem](#fix-a-problem)

## Your music

### Add songs without writing code

1. Open [assets/music](assets/music/). Copy the recordings directly into this folder. Leave `README.txt` in place so the folder travels with the project.
2. Give each file a leading track number. Use `01 - Kishore Kumar - Song title.mp3`, replacing “Song title” with your actual song. The spaces on either side of each dash matter. A shorter `02 - Song title.mp3` uses the default artist from `music.artist`. The collection reads filenames, not embedded metadata.
3. Leave `"tracks": []` in the `music` section of `assets/site.json`. This scans the folder on each rebuild. Number 2 sorts before 10. Subfolders, cover art, hidden dot files and text notes are skipped.
4. Double-click **Refresh.cmd** in `main`. On first setup you need Node.js with npm and an internet connection to install the locked packages. The finished player works offline.
5. Reopen `First-PC.html`. Select **CD folder** to the left of the LG monitor. Check the first title and the order. Choose a song or close the folder and click the **Walkman** on the tray.

The lid lifts, the disc slides onto the spindle and the lid shuts. Sound starts from the beginning (reduced-motion preference skips the animation). Opening **Start → My Music**, or **My Documents → My Music** stays silent until you choose a track. Use the time slider or its arrow keys to seek. The buttons on either side of Play appear for two or more tracks. Playback advances through the list and stops at the end. Volume follows the device. Escape or the close button stops sound. Reloading resets the selection.

**Formats** include MP3, M4A, WAV, OGG, OPUS, AAC and FLAC. Browser support depends on the codec. MP3 is the easiest choice across devices. Changing a suffix does not convert a recording. Use an actual encoded file, free of playback restrictions.

### Change the song list or labels

To include only certain files, replace the empty `tracks` value with an array. For example, this is a complete replacement for the `music` object’s **value** after `"music":`. The sample filenames must exist before you build.

```json
{
  "title": "Dad’s Walkman",
  "caption": "My father had a silver Sony CD Walkman. I’d borrow it to listen to his music.",
  "artist": "Kishore Kumar",
  "demoWhenEmpty": true,
  "tracks": [
    { "file": "Disc 1.mp3", "title": "First song", "artist": "Kishore Kumar" },
    { "file": "Disc 2.mp3", "title": "Second song" }
  ]
}
```

- `file` is the exact filename, including the extension. Capitalisation matters on static hosts. Do not include `assets/music/` or a URL.
- List order wins. `title` and `artist` are optional overrides. To resume automatic discovery, set `tracks` back to `[]`.
- Removing a recording means moving it out of this folder, removing any manual entry and rebuilding. Stop and restart a running preview after changing filenames.
- With an empty collection, `demoWhenEmpty: true` uses **Rain at the Window**, the original instrumental in `assets/disc-demo.mp3`. No Kishore Kumar recordings are bundled. Set `"demoWhenEmpty": false` for a silent empty folder. An explicit list with a misspelled filename stops the build so you can fix the name.
- The site makes no video or music-provider requests and has no upload picker. The hosted player loads the selected local file when requested. **Anyone with a copy of the site can extract the bundled recordings.** Only distribute recordings you have permission to share. A personal collection should stay in a private working copy. Check the source folder, generated HTML, backups and `dist/assets` before publishing. A manual list controls the export, not access to files in a shared repository.

## Settings

Make a backup of [site.json](assets/site.json) outside the project. Use plain UTF-8 text with straight double quotes. Preserve braces and commas between entries. Avoid trailing commas and comments. `true` and `false` have no quotation marks. Change one group at a time and run **Refresh.cmd**. The settings file itself is used during the build.

| Field in `assets/site.json` | What changes |
| --- | --- |
| `profile.firstName`, `lastName` | Name in the hero, browser title, home label, photo credit, copyright line and the first name in the greeting subject. The drawn TM logo is separate. |
| `profile.role` | Professional label above the name and title metadata. |
| `profile.intro`, `highlight` | One continuous sentence on the homepage. The second part appears brighter. Keep the final punctuation in the highlight. |
| `profile.location`, `timezone` | Location and live clock. Use a named zone such as `Asia/Kolkata`. The XP clock shares this zone. |
| `profile.email`, `github`, `linkedin` | Direct links in the intro and contact section, email copy and draft destinations. Enter just the email address and full HTTPS profile URLs. Historical evidence links, DEV articles, and the résumé are edited separately. |
| `theme.base`, `white`, `soft` | Main background, high-contrast text and secondary text. Use six-digit hex such as `#05070a`. |
| `theme.accent`, `ice` | Warm highlight and cool accent. The XP skin, physical materials and project colours have separate palettes. Check focus outlines and small text on dark backgrounds after edits. |
| `desk.year`, `owner` | Memory date and XP account name. The date is separate from the live clock. |
| `desk.processor`, `memory`, `storage` | The rows in My Computer. The defaults are Intel Pentium, 2 GB RAM and 256 GB. These describe the family PC and never inspect a visitor’s device. |
| `desk.note` | Handwritten prompt over the monitor on wider displays. Use a short phrase. |
| `desk.wallpaper`, `desk.icons` | Wallpaper and four historical game images. Use the keys `maxpayne`, `igi`, `luxor` and `hitman`. |
| `images.portrait`, `journal` | Round portrait and the larger journal photograph. |
| `images.sweets` | Single still for Maa Ambika Sweets. The current image is frame 125. |
| `images.desk` | Static render for startup, data saving and devices without 3D. Use the matching camera composition. |
| `images.social`, `favicon` | Social preview image and browser icon. Check both the site and missing-page view. |
| `links.sweets`, `enquiry` | The **Visit website** and **Enquiry code** links. The first opens the live shop. The second opens its repository. |
| `music.title`, `caption`, `artist`, `demoWhenEmpty`, `tracks` | Player title, memory, fallback artist, demo switch and track list. |

<a id="pictures-and-resume"></a>
## Pictures and résumé

**Replace a picture** by copying the new file directly to `assets`. Use a simple filename with letters, digits, underscores, hyphens or dots and a lowercase `.jpg`, `.png`, `.webp`, `.ico` or `.svg` extension. Put only the filename in the corresponding setting. Prefer a fresh name, such as `portrait-2027.webp`, so the old image remains available while you check the change. Keep the correct format, especially for the favicon. Use trusted SVGs. After a content change update the nearby `alt` text in the template as well.

| Image | Editing tip |
| --- | --- |
| `windows-xp.jpg` | The supplied 1920 × 1080 wallpaper is cropped for the CRT. Keep the subject close to the centre. Inspect both the glass and the enlarged desktop. |
| `maxpayne.ico`, `igi.png`, `luxor.jpg`, `hitman.jpg` | Prefer a square image with a legible 32-pixel silhouette. The desktop supplies the little shortcut arrow. The original I.G.I. reference is in `art-direction/project-igi.png`. |
| `portrait.webp`, `off-campus.webp` | Use a square face crop and a landscape photo. Edit the description and credit in `chapters/paper.html`. |
| `ambika-125.jpg` | Check the image and alternative text in `chapters/archive.html`. Only one image is shown. |
| `desk.webp` | Keep the 1672 × 941 layout and empty glass. See [Editing the desk](#editing-the-desk) for the render tool. |
| `social.jpg`, `monogram.svg` | The 1200 × 630 preview is a standalone graphic. Update its description in `shell.html`. The in-page logo uses the `tm` SVG symbol in that same file. |

**Update the résumé** by editing [Resume.txt](Resume.txt) in the main folder. Save as plain UTF-8. Use short headings and blank lines so it reads well in Notepad and when downloaded. Review your phone number, email, dates, school information and any private links. This text is public when hosted. The original PDF is outside the project and stays untouched. Rebuild to update the embedded Notepad text, the menu download and `assets/Resume.txt` together. Test a search and open a fresh download. If you change the profile email in settings, update the résumé separately.

## Visitor controls

1. **Look around.** Select Rotate PC, then drag horizontally, use the on-screen arrows or press the left and right arrow keys. Choose Done, press Escape or scroll down to return. This control appears when 3D graphics are available.
2. **Try the desktop.** Click the **Tamajit** tile on the Windows XP login screen or any shortcut/Start button on the CRT screen to enlarge the desktop. My Computer lists the hardware. My Documents opens Explorer. Use My Projects for the four studies, or About.txt and Mail for the story and contact links. Start also offers a power control for the pictured PC. Select Wake computer to return.
3. **Enter the monitor.** Scroll slowly toward the display and keep going until Selected work appears. Scroll up to reverse. Explore work or the Work link takes you straight to the list.
4. **Open a case.** Hover or focus a project row to change the preview. Click the preview or choose a project by name. On touchscreens, tap a row directly.
5. **Move between studies.** Use Next project or Previous. Escape or the close button returns to the page. Direct links use `#forgeos`, `#echonav`, `#nexux` and `#extracta`. Earlier `#nexus` bookmarks also work.
6. **Try the workshop.** Open Community from the header. Predict when a partner can see the change, then swap roles. Nothing leaves the page.
7. **Read the Journal.** Choose Journal from `#journal` or the XP Start menu. Follow either article to read the full piece on DEV. External pages require internet access.
8. **Get in touch.** Choose Let’s talk or go directly to `#contact`. The email address, GitHub and LinkedIn are always available there. Choose a key for an opportunity, a community invitation, a collaboration or a hello. Move between keys with Tab, Up or Down. Home and End jump to the first and last topics. Enter opens an editable draft in your email app. You decide whether to send it.
9. **Use webmail.** Choose Copy beside the address. If copying is blocked, use Ctrl+C or Command+C on the selected address, or select it manually. Paste it into your preferred mail service.

### Programs and windows

Click any item on the CRT desktop (or **Start**) to enlarge the XP view, then select an icon or use Start. The small title bar belongs to the program. The outer close button closes the whole desktop. Minimize to return to the desktop. Each open session has its own taskbar button. Large screens support dragging the title bar and double-clicking it to maximize or restore the window. Start supports the arrow keys. In Explorer use Back and the green arrow to switch folders and List to change the layout. Escape backs out one layer. A page reload clears the session.

- **Paint**. Choose a brush or shape, select a colour, then drag on the white canvas. Try the tiny PC stamp. Right-click uses the secondary colour. With the canvas focused, use arrows to move, Shift for larger steps and Space to start and finish a stroke. Undo also restores a cleared canvas. Save PNG downloads a 640 × 400 image.
- **Resume.txt**. Use Find and Enter to locate a project, Word wrap for narrow screens and Save as .txt to keep a copy. The main menu also offers a résumé download without opening XP.
- **Minesweeper**. The first dig is safe. Numbers count neighbouring mines. Use Flag, right-click or F to mark them, then uncover every safe square. The robot restarts a game. Arrow keys move the selection. Choose the question mark for instructions.
- **Solitaire**. Draw one card at a time. Select a card or run and choose a highlighted destination. Descend in alternating colours, place kings in empty columns and build foundations from ace to king by suit. Use Hint, Undo and Rules whenever needed.

### The 2008 desktop

- Choose Max Payne, Project I.G.I., Luxor or Hitman from the desktop or Start. The Properties window tells you which edition is pictured and highlights a design detail. No game software launches.
- Select **My game · N.E.X.U.X** to open Tamajit’s computer-science detective game case study. Choose OK to return to the enlarged desktop. Escape closes a menu or Properties first, then the desktop.
- Choose **Start → Use pixel lake** to revisit the older wallpaper. Close the enlarged desktop and move over the water for ripples. **Start → Use XP wallpaper** restores the photograph. A fresh visit always begins with XP.

### What to try in each simulation

Use Story for the question and contribution, Try it for the working example and Evidence for the source, unresolved issue and next test. Reset restarts a simulation. The examples use sample data. EchoNav never asks for a camera, and the optional tones play only when requested.

- **ForgeOS** — Request eight units, free block A and try again. Adjacent gaps combine.
- **EchoNav** — Move the delay from one second to three. Switch the next detection to Still ahead and compare. A repeated category needs more than ten seconds.
- **N.E.X.U.X** — Start a round, drop its reply, wait a few seconds and reconnect. Both clocks use the original deadline. Pause, advance 30 seconds and resume. Only time spent paused extends the deadline. Selecting a new round starts a fresh example.
- **Extracta** — Raise combined confidence from 0.75 to 0.78. Change the category to General. Only enter fictional examples.

With reduced motion enabled in OS/browser settings, the page opens in its paused state while interactive examples still respond to input.

### DevOps, Lab and DevRel

- **DevOps** · Save the deadline, drop the reply and change the time offline. Recover progress to see the remaining time. In Restore drill, select the changed backup before validation. Try a fresh copy after the block. In Stress test, show both streams and inspect the evidence. These controls use synthetic state or recorded observations. No deployment or database action occurs.
- **Lab** · Type `projects` in the terminal or choose a command. The seven listed commands only read portfolio text. Unknown input returns help. Choose Deployment and fail a test, retry, or fail a health check and roll back. Select a component in Architecture to read its inputs and failure modes. Follow First contribution to the pull request and compare the two answers at each step. Reset and Transcript apply to the selected exercise.
- **DevRel** · Saving and committing are local. Choose Not yet for each, then Yes, visible after push. Swap roles and complete the second pass. Open the facilitator’s guide for a text copy. Select a numbered branch to open its evidence, or use the list directly.
- **Archive** · Open the shop or repository beneath the rasgulla photo. Switch Monsoon Map between Dry, Rising and Blocked. These show six minutes, eight minutes and no route.

Link directly to `#devops`, `#lab-terminal`, `#lab-deploy`, `#lab-architecture`, `#lab-contribution` or `#community`. Browser Back and Forward switch destinations. Reloading starts a new exercise.

## Page and file map

To change a sentence that is not a setting, open the file below and search for a few words from the screen. Prefer searching the source files before looking in generated exports. Rebuild after every change. Use [TESTING.md](TESTING.md) to find the matching check.

| Page or element | Where to edit | What to preserve |
| --- | --- | --- |
| Browser title, description, indexing, sharing | `shell.html`, `publish.mjs` | Keep the local copy private. The hosted canonical URL is added only with `SITE_ORIGIN`. |
| Navigation pill and contact link | `shell.html`, `site.css`, `finish.css` | Link targets must have matching section IDs. Update both the visible label and accessible name. The no-JS `<details class="plain-nav">` block retains the full set of routes. |
| Main title, introduction and buttons | `assets/site.json`, `shell.html`, `responsive.css` | Keep Explore work and My story accessible above the desk. Check the title and text beside the CD folder at tablet width. |
| Camera, scroll, rotating the PC, keyboard shortcuts, history | `interaction.js`, `models/path.mjs`, `phase2.css` | Preserve native scrolling, deep links, reduced motion, the fallback view and focus return. |
| Rain, lighting, glass, physical controls | `models/room.js`, `models/glass.js`, `models/runtime.js`, `site.css` | Verify bright and dark screen states, switch placement and close camera view. |
| XP icons, Start, avatar, taskbar, Properties | `shell.html`, `desktop.js`, `desktop.css`, `apps/xp.css` | The enlarged desktop copies the monitor controls. Change the original. The `desktopEntries` object supplies the game edition, notes and machine story. |
| Explorer, task switching and window title bars | `apps/window.html`, `apps/programs.html`, `apps/programs.js`, `apps/programs.css`, `apps/xp.css` | The five program sessions share one foreground frame. The title, taskbar button and close action must agree. Explorer reads the four projects from `projects.js`. |
| Paint, Minesweeper and Solitaire | `apps/paint.js`, `apps/mines.js`, `apps/solitaire.js` and their matching CSS files | Each program has its own `.test.mjs`. Keep touch and keyboard controls usable. |
| Animated lake | `lake.js` and `desktop.js` | XP is the default. The optional wallpaper pauses offscreen and with reduced motion. |
| Music and CD folder | `apps/music.html`, `apps/music.css`, `apps/music.js`, `library.mjs` | The markup contains a tracks slot. The build creates each row. The CSS animations and the 1300 ms insertion timer in JS should stay in sync. |
| Selected work and the four studies | `projects.js`, `shell.html`, `chapters/articles.mjs`, `chapters/reader.css`, `case-demos.js`, `case-demos.css` | The project order controls previews and simulations. See the project instructions below. |
| Shop and map | `chapters/archive.html`, `chapters/archive.css`, `chapters/archive.js` | The map’s six road paths are reused by the route and closure highlights. Retain route IDs, labels, travel times and the text status. |
| DevOps and infrastructure | `chapters/operations.mjs`, `operations.js` and `operations.css` in `chapters` | Change scenarios, evidence and risks in the generator. Keep the client’s timer, validation and output controls consistent. Distinguish the two simulations from the recorded test. |
| Lab | `lab/template.html`, `lab/lab.css`, `lab/lab.js`, `lab/terminal.js`, `lab/deploy.js`, `lab/architecture.js`, `lab/contribution.js` | The shell loads one exercise at a time. The terminal accepts predefined commands. Keep Reset, transcripts and the local-only behaviour. |
| About, quote, education and Journal | `chapters/paper.html`, `chapters/paper.css` | The first paragraph describes the drawer. Check captions, DEV article dates, headlines and outgoing links separately. |
| DevRel, workshop and contribution evidence | `community/template.html`, `community/community.js`, `community/community.css` | Update the role, dates, evidence and facilitator text together. Attribute numbers to their source. |
| Contact, keyboard, subjects, cable and copy button | `chapters/contact.html`, `chapters/contact.js`, `chapters/contact.css` | The four keys are direct email links. The displayed address and two profile links stay usable without JavaScript. |
| Fonts, colours, spacing and breakpoints | `assets/site.json`, `site.css`, `phase2.css`, `responsive.css`, `finish.css`, `chapters/phase4.css` | The shell shows stylesheet order. Later rules can override earlier ones. Keep local font files and their licences in `licenses`. |
| Missing page and hosting | `404.html`, `publish.mjs`, `vercel.json`, `netlify.toml`, `.github/workflows/pages.yml` | Test both root hosting and a project subpath. Keep the workflow inside the repository’s hidden `.github` folder. |

**Change a contact subject** by finding `?subject=` in `chapters/contact.html`. Change the words after the equals sign and the key label together. Write spaces as `%20` and an ampersand as `%26`. The final greeting takes the first name from settings. Confirm the draft fields without sending anything. Update the expected subject in `phase5.test.mjs` when intentionally changing the subject.

## Editing the desk

The WebGL desk is generated from small parts. The same hardware appears in the lightweight WebP render. The controls are HTML, positioned over the model so a keyboard or screen reader can use them.

1. For a visual change, open `models/monitor.js` for the LG, `models/tower.js` for the Beetel, `models/room.js` for the window, desk, side shelf and tray, or `models/peripherals.js` for the keyboard, mouse and cables. Search for `board(` to find the shelf sizes. World units are decimetres. Positive X points right, positive Y up and positive Z towards the front of the desk. The tabletop is at Y 0. The pull-out shelf sits at Y −0.70.
2. For the Walkman, edit `deck.position.set` in `models/player.js`. For the CD case, start in `models/wallet.js`. Each returns a centre and radius. `projections` in `models/runtime.js` moves the actual buttons over them as the camera moves. Check the mouse, disc player and tray lip for intersections.
3. To change framing, locate `cameraPose` in `models/path.mjs`. The initial distance and centre have separate phone and desktop values. Keep the glass-filling and handoff positions intact unless you also check the camera tests. Rebuild and use **Rotate PC** to inspect clearance.
4. Regenerate the flat image after a geometry or lighting change. Run `node preview.mjs 4908 models/still.html` and visit [the local render tool](http://127.0.0.1:4908/) in a WebGL 2 browser. Save the generated WebP and use it for `images.desk`. The blank display is intentional. Copy the new file to `assets`, then stop the render preview with Ctrl+C and rebuild.
5. If you moved the camera or hardware, the render helper prints reference pixel positions. Divide X and width by 1672 and Y by 941, then multiply by 100. Update the percentages on `.wallet-hit` and `.walkman-hit` in `apps/music.css` and `.monitor` and `.tower` in `site.css`. The glass uses the printed matrix in `compatibilityView` in `interaction.js`, with X and Y terms scaled by `k`. Update the initial screen crop in `finish.css` if the glass moved.
6. Test clicks at the monitor, the two power buttons and the Walkman player on desktop and mobile widths. Changing only songs, text or the XP wallpaper never requires rendering the room.

## Editing the projects

- Edit the `studies` array in [projects.js](projects.js). For each entry, keep `id` stable. Update `title`, `label`, `stack`, `question`, `role`, `mechanism`, `limits` and `evidence`. Use the actual scope of the work. Include one failure, a source and the next check. For shared work, say which part you built. Do not add access links to private material.
- Check the matching visible row and technology caption in `shell.html`. The generated article, the XP Explorer list and the reader use the shared content. Keep the case URL and related links consistent. The route `#nexux` belongs to the detective game. The older `#nexus` URL still works.
- The function `illustration` in `projects.js` makes the static artwork and small case graphics. Style these in `static-art.css` and `chapters/reader.css`. The 3D models are in `models/objects.js`. `models/gallery.js` associates them with the four cases. Their order is the ForgeOS laptop, the EchoNav phone, the N.E.X.U.X case file and the Extracta assignment.
- To change an experiment, edit `case-demos.js`, the labels in `chapters/articles.mjs` where applicable and the matching test in `case-walkthroughs.test.mjs`. Recheck its Reset button, Exit and Back. Close the case during a timer or sound to check cleanup.
- Adding a fifth case requires a new row, model, fallback artwork, simulation, any fixed counters or index mappings and tests. For a smaller project, an entry in `chapters/archive.html` usually needs fewer changes.

## Build and publish

A copy of `First-PC.html` already runs by itself. Use a modern browser. To rebuild manually, open PowerShell in `main` with Node.js 22 or later and npm. Run the first command on a fresh copy or after dependency changes.

```powershell
npm ci --include=dev
npm run build
npm test
node preview.mjs 4995
```

Open [the site](http://127.0.0.1:4995/) and [the portable copy](http://127.0.0.1:4995/First-PC.html). Stop with Ctrl+C. **Refresh.cmd** installs missing packages and builds. It does not publish or run the tests. A local preview reads the song and file list at startup, so close and restart it after a set of files changes.

| Generated item | Purpose |
| --- | --- |
| `index.html` | Complete page with separate asset references. Keep its scripts, styles and images alongside it. |
| `scene.min.js` | Generated 3D code. Make changes inside `models`. |
| `First-PC.html` | One offline file with embedded images, fonts, scripts, résumé and selected recordings. Each 3 MB of music adds roughly 4 MB to the file. Keep a small selection for sharing. |
| `assets/Resume.txt` | Generated copy of the main résumé. |
| `dist/` | Public website. Upload the contents with `index.html` at the host root. Files in this folder are generated on every build. |

[HOSTING.md](HOSTING.md) covers Vercel, Netlify and GitHub Pages, including the project path and custom domain. For a normal repository build use the contents of `main` at the repository root. The GitHub Pages workflow is manual. The review build has `noindex`, which does not protect private data. Check the published file list first. The static site needs no keys, server login or database. External articles and evidence links still need a connection.

**Rollback** by opening an earlier snapshot’s `First-PC.html`. To resume editing that version, copy the snapshot to a fresh working folder and run the four commands above. Preserve your current `main`, any recordings and earlier snapshots separately. For a new milestone, follow [STEPS.md](STEPS.md).

## Fix a problem

| Symptom | What to do |
| --- | --- |
| An edit disappeared | Reapply it to the source listed in the file map. Rebuild, reopen the correct file and refresh the browser. Editing `index.html` or `dist` directly will be overwritten. |
| JSON error | Check the last change, commas, braces and straight quotes. Restore your backup if needed. The first error shown by Refresh usually points to the right field. |
| Missing music or the demo still plays | Check the file extension, folder depth, manual list and case. Rebuild, restart the preview and reopen the latest export. Keep the folder itself even when empty. |
| Cannot read a disc | Try a known playable MP3. Check that playback is allowed in the tab and press Play. If it works locally but fails when hosted, look for the exact filename in `dist/assets/music`. |
| Unexpected output file | Keep the original. Inspect `dist` for unrelated material. Rename that output folder as a backup, then build again in a clean directory. |
| Empty desktop or image | Confirm that the referenced file exists under `assets`, that the extension is supported and that the browser has scripting enabled for interactive controls. Use the single-file copy to rule out missing companion files. |
| No rotation or camera travel | Check WebGL 2 support and OS reduced-motion settings. A browser without WebGL 2 keeps the rendered desk. All project links and contact methods remain available. |
| A section does not open from a URL | Use a hash such as `/#echonav` or `/repo-name/#echonav`. Check both the link and section ID. Review the base path in the hosting guide for nested 404 pages. |
| A fresh install fails | Check Node and npm availability, internet access and the first installation error. Use `npm ci --include=dev` from the folder with `package-lock.json`. Avoid copying installed packages from a different OS. |

The [verification guide](TESTING.md) lists release checks. The [change history](CHANGELOG.md) records why older copies may look different.
