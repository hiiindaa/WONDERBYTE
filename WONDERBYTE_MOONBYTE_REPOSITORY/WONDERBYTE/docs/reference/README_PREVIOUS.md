# WONDERBYTE

*A colorful, mysterious pixel-art adventure set in Nova.*

**The Null Signal** is the opening prologue of WONDERBYTE, not the permanent subtitle of the game. The player explores Nova, restores four connected challenges and discovers why a damaged signal seems to know them.

| | |
|---|---|
| Team | MoonByte — Hinda, Farah and Bella |
| Event | InfoBrain — Game Jam |
| Genre | Pixel-art adventure / arcade puzzle collection |
| Platform | Web browser (desktop-first, responsive layout) |
| Runtime | Static HTML, CSS and JavaScript; no build step |

## Play

Open `index.html` in a modern browser, preferably through a local static server so relative assets load consistently.

```bash
python -m http.server 8000
```

Then visit `http://localhost:8000` from the project directory.

No package installation or compilation is required. Keep `index.html`, all JavaScript and CSS files, and the complete `assets/` directory together.

## Controls

- **Showcase / lobby:** use the visible buttons and character cards.
- **City:** WASD or arrow keys to move; `E` to talk to residents, inspect objects or enter a nearby gate. Touch screens also have an on-screen directional pad and Interact button.
- **The Forgotten Grid:** click an editable cell, then choose 1–6; keyboard 1–6 also enters a value. Arrow keys move the selection, Backspace/Delete/0 clears it, Enter submits.
- **Signal Breaker:** click each gold mark on the restored grid to inspect its channel; select a relay plate, then click a firing slot. Use Hint and Test signal.
- **Memory Leak:** watch the colour sequence, then click the colours in the same order. Replay sequence is available during a round.
- **Glow Rush:** WASD or arrow keys to move; touch screens have an on-screen directional pad. Collect all 12 fragments. Follow the recovered colour pattern to build combos. Use Pause when needed.

## The prologue path

1. **The Forgotten Grid** — complete the 6×6 Sudoku (rows, columns and 2×3 boxes use 1–6) to recover `5631`.
2. **Signal Breaker** — inspect the marked grid cells and use the recovered channel order `5–6–3–1` to seat the four relays.
3. **Memory Leak** — repeat five growing rounds to recover the colour melody: Cyan, Pink, Gold, Violet, Cyan, Pink.
4. **Glow Rush** — gather all 12 signal fragments, using the recovered colour sequence.

Completing the final challenge opens the Null Signal ending. The Archives contain six records whose status follows the saved story progression.

## Progress and settings

- Chapter progress, best scores, character selection, story completion and discoveries are stored locally in `localStorage` under `neonMisfitsProgressV2`.
- Audio preferences are stored separately under `wonderbyteAudioV1`.
- Living-Nova settings use `wonderbyteSettingsV1`.
- Saves are local to the browser and device. They are not synced between visitors.
- Use **Archives → Start a new game** to erase story progress after the two-step confirmation. Audio and accessibility preferences are retained.

## Technical overview

- Vanilla HTML5, CSS and JavaScript.
- Canvas 2D is used for the walkable city, the first three puzzle challenges and Glow Rush.
- The game uses fixed 960×540 (16:9) canvas coordinates and scales the presentation with CSS.
- `game.js` owns the showcase/lobby navigation, character selection, city movement, NPCs, gates and Glow Rush.
- `game-expansion.js` owns the single progression/save model, the first three challenges, tutorials, gate dialogue, Archives and the Null Signal ending.
- `wonderbyte-living.js` adds city interactions, optional discoveries and settings.
- `wonderbyte-audio.js` synthesizes music and effects with the Web Audio API; no external audio files are bundled.
- `wonderbyte-share.js` shares the current page URL or copies invitation text. It does not host or deploy the project.

## Credits and licensing

See [ASSET_CREDITS_AUDIT.md](ASSET_CREDITS_AUDIT.md) for the asset inventory, verified license information and items that still require source/permission confirmation. Do not assume that a downloadable asset is automatically cleared for redistribution or commercial use.

The CHAOS16 font includes an SIL Open Font License 1.1 notice in `assets/fonts/CHAOS16-License.txt`. The Rainy Hearts, Kiwi Soda and PF Pixelscript Pro font files are present, but their license documents were not included in the supplied project archive; confirm their terms before public redistribution. The supplied art pack's full creator/license manifest was also not present.

## Competition and project documents

- `COMPETITION_OVERVIEW.md` — concise one-page overview.
- `CREATIVE_VISION.md` — world, tone and design direction.
- `GAME_DESIGN_DOCUMENT.md` — concise GDD describing the implemented prologue.
- `TECHNICAL_OVERVIEW.md` — architecture and save/rendering details.
- `JUDGE_PREP.md` — pitches, demo flow and grounded Q&A.
- `PORTFOLIO_AND_CV.md` — project and CV-ready descriptions.
- `ASSET_CREDITS_AUDIT.md` — verified and outstanding credits/licensing.
- `WONDERBYTE_GAMEJAM_PRESENTATION.pptx` — editable Game Jam presentation deck.
- `FINAL_TEST_REPORT.md` and `WONDERBYTE_FINAL_CHANGE_REPORT.md` — test status and exact changes.
- `SHOWCASE_CAPTURE_GUIDE.md` — list of authentic screenshots to capture after live browser QA.

## Public deployment

This is a static website/game and can be deployed from this project directory. A minimal Vercel configuration is included in `vercel.json`. To publish, connect the GitHub repository to Vercel (set the Root Directory to `WONDERBYTE` if nested), or run `npx vercel` from this directory and follow its prompts. For the competition release, publish the verified build with `npx vercel --prod` or use Vercel's production deployment flow. Verify the resulting public URL in a browser before sharing it.

No public deployment URL is included in this package because no Vercel account authorization or deployment was available during this work. Never share a local `file://` or `localhost` URL as a public link.

## Known verification limits

The source was syntax-checked and its local HTML asset references were checked. The 6×6 Sudoku solution was independently validated for row, column and 2×3-box correctness and uniqueness. Browser navigation was attempted in the available Chromium environment, but navigation to the local test server was blocked by the environment (`ERR_BLOCKED_BY_ADMINISTRATOR`). Therefore this package does **not** claim a fresh end-to-end browser playthrough or deployed-site test. See `FINAL_TEST_REPORT.md` for exact results and remaining manual checks.


## Typography

WONDERBYTE uses **Rainy Hearts** as its default voice for ordinary interface and story copy: dialogue, instructions, descriptions, buttons, labels, menus and website text. **CHAOS16** is reserved for major titles, **Kiwi Soda** for selected secondary headings, and **PF Pixelscript Pro** for compact decorative marks and numeric/technical readouts. The font files are loaded locally from `assets/fonts/`; their license status is documented in `ASSET_CREDITS_AUDIT.md`.
