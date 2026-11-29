# Infantia — 0.1.0

## Scope

- Three distinct seeded floors, 60 relics (S/A/B/C, no intended negative modifiers), seven metamorphoses.
- Four regular enemies, elite variants, Nursery Warden, Clockwork King and Last Friend.
- Treasure rooms, shops, secrets, puzzles, consumables, chests, bombs, obstacles and traps.
- Save/continue, local discovery archive, original procedural audio, contextual tutorial, contrast and motion/effect settings.
- Cached static geometry, bounded projectile counts and automatic visual detail reductions.

## Validation

The deployment pipeline runs automated unit/integration tests, a 1,000-expedition balance benchmark, a 600-tick projectile stress test, an npm production dependency audit, a TypeScript/Vite build, and a Chromium smoke test. The browser test uses real menu inputs, movement, save-and-return, reload and resume, a combat-room doorway, and descent/victory via prepared saved checkpoints. Checkpoints deliberately skip boss fighting, so this is not evidence of a full playthrough or verified win rate.

## Manual acceptance checklist (pending)

- Complete at least three fresh expeditions without injected checkpoints, including one with mouse and one with keyboard shooting.
- Verify all bosses' warnings, collisions, recovery, damage feedback, and fairness; test close-range versus ranged builds.
- Check the archive, relic inspection, shop prices, locked and reinforced chests, secret discovery, puzzle solution, and full-inventory visual layering.
- Save/continue in every floor and during an active boss pattern; verify browser reload and save replacement.
- Check reduced motion, high contrast, low effects and audio settings on desktop browsers.
- Measure actual browser frame times and memory on representative hardware, especially extreme builds.
- Mobile support, complete screen-reader support, cloud sync, alternate chapters and comprehensive manual playtesting are out of scope for this release.

## Next collection

Domestica is the next chapter; do not begin until the first release's manual feedback is reviewed.
