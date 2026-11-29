# Oblivarium — Infantia (v0.1.0)

A top-down desktop-first action roguelike set in a museum of forgotten things.

[Play in your browser](https://rgcb01.github.io/oblivarium/)

Infantia is the first collection: three procedural floors, 60 relics, seven metamorphoses, four regular enemy types with elite variants and three distinct bosses. Each expedition starts without permanent stat bonuses. The archive and single active expedition are saved locally.

| Key | Action |
| --- | --- |
| WASD | Move |
| Arrows / mouse | Attack |
| E | Plant bomb |
| F | Interact, buy, open chest, descend |
| Esc | Pause |
| R | Open restart menu |

## Development

Node 22. Run `npm install`, `npm run dev`, `npm test`, and `npm run build`. `npm run balance` samples builds and routes; `npm run perf` exercises extreme projectile loads. After building, install Chromium with `npx playwright install chromium` and run `npm run smoke` to verify the production bundle in a real browser. GitHub Actions publishes only after tests, production audit, build and browser smoke pass.

See [release notes](docs/INFANTIA_RELEASE.md) for scope and limitations.
