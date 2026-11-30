# Special rooms — Museum institutions

One or two optional special leaf rooms may appear per floor, subject to available positions attached to a combat room at depth >= 2. No special room contains a relic. Existing treasure, shop and secret rules remain intact.

- **The Lost & Found**: exchange one key for two bombs, or one bomb for one key. One transaction per room.
- **Conservation Lab**: restore up to two HP for three coins. No payment at full health. One transaction per room.
- **The Examination**: voluntary two-wave combat trial, activated with F at the station. Doors lock until completion. Two chapter-specific enemies first, three in the second wave. Five coins, a key and a heart on completion. No automatic entry damage or relic rewards.

All rooms have distinct door emblems, minimap colors and station art. State persists in the expedition save. The first implementation uses existing enemy types and room footprints. Future rooms can add unique events, rare archives, environmental puzzles, and chapter-exclusive challenges. Prices, spawn frequency and reward values are provisional.

## Second expansion

- Donation Box: donate one coin per interaction. At cumulative donations of 2, 5 and 9 receive a bomb, a key and a heart respectively. The machine stops after nine coins. Donations persist only within the current expedition, not across runs.
- Forgotten Shrine: voluntarily exchange two HP for two keys or three bombs, once. Requires at least three HP; cannot kill the player. No entry damage.
- Restricted Archive: optional hidden leaf attached to a deep combat room, with a 48% placement attempt per floor. If no eligible position exists it is omitted. One bombable wall; no map marker before opening. Contains five coins, a key and two bombs. No relics. Existing saves retain generated rooms.

## Third expansion

- Quarantine Chamber: voluntary single wave of two chapter-specific elite enemies, locks on activation; six coins, one key and two bombs after victory.
- Curator's Office: one of three deterministic events; two explicit alternatives (resource cost versus a smaller free reward). No hidden penalties or repeat claims.
- Preservation Vault: read the four-symbol sequence displayed above three stations (circle/square/triangle), interact in order; wrong input resets or restarts matching prefix, no resource loss. Three coins, a bomb and a key on completion. The sequence and progress are saved. No relics in these rooms. The vault is a simple combination puzzle; more elaborate physical puzzles are future work.
