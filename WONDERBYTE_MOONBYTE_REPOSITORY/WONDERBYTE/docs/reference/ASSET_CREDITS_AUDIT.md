# WONDERBYTE — Asset and Resource Credits Audit

**Audit scope:** supplied project archive and its visible metadata. This document distinguishes what is identifiable from what still needs confirmation; it does not grant rights or replace the original asset licenses.

## Project-created code and presentation

| Resource | Creator/source | Use | License status |
|---|---|---|---|
| Game logic and integration (`game.js`, `game-expansion.js`, `wonderbyte-living.js`, `wonderbyte-audio.js`, `wonderbyte-share.js`) | MoonByte project source; individual authorship split not formally documented | Navigation, city simulation, mini-games, progression, story, audio synthesis, settings and share UI | No project-level software license supplied. Do not label the repository open source without a team decision and license. |
| WONDERBYTE showcase, CSS, team section and favicon | Included in the supplied project | Website, UI styling and project identity | No separate license supplied. |
| Web Audio sound/music engine | Implemented in `wonderbyte-audio.js` using browser Web Audio API | Procedurally synthesized music, tones and effects | No third-party audio files found in the asset directory. |

## Pixel-art and character assets

| Resource group | Files / location | Available attribution evidence | License status / action |
|---|---|---|---|
| Neon city parallax | `assets/backgrounds/neon_rooftops/` and `assets/backgrounds/neon_downtown/` | Project notes identify Nasha's Parallax Worlds — Free Neon Downtown Rooftops as an important reference/source context. | Original download page, exact creator attribution string and license copy are not included. Confirm against the original download/package before public redistribution. |
| Neon Misfits asset pack | `assets/neon-misfits/` (sprite and tile categories; 1,500+ PNGs across the supplied asset collection) | Historical project notes refer to Nasha asset packs and categories including Neon Halloween, Glow Loot Pickups, Tiles & Walls, Street Critters & Tiles. | Full pack manifest and exact license are absent from this archive. Confirm the exact pack(s), creator, source URL, attribution wording and redistribution permissions. |
| Character roster | `assets/characters/halloween_partygoers/` (15 PNG portraits) | Project code names the characters and paths; no creator metadata is bundled with the images. | Creator/source/license unverified. Do not claim original MoonByte artwork unless the team can establish that. |
| Brand icon | `assets/brand/wonderbyte-favicon.svg` | Supplied project asset. | Source/author and license not separately documented; confirm whether it is original project work. |

## Fonts

| Font file | CSS family | Attribution/license evidence | Action |
|---|---|---|---|
| `assets/fonts/CHAOS16.otf` | `NM Chaos` | Bundled `CHAOS16-License.txt` identifies Roman Reznichenko and includes SIL Open Font License 1.1; `CHAOS16-FONTLOG.txt` is also present. | Preserve the license and copyright notice with redistributed copies. Observe the Reserved Font Name terms. |
| `assets/fonts/RainyHearts.ttf` | `NM Rainy Hearts` | No license file or source metadata found in the archive. | Verify the original license and redistribution/embedding rights. |
| `assets/fonts/KiwiSoda.ttf` | `NM Kiwi Soda` | No license file or source metadata found in the archive. | Verify the original license and redistribution/embedding rights. |
| `assets/fonts/PFPixelscriptPro.ttf` | `NM PixelScript` | No license file or source metadata found in the archive. | Verify the original license and redistribution/embedding rights before publishing or redistributing. |

## Inspiration references (not project assets)

- **Nasha's Parallax Worlds — Free Neon Downtown Rooftops:** reference for layered skyline/parallax composition. It must be credited as an inspiration/source only to the extent the actual pack was used; confirm the precise asset attribution from the original package.
- **Futurika Online (Steam):** visual/atmospheric inspiration reference. No Futurika assets are identified in the project archive; do not list it as an asset source.

## Libraries, frameworks and external dependencies

- No npm package manifest or framework dependency was found.
- The project uses browser-native HTML, CSS, JavaScript, Canvas 2D, Web Audio API and localStorage.
- No third-party audio files were found under `assets/`.

## Required before public or commercial release

1. Locate the original Nasha / Neon Misfits asset pack download pages and archive their license/attribution documents in the project.
2. Confirm the exact source and license for all 15 character PNGs.
3. Obtain/verify the Rainy Hearts, Kiwi Soda and PF Pixelscript Pro font licenses. Until confirmed, do not assume redistribution or commercial-use permission.
4. Confirm the favicon's creator/source.
5. Decide whether MoonByte wants to publish a project software license. Until then, do not advertise the source as open source.

**Status:** CHAOS16 license verified from the bundled file. All other third-party image/font source/license entries remain partially documented or unverified. No creator names, source URLs or license permissions have been invented.
