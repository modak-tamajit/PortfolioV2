# Phase 8 verification

Run `npm ci --include=dev`, `npm run build`, `npm test`, then `node preview.mjs 4995` in this folder. Open [the regular preview](http://127.0.0.1:4995/) and [the portable export](http://127.0.0.1:4995/First-PC.html). The first serves the generated `index.html` beside its assets. Rebuild after editing the templates.

## Automated coverage

The suite has 82 checks, using Node, small DOM fixtures and controlled clocks. It requires no network service after dependency installation.

| Suite | Checks | Scope |
| --- | --- | --- |
| site.test.mjs | 11 | Navigation, content, contact, four simulations, motion and power, XP graphics, canonical game name, reversible camera and projection geometry, portable bundle |
| case-walkthroughs.test.mjs | 7 | Free-list order and merging, cooldown and forget boundaries, opt-in sound cleanup, pause and recovery, expiry, classification and threshold overrides |
| phase4.test.mjs | 8 | Generated articles, dormant Lab scripts, embedded images, road closures, variable offline time, changed backup and diagnostic replay |
| lab/lab.test.mjs | 4 | Terminal allowlist, clean run, retry and rollback, architecture selection, contribution choices and cleanup |
| community/community.test.mjs | 3 | Predictions, swapping roles, evidence navigation and offline guide |
| desktop.test.mjs | 5 | Desktop launcher, focus restoration, Escape, Start, wallpaper, wake controls, system specs, Explorer, music, cleanup and task switching |
| release.test.mjs | 3 | Local preview, audio byte ranges, public assets, missing routes, private files and standalone export |
| phase5.test.mjs | 7 | Direct contact, topic links, no-script navigation, deferred scene, clipboard success and fallback, arrow keys and cable |
| apps/paint.test.mjs | 4 | Drawing, bounded history, flood fill, sampling, PC stamp, keyboard, PNG export request |
| apps/mines.test.mjs | 5 | Safe openings at both densities, flagging, flood fill, chording, clock, loss and win |
| apps/solitaire.test.mjs | 5 | Deal integrity, draw, recycle, undo, moves, foundations, hints and win |
| apps/programs.test.mjs | 4 | Music discovery, escaping and order, local audio bytes, settings, offline programs and résumé parity |
| apps/music.test.mjs | 8 | Silent browsing, track changes, muted insertion, rewind, seeking, pause, motion preferences, blocked playback, empty state, close and short clips |
| publish.test.mjs | 4 | Site root, repository path, case-sensitive filenames, 404, unexpected files and host settings |

The original camera tests sample 1,001 travel positions across five aspect ratios. The build test regenerates the portable file under a temporary name. These are portfolio tests. Original project results have their own scope and date in the articles.

## Browser checks for future changes

Use [the editing and visitor guide](help.md) to find each control. Try a desktop width, 1024 × 768, 390 × 844 and a narrow 320-pixel layout. Where available, repeat with WebGL disabled and with the device reduced-motion preference enabled.

1. Check both directions through the XP screen. Ensure the keyboard and mouse sit in the tray, and the Walkman clears the tower. Check the power switches, Rotate PC, Escape and direct work link.
2. Check the five XP programs. Minimize two and return to the right one from the taskbar. Try Start with arrows and Explorer with Back and List. Open My Computer and verify the Pentium, memory and storage. Inspect I.G.I. Properties and the link to the detective game. Choose Resume.txt and compare a saved copy with the source. Draw and undo in Paint.
3. Open the red folder and My Music. Both should be quiet. Choose a track, close while loading, then try the Walkman itself. Confirm advancing time, seeking and pause. Check the empty folder with both values of demoWhenEmpty. Test a second recording, closing during insertion and a damaged file on a disposable copy. Use only recordings cleared for testing. Never ship the fixtures.
4. Open all four cases by URL and from the gallery. Check Story, Try it, Evidence, browser Back, Next and Escape. Inspect the laptop, Android phone, file and watch, and lab report at regular and reduced motion. With scripting disabled confirm the static articles and direct contact links remain accessible.
5. Check one shop image and two destinations. Follow Dry → Rising → Blocked → Dry. Expect six minutes, eight minutes, no route and six minutes. Check both the marker shapes and the text status.
6. In DevOps compare two outage durations, block a changed backup and retry with a fresh copy, then inspect the recorded run’s stdout and diagnostics. Use the evidence drawer and the related case link.
7. In the Lab try an unknown command, a failed test, a rollback, an architecture node and a first contribution. In Community swap both workshop roles and read the evidence. In Contact use Tab, arrows, Home and End. Test copying with and without clipboard access. Check the draft URLs without sending mail.

## Phase 8 checks performed

- Rebuilt on Windows with Node.js 26.7.0. All **82 automated checks** passed (0 failures). The hosted output in `dist/` includes **65 files**. `First-PC.html` is **3,397,525 bytes** with the single demo instrumental (under the 3 MB non-audio budget).
- Re-rendered `assets/desk.webp` (1672 × 941, **133,804 bytes**) and `assets/walkman.webp` (**27,308 bytes**) from `models/still.html` with the CD wallet retired and updated `.walkman-hit` coordinates to match (`88.43%`, `73.67%`, width `9.39%`). Verified printed CRT `matrix3d` matches `interaction.js`.
- Verified live WebGL rendering, Walkman modal (`#music`), EchoNav real-photo case reader, DevOps two-sided timeline (`Lost reply`) and split stdout/stderr ledger (`Stress test`), and Monsoon Map in headless Chrome across `1366×768`, `1024×768`, `390×844`, and `320×640` with **0 console errors**, **0 uncaught exceptions**, and **no horizontal overflow**.
- Remaining limits: third-party artwork permissions (XP wallpaper, game icons, and `assets/echonav-street.jpg` source attribution), production origin, LinkedIn availability, real-device hardware testing, and hosted Core Web Vitals remain to be confirmed before any public release. No mail provider is configured and no messages are sent.

## Phase 7 checks performed

- Rebuilt on Windows with Node.js 26.7.0. All 78 automated checks passed. The hosted output includes 63 files in the stock configuration. The standalone page is about 3.28 MB with a single demo instrumental. The non-audio size budget is checked separately.
- Reviewed the 3D desk at 1366 × 768, 1024 × 768, 390 × 844 and 320 × 568. Fixed tablet overlap and regenerated the 137,254-byte fallback from the same scene. Rechecked the tablet layout and the 390 × 844 static desk. Opened My Computer, Start, My Documents, My Music and My Projects. Verified that Escape returns from the music panel to Explorer.
- Confirmed the Walkman’s load animation, elapsed time and pause. Reviewed all four WebGL project objects, the static ForgeOS preview and EchoNav reader, the Rising and Blocked map states, and a changed backup refusing to restore. The store and repository both responded successfully during the review.
- In a separate copy, changed the name, email, colour and portrait and added two copies of the supplied instrumental under different filenames containing spaces, an ampersand and a number sign. All 78 checks passed. Confirmed the generated demo copy was removed from the hosted folder. Tested numbered order, track changes during loading, playback, pause, seeking, previous track and closing. The embedded version played immediately with motion paused. The test filenames and temporary settings are excluded from the release.

## Independent copy

Extract the source archive outside the project tree. Run the four setup commands there. Compare `scene.min.js`, `index.html` and `First-PC.html` against the frozen copies. Start the isolated preview, enter a project and navigate to the Lab. Earlier phase folders stay unchanged.

## Limits

Viewport checks are browser emulation. Physical Android and Apple devices, additional engines, full assistive-technology testing, OS motion preferences, audible cue quality, clipboard permissions, mail delivery and live deployment require separate checks. No actual event database, native app or live pipeline is driven by this portfolio. Check external links and artwork rights again before publication.
