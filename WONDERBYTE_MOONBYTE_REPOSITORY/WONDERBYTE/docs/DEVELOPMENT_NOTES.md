# Development Notes

This document is a short maintenance reference for the supplied implementation. It is not a setup guide and does not describe future features as if they were already implemented.

## Runtime and entry point

- `index.html` is the browser entry point.
- The project is static and uses vanilla HTML, CSS and JavaScript.
- There is no package manifest, bundler or build pipeline in the supplied archive.
- Keep the root-level files and `assets/` directory in their current relative positions. The page loads local stylesheets, scripts, fonts and images by relative path.

## Main implementation files

| File | Responsibility |
|---|---|
| `index.html` | Showcase, lobby, character selection, city/game shells and page wiring |
| `style.css` | Main screens, layout, canvases and shared UI |
| `neon-misfits-fonts.css` | Local font-face declarations and typography roles |
| `wonderbyte.css` | Additional game UI and responsive styling |
| `wonderbyte-showcase.css` | Showcase and team presentation styling |
| `wonderbyte-share.css` | Share panel styling |
| `wonderbyte-typography.css` | Wordmark and typography adjustments |
| `game.js` | Navigation, character selection, city simulation, gates and Glow Rush |
| `game-expansion.js` | Chapter progression, first three puzzle challenges, briefings, Archives and ending |
| `wonderbyte-living.js` | Optional city interactions, discoveries and settings |
| `wonderbyte-audio.js` | Web Audio synthesis and audio preferences |
| `wonderbyte-share.js` | Current-page sharing and invitation text |
| `moonbyte-footer.js` | Team footer links |

## Rendering and input

The city and game canvases use a 960×540 coordinate space (16:9). CSS scales the canvas presentation for the available viewport. The city and Glow Rush support keyboard movement and on-screen touch controls. Puzzle interactions are primarily pointer-driven, with keyboard input for the Sudoku grid.

## Progress and browser storage

The implementation stores data locally in the browser:

- `neonMisfitsProgressV2` — character selection, chapter completion, scores, clues and story progression.
- `wonderbyteAudioV1` — music/effects preferences.
- `wonderbyteSettingsV1` — living-Nova settings.

These values are not synced to a server or shared across devices. Clearing browser site data can remove local progress.

## Audio

`wonderbyte-audio.js` uses the Web Audio API to synthesize music and sound effects. Audio activation depends on a user gesture in the browser. The supplied assets do not include a separate external audio library.

## Deployment

The project is configured for static hosting with Vercel. See [DEPLOYMENT.md](DEPLOYMENT.md). Keep `vercel.json` and the relative project structure intact.

## Maintenance cautions

- Do not move or rename runtime files or assets without updating every reference and testing the full game.
- Do not remove assets based only on their filenames or because they appear unused at first glance.
- Preserve the bundled font licence and font log alongside `CHAOS16.otf`.
- Review [CREDITS_AND_ATTRIBUTIONS.md](CREDITS_AND_ATTRIBUTIONS.md) before redistributing third-party assets.
- The repository archive does not prove that all game flows have passed a fresh browser playthrough. Run the full release checklist on the intended competition browser and device.
