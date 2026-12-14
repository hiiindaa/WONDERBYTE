# WONDERBYTE — Technical Overview

## Runtime architecture

WONDERBYTE is a static browser project. It uses no framework, bundler or package manager configuration. The browser loads `index.html`, its stylesheets, local image assets and classic JavaScript files in a deliberate order.

## Main files

| File | Responsibility |
|---|---|
| `index.html` | Showcase, lobby, character selection, city/game shells, loading screen and page wiring |
| `style.css` | Original game layout, screens, canvases and shared components |
| `neon-misfits-fonts.css` | Font-face declarations and typography roles |
| `wonderbyte.css` | Additive game-specific UI and responsive corrections |
| `wonderbyte-showcase.css` | Public showcase and MoonByte team section |
| `wonderbyte-share.css` | Share dialog styling |
| `game.js` | Navigation, character roster, city simulation, gates, NPCs, Glow Rush |
| `game-expansion.js` | Single progression model, first three mini-games, tutorials, Archives, ending |
| `wonderbyte-living.js` | Optional city interactions, secrets, Echoes and settings |
| `wonderbyte-audio.js` | Web Audio synthesis, music/effect buses, volume preferences |
| `wonderbyte-share.js` | Current-URL sharing and invitation text |
| `moonbyte-footer.js` | Supplied team contact links in the game footer |

## Rendering

The city, puzzle games and Glow Rush use Canvas 2D with intrinsic dimensions of 960×540. Pointer coordinates are converted from the rendered canvas rectangle to intrinsic canvas coordinates. CSS constrains the arena to a 16:9 ratio rather than stretching the game coordinate system.

The showcase is ordinary semantic HTML/CSS with local image assets and responsive layout rules.

## Progression and routing

`game-expansion.js` owns the save record and ordered chapter list: `sudoku`, `signal`, `memory`, `glow`. `isUnlocked()` checks that all earlier chapters are complete. `refreshGateLocks()` synchronizes the city gate objects. `game.js` routes Gate 04 to `glow`; Glow Rush initialization also checks that the earlier chapters are complete. The relay puzzle now validates each slot against the channel digit from the recovered `5631` code.

## Persistence

- `neonMisfitsProgressV2`: character, completion flags, best scores, recovered clues, story completion and living-Nova discoveries.
- `wonderbyteAudioV1`: music/effects volume and mute preference.
- `wonderbyteSettingsV1`: living-Nova accessibility/settings values.

The save sanitizer reconstructs dependent clues from the sequential completion flags, preventing a later chapter flag from unlocking a broken progression chain.

## Audio

`wonderbyte-audio.js` synthesizes music and effects using `AudioContext`, oscillators, gain nodes, filters and generated noise. It waits for the first pointer or keyboard gesture before unlocking audio. Music and SFX have separate volume settings. No external audio files were found in the supplied asset directory.

## Asset loading

The branded loading screen waits for DOM images, canvas-only environment images and the four declared fonts. A 12-second fail-open prevents a stalled resource from trapping the player; missing images retain existing canvas fallbacks where implemented.

## Hosting

The project is static and suitable for Vercel static hosting. There is no build command. A public deployment requires the user's Vercel account authorization and a final deployed-browser test; neither is claimed by this handoff.
