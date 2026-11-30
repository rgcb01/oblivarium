# Floor progression — 0.1.2-rooms.6

Difficulty is chapter-local because Infantia and the Domestica preview start independently. A future continuous expedition will need a separate global depth curve.

| Policy | Floor 1 | Floor 2 | Floor 3 |
| --- | ---: | ---: | ---: |
| Main rooms (start, combat, boss) | 10–11 | 11–12 | 12–13 |
| Optional station attempts | 1–2 | 1–2 | 2–3 |
| Extra optional attempt | 25% | 65% | 35% |
| Restricted archive attempt | 32% | 48% | 65% |
| Corridor attempt | 65% | 65% | 80% |
| Initial spike trap attempt | 25% | 40% | 55% |
| Steam attempt beyond depth 1 | 45% | 60% | 70% |

The actual frequency depends on geometric availability. The first free treasure is placed on the closest eligible branch, two additional locked treasures are attempted, shops and puzzles remain optional, and the boss and guaranteed key remain reachable without keys or bombs. No relics outside treasures. Secret walls retain independent bomb-only access.

Weights are relative selection weights, not independent appearance probabilities. The floor policy file is authoritative. Quarantine is gated to floor 2+, Broken Exhibition to floor 3+, and both have deeper placement constraints; support stations favor earlier branches. Trial, shrine and vault require a combat parent at depth >=2. Every special combat is voluntary. Later floors favor elite and anomalous rooms; ordinary encounters scale through existing tier/elite rules and terrain. Low terrain load is favored at the entrance, and spike traps are removed in crowded rooms. First-floor entry attacks have a longer initial delay. Boss stats and relic drop quality odds are unchanged. No scaling based on the player's build.

The sampling test reports actual room counts and rates over 300 seeds per currently playable floor. It is a generation/structure benchmark, not a measured player win rate. Prices and resource payouts are still provisional. Existing saved layouts are preserved; new floor generation uses the updated policy.
