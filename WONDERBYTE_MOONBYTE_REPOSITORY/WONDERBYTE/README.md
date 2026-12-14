# WONDERBYTE

*A pixel-art adventure about a city that remembers.*

**WONDERBYTE** is a browser-based adventure set in Nova, a colourful city unsettled by a strange transmission. In its opening prologue, **The Null Signal**, players explore the city and solve four connected challenges to piece together the message behind the signal.

Developed by **MOONBYTE** for the **InfoBrain Game Jam**.

## The game

Explore Nova, meet its residents, investigate the city's gates and follow the signal through four linked chapters:

1. **The Forgotten Grid** — solve a 6×6 Sudoku to restore a relay map and reveal the channel code `5631`.
2. **Signal Breaker** — use the recovered channel order to arrange the transmitter's relay plates.
3. **Memory Leak** — repeat a growing colour sequence and recover a melody held in the signal.
4. **Glow Rush** — collect 12 signal fragments in a timed arcade challenge, using the recovered colour pattern to build combos.

Completing the four chapters leads to the **Null Signal** prologue ending. The in-game Archives track six story records as they are discovered.

The experience brings together a walkable pixel-art city, character-led briefings, puzzle-solving and arcade play. The four challenges are connected by one story rather than presented as unrelated mini-games.

## Play

**Production build:** Not yet supplied in this repository. Add the verified public HTTPS URL here after deploying and testing the production build.

A local copy can be run from the project root with Python's built-in static server:

```bash
python -m http.server 8000
```

Then open `http://localhost:8000` in a modern browser. No package installation or build step is required. Keep `index.html`, all CSS and JavaScript files, `vercel.json` and the complete `assets/` directory together.

## Controls

The short version:

- **Nova city:** `W A S D` or arrow keys to move; `E` to interact.
- **The Forgotten Grid:** select a cell and enter `1–6`; arrow keys move the selection; `Backspace`, `Delete` or `0` clears a value; `Enter` submits.
- **Signal Breaker:** use the pointer to inspect marked cells, select relay plates and place them in slots. Use the on-screen Hint and Test signal actions.
- **Memory Leak:** watch the sequence, then select the colours in the same order. Use Replay when needed.
- **Glow Rush:** `W A S D` or arrow keys to move and collect all 12 fragments; use Pause when needed.

Touch movement and interaction controls are provided for the city and Glow Rush. See [the full controls guide](docs/CONTROLS.md).

## Project details

- **Genre:** pixel-art adventure / arcade puzzle collection.
- **Platform:** modern desktop browser, with responsive web layout and touch controls.
- **Technology:** vanilla HTML, CSS and JavaScript; Canvas 2D; browser `localStorage`; Web Audio API.
- **Build:** static site; no framework, package manager or bundler is required.
- **Progress:** chapter progress and settings are saved locally in the current browser. They do not sync between devices or players.

For a concise architecture guide, see [Development Notes](docs/DEVELOPMENT_NOTES.md). The original design, competition and technical notes are preserved in [docs/reference](docs/reference/).

## MOONBYTE

WONDERBYTE was created by **MOONBYTE**, a three-person team:

- **Hinda** — led the hands-on implementation.
- **Farah** and **Bella** — contributed ideas, creative feedback and encouragement.

This is the contribution split documented by the team in the supplied project notes. It is intentionally kept at this level rather than assigning unconfirmed job titles or claiming a more detailed task breakdown.

## Credits and licensing

The project combines MoonByte's game implementation and presentation with external pixel-art and font resources. The bundled **CHAOS16** font includes its SIL Open Font License 1.1 text and creator notice. The source and licence details for several other included art and font assets are not present in the supplied archive.

Please review [Credits and Attributions](docs/CREDITS_AND_ATTRIBUTIONS.md) before redistributing this repository or using it commercially. Unverified assets are explicitly marked; their presence in this project is not proof of redistribution permission.

## Deployment

WONDERBYTE is configured as a static site for Vercel. The existing `vercel.json` is retained unchanged. See [the deployment guide](docs/DEPLOYMENT.md) for GitHub integration and CLI workflows.

No public production URL or deployment is claimed in this repository preparation.

## Repository guide

```text
.
├── README.md
├── CHANGELOG.md
├── .gitignore
├── index.html
├── game.js
├── game-expansion.js
├── *.css
├── supporting *.js
├── vercel.json
├── assets/
└── docs/
    ├── CONTROLS.md
    ├── CREDITS_AND_ATTRIBUTIONS.md
    ├── DEPLOYMENT.md
    ├── DEVELOPMENT_NOTES.md
    └── reference/
```

Runtime files and assets remain in their existing locations. Historical design documents, competition preparation, test reports and development notes are retained in `docs/reference/`.

## Before public submission

- Confirm the original sources and redistribution terms for the art packs, character portraits and three fonts listed as unverified in the credits guide.
- Confirm the source and ownership of the WONDERBYTE favicon.
- Decide whether MOONBYTE wants to publish a software licence for its own code and original materials. No project-wide licence has been applied.
- Deploy through the team's Vercel account, then add and test the real production URL.
- Complete a fresh playthrough and test the production build on the competition device and browser.

WONDERBYTE is a completed creative project by MOONBYTE. This repository provides the project files and the information currently available about how to run, understand and credit it.
