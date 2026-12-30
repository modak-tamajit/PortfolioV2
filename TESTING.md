# Phase 4 verification

Run `npm ci`, `npm run build`, `npm test`, then `node preview.mjs 4995` in this folder. Open [the portable preview](http://127.0.0.1:4995/). For the unbundled path, open the generated `index.html` beside its files. Rebuild after editing the templates.

## Automated coverage

The suite has 31 checks, using Node, small DOM fixtures and controlled clocks. It requires no network service after dependency installation.

| Suite | Checks | Scope |
| --- | --- | --- |
| site.test.mjs | 11 | Navigation, content, contact, four simulations, motion and power, XP graphics, canonical game name, reversible camera and projection geometry, portable bundle |
| case-walkthroughs.test.mjs | 7 | Free-list order and merging, cooldown and forget boundaries, opt-in sound cleanup, pause and recovery, expiry, classification and threshold overrides |
| phase4.test.mjs | 6 | Generated articles, dormant Lab scripts, embedded images, road closures, variable offline time, changed backup and diagnostic replay |
| lab/lab.test.mjs | 4 | Terminal allowlist, clean run, retry and rollback, architecture selection, contribution choices and cleanup |
| community/community.test.mjs | 3 | Predictions, swapping roles, evidence navigation and offline guide |

The original camera tests sample 1,001 travel positions across five aspect ratios. The build test regenerates the portable file under a temporary name. These are portfolio tests. Original project results have their own scope and date in the articles.

## Browser review

Use [the visitor guide](help.md) for the exact control sequence. Review desktop and narrow viewports, then repeat with motion paused. The review included the in-app browser, 1440 × 900, 1366 × 768, 1024 × 768, 768 × 1024, 390 × 844 and 320 × 670 layouts, a graphics-unavailable preview and a local preview that blocked JavaScript execution.

1. Check both directions through the XP screen, the boundary between the gallery and archive, the mobile menu and direct contact. Confirm all three storefront frames and both road closures. No horizontal page scrolling should be needed.
2. Exercise each case by URL and from the gallery. Check the three reader shortcuts, forward and reverse navigation, Escape and focus return. Check the heap before and after freeing A, the three-second cue, a dropped reply with pause and reconnect, and the score and category limits.
3. With scripting disabled, confirm `#forgeos`, `#echonav`, `#nexux` and `#extracta` open readable HTML. Each article must include role, explanation, evidence, limitation, next test and return link. Check the workshop text and contact address.
4. In DevOps compare a 30-second and 120-second outage, refuse a changed copy, restore a new backup, and compare standard output with diagnostics. Inspect the evidence drawer. Recorded observations stay separate from the simulated values.
5. In the Lab check unknown input, project links, build, test failure and retry, failed health check and rollback, connected architecture nodes, the four contribution steps, reset and transcript. Check Back, Forward and reload across experiment URLs.
6. In DevRel make both correct and incorrect predictions. Swap roles and confirm that only the push changes the remote view. Check the guide and contribution disclosures. The workshop must never send a command or a message.

## Independent copy

Extract the source archive outside the project tree. Run the four setup commands there. Compare `scene.min.js`, `index.html` and `First-PC.html` against the frozen copies. Start the isolated preview, enter a project and navigate to the Lab. Earlier phase folders stay unchanged.

## Limits

Viewport checks are browser emulation. Physical Android and Apple devices, additional engines, full assistive-technology testing, OS motion preferences, audible cue quality, clipboard permissions, mail delivery and live deployment require separate checks. No actual event database, native app or live pipeline is driven by this portfolio. Check external links and artwork rights again before publication.
