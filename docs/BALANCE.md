# Infantia balance benchmark

Run `npm run balance` to produce a reproducible JSON report. This uses 1,000 expedition seeds (three floors each), 3,000 independently sampled builds with 1–9 relics, 120 floor-end projectile simulations and 120 single-item projectile simulations at 100 and 220 px.

The exploration policy clears every combat room, solves puzzles, collects available drops, reserves keys for treasures and purchases a key if needed. Secret rooms are omitted. It does not simulate survival, time spent exploring, or damage taken. Healing is available HP, not HP actually recovered. Coin/key/bomb figures are remaining resources after the modeled expenditures. Chest rewards count only if the policy opens them.

The combat benchmark runs the real projectile simulation at 60 Hz for six seconds against a stationary, effectively infinite-health boss dummy in an empty arena. Estimated boss/room seconds are HP divided by measured damage rate, not actual clear times. They exclude dodge downtime, enemy motion, multiple-target synergies and hazards. The separate analytic forward-DPS model is a geometric estimate, not a measured rate. Do not infer actual win rates from this benchmark.

The aim is to retain a weak starting build, non-negative relic bonuses and rare high-power synergies. Adjust stats only after inspecting distributions and test results; confirm the final game with manual play.
