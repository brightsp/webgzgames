# Bug Defense: Garden Guardians (Level 1, HTML)

Open `index.html` in a browser. `dist/bug-defense.html` is the same game in one file; rebuild it with `python tools/build_single.py`. To play on a phone, serve this folder with `python -m http.server 8377` and open your PC's address on the same Wi-Fi.

## Controls
Tap a stone ring to plant, tap a plant to upgrade or sell, tap the path to move Leaf Knight. The round leaf button is Leaf Storm. On a keyboard, Space is Leaf Storm and Esc is pause.

## Where things live
| Folder | Contents |
|---|---|
| `js/data` | All tuning: towers, enemies, waves, hero, level. Edit numbers here only. |
| `js/systems` | Gameplay, with no drawing or page code |
| `js/core` | Renderer, animation, effects, audio, object pool, asset loading |
| `js/ui` | HUD, popups, screens |
| `tests` | `node tests/sim.js` (full playthroughs), `node tests/slots.js` (ring coverage), `ui-test.js` (in-page checklist), `shoot.js` (screenshots and frame timing) |
| `HANDOFF.md` | How to continue on another system |
| `art-src` | Reference image, raw art and Codex prompts |
| `tools` | Art slicing, path tracing, font and development-art builders |

## Rewarded video
`RewardedAdManager` takes a provider with `isReady(placement)` and `show(placement)`, which resolves to `true` when the reward is earned. `PlaceholderAdProvider` in `js/ui/Screens.js` is the test stand-in. Placements: `double_coins`, `revive`, `free_defender`, `restore_health`.

## Art status
| Asset | Source |
|---|---|
| Garden background, level 1 sheets of all four plants | Generated with Codex from the reference image |
| Level 3 plants | Recoloured, gold-edged versions of the generated sheets (temporary) |
| Bugs, Ant Queen, Leaf Knight, tunnel, Garden Heart, stone rings, effects, icons | Hand-drawn vector development art (temporary) |

New sheets use 4 columns; plants and bugs have 3 rows, the queen and hero have 4. `tools/pack_assets.py` uses a generated character sheet in place of the development one when both exist.
