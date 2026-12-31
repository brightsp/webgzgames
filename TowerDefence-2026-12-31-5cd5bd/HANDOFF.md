# Handoff: Bug Defense, Level 1 (HTML)

Stopped on 31 December 2026. Level 1 is complete and playable. What remains is final art for some characters. Unity was dropped at the owner's request: this is plain HTML and JavaScript.

## 1. Move to the other system
Copy this whole folder, including `art-src`. To only play, copy `dist/bug-defense.html` and open it.

For more work, install:
- Python 3 with `pip install pillow numpy scipy fonttools`
- Node 22 or newer, for the tests
- Codex CLI, signed in, for the remaining art

Run from the project folder: `python -m http.server 8377`, then open http://localhost:8377

## 2. What is finished
- Main menu, intro, 8 waves, Ant Queen, victory with stars, defeat, retry, pause, 2x speed
- 4 plants with 3 levels each, 9 stone rings, sell and upgrade popups
- Leaf Knight with Leaf Storm
- 4 rewarded video placeholders (test videos, no ad SDK)
- Layout from 16:9 to 19:6

Last test run: 51 of 51 UI checks passed on both builds, with no page errors. Simulated full games: a sensible build wins, a careless one loses.

Not tested: a real phone, and how the sound comes across to a listener.

## 3. What is left: art
| Sheet | Now | Next |
|---|---|---|
| Garden, four level 1 plants | Final, made with Codex | Nothing |
| ant, redant, cater, beetle, queen, hero | Temporary vector art | Generate, then pack |
| pea2, sun2, ice2, chomp2 (level 3 plants) | Temporary recolours | Generate, then pack |
| tunnel, heart, platform | Temporary vector art | Generate; `tools/pack_assets.py` does not import these three yet, so add that step |
| Effects and icons | Temporary vector art | Optional, no job queued |

Codex stopped at its image limit after 6 images, so expect to need several sessions. The prompts are in `art-src/jobs.json`.

1. `python tools/generate_art.py art-src/jobs.json` makes missing sheets. Rerun it after each limit reset; finished sheets are skipped.
2. Look at each new file in `art-src/raw`. Delete any with wrong poses or merged frames and rerun.
3. `python tools/pack_assets.py art-src/raw art-src/dev` slices them into the game.
4. `python tools/build_single.py` rebuilds the one-file version.
5. Run the tests below.

## 4. Tests
- `node tests/sim.js`: full games without a screen. Expect defeat, defeat, celebrate, celebrate.
- `node tests/slots.js`: every ring is usable by every plant. No output line should say LOW.
- In the browser console: `(0,eval)(await (await fetch('tests/ui-test.js')).text()); (await uiTest()).join('\n')`
- `tests/shoot.js` takes screenshots, using Edge at its Windows path.

## 5. Level 1 guide
Start: 210 coins, 20 garden health, 12 seconds between waves. Starting early pays one coin per second left.

| Wave | Bugs | Unlocks | Good play |
|---|---|---|---|
| 1 | 8 Tiny Ants | Pea Shooter | Plant in the ring under the middle bend |
| 2 | 12 Tiny Ants | Sunflower Cannon | Add a Sunflower early for coins |
| 3 | 10 Tiny Ants, 5 Red Ants | Ice Flower | Slow the Red Ants |
| 4 | 8 Tiny Ants, 4 Red Ants, 3 Caterpillars | Chomper Plant | Put a Chomper in a valley ring |
| 5 | 10 Tiny Ants, 8 Red Ants, 5 Caterpillars | | Upgrade before adding more plants |
| 6 | 8 Tiny Ants, 5 Caterpillars, 4 Beetles | | Beetles ignore 35% of damage: use big hits |
| 7 | 12 Red Ants, 8 Caterpillars, 5 Beetles | | Save Leaf Storm for the crowd |
| 8 | Ant Queen, who summons ants | | Spread plants out: her scream stuns nearby ones |

Stars: 1 for finishing, 2 above 50% health, 3 above 80%.

To tune: `js/data/waves.js` (bugs and `toughness`), `enemies.js`, `towers.js`, `hero.js`, `level1.js`.

## 6. Prompt to continue with Claude Code
> Read HANDOFF.md and README.md. Level 1 of this HTML game is done. Continue from section 3: generate the remaining art with Codex CLI, pack it, rebuild, rerun every test and show me screenshots. Do not start Level 2.

## 7. Before release
"Pea Shooter" and "Chomper" are also plant names in Plants vs. Zombies. Consider renaming them in `js/data/towers.js`.
