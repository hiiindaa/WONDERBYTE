# Credits and Attributions

This document records attribution and licence information that can be verified from the supplied WONDERBYTE project archive. It does not grant rights, replace a source licence, or establish that an asset may be redistributed. Items marked **needs verification** must be checked against the original source before public redistribution or commercial use.

## Project and team

**WONDERBYTE** is a project by **MOONBYTE**.

The supplied project notes identify Hinda as the hands-on implementation lead, with Farah and Bella contributing ideas, creative feedback and encouragement. No more detailed individual task allocation is asserted here.

The game code, interface integration, story presentation and project-specific implementation are included as MoonByte project work. The archive does not contain a project-wide software licence. See [Licence decision](#project-licence-decision).

## Pixel art and image assets

| Resource | Location | Creator / source evidence | Licence / attribution status |
|---|---|---|---|
| Neon rooftop / downtown parallax backgrounds | `assets/backgrounds/neon_rooftops/`, `assets/backgrounds/neon_downtown/` | Existing project audit notes identify **Nasha's Parallax Worlds — Free Neon Downtown Rooftops** as the source/reference context. | **Needs verification.** The original download page, exact author credit wording and licence copy are not bundled. Confirm that the files in both folders are covered by that source and follow its terms. |
| Neon Misfits sprite collection | `assets/neon-misfits/` | Existing project notes refer to Nasha asset packs/categories including Neon Halloween, Glow Loot Pickups, Tiles & Walls, and Street Critters & Tiles. The archive contains a large set of sprite PNGs. | **Needs verification.** The exact pack names, creator attribution, source URLs, licence versions and redistribution permissions are not established by the supplied archive. |
| Character portraits (15 PNGs) | `assets/characters/halloween_partygoers/` | No creator or source metadata was found alongside the portraits. | **Needs verification.** Confirm the creator, original source, licence, attribution requirements and whether redistribution in a public repository is permitted. Do not describe these portraits as MoonByte-original artwork unless the team can establish that. |
| WONDERBYTE favicon | `assets/brand/wonderbyte-favicon.svg` | Included in the project; separate creator/source information is absent. | **Needs verification.** Confirm whether it was created by MoonByte or derived from another source, and document any applicable licence. |

The project archive contains 15 character portrait PNGs and a substantial `assets/neon-misfits/` sprite collection. The file names and folder structure identify their use, but do not establish authorship or licensing.

## Fonts

| Font file | CSS family in project | Creator / licence evidence | Status |
|---|---|---|---|
| `assets/fonts/CHAOS16.otf` | `NM Chaos` | The bundled `CHAOS16-FONTLOG.txt` identifies Roman Reznichenko. `CHAOS16-License.txt` contains the SIL Open Font License 1.1 and copyright notice. | **Licence text present.** Keep the copyright notice and OFL text with redistributed copies. Observe the OFL Reserved Font Name conditions. |
| `assets/fonts/RainyHearts.ttf` | `NM Rainy Hearts` | No licence or source metadata was found in the archive. | **Needs verification** before public redistribution or commercial use. |
| `assets/fonts/KiwiSoda.ttf` | `NM Kiwi Soda` | No licence or source metadata was found in the archive. | **Needs verification** before public redistribution or commercial use. |
| `assets/fonts/PFPixelscriptPro.ttf` | `NM PixelScript` | No licence or source metadata was found in the archive. | **Needs verification** before public redistribution or commercial use. |

The CHAOS16 licence file is located at `assets/fonts/CHAOS16-License.txt`; its accompanying font log is `assets/fonts/CHAOS16-FONTLOG.txt`. Do not remove either file when distributing the font.

## Audio, libraries and tools

- The soundtrack and sound effects are synthesized by `wonderbyte-audio.js` with the browser's Web Audio API. The supplied `assets/` directory did not contain external audio files.
- The project uses browser-native HTML, CSS, JavaScript, Canvas 2D, Web Audio API and local storage. No third-party framework or package dependency was identified in the supplied archive.
- **Futurika Online** is mentioned in existing project notes as an atmosphere/inspiration reference. No Futurika game assets were identified in the supplied project. It is not listed as an asset source.

## Project licence decision

No root `LICENSE` file has been added because the team has not established a project-wide licence for MoonByte's code and original materials.

Before publishing, MOONBYTE should decide whether the repository is intended to be:

- **Source-available with all rights reserved:** state that clearly in a project notice, while respecting third-party licences; or
- **Open source:** choose a licence only after confirming the team's ownership and ensuring the selected terms are compatible with all included materials.

A project licence cannot grant rights to third-party assets that MoonByte does not own. Do not apply MIT or another permissive licence to the entire repository by default.

## Required checks before public redistribution

1. Locate the original Nasha asset pack download pages and preserve their licence/attribution documents.
2. Match the included background and sprite files to the exact packs and confirm whether redistribution inside a game repository is allowed.
3. Identify the source and licence for all 15 character portraits.
4. Obtain the Rainy Hearts, Kiwi Soda and PF Pixelscript Pro font licences, including web embedding and redistribution terms.
5. Confirm the favicon's author and source.
6. Decide and document the licence for MoonByte-created code and original materials.
7. Review the competition's rules for third-party asset disclosure and source-code publication.

**Current status:** the CHAOS16 licence is documented in the archive. The other image/font sources and licences above remain unverified. This repository preparation does not claim that all assets are cleared for public redistribution.
