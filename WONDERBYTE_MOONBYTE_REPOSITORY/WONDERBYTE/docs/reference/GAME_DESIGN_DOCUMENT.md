# WONDERBYTE — Game Design Document

## 1. Overview

- **Title:** WONDERBYTE
- **Opening prologue:** The Null Signal
- **Setting:** Nova
- **Team:** MoonByte
- **Genre:** Pixel-art adventure / arcade puzzle collection
- **Platform:** Modern desktop browser; responsive web layout

## 2. Story premise and setting

Nova is a colourful city whose familiar systems begin to behave strangely after the Null Signal appears. The player explores the city, speaks with residents and reconstructs a message from fragments hidden in a grid, a transmitter, a memory pattern and a final arcade challenge.

## 3. Player objective

Restore the four connected signal components, reach the final prologue sequence and recover the six Archives records.

## 4. Core loop

Explore Nova → approach a gate → read the character-led briefing → complete the challenge → recover a clue → unlock the next gate → return to Nova or continue to the next chapter.

## 5. Controls

- City movement: WASD / arrow keys.
- City interaction: E.
- Sudoku: pointer selection and on-screen number buttons; keyboard 1–6, arrows, Backspace/Delete/0 and Enter.
- Signal Breaker: pointer-based selection, placement, Hint and Test signal.
- Memory Leak: pointer-based colour input and replay.
- Glow Rush: WASD / arrow keys; Pause button.

## 6. Character selection

The player selects from a roster of 15 costumed characters. The chosen character appears in the city and selected briefing/result moments. Nova's resident cast uses other roster characters.

## 7. City hub

Nova is a walkable 960×540 canvas environment. It contains four gates, NPCs, evidence traces, ambient creatures and optional interactive objects. Gates are sequentially locked. NPC dialogue and environmental discoveries provide context and hints.

## 8. Gate progression

| Gate | Challenge | Unlock condition |
|---|---|---|
| 01 | The Forgotten Grid | Initially available |
| 02 | Signal Breaker | Complete The Forgotten Grid |
| 03 | Memory Leak | Complete Signal Breaker |
| 04 | Glow Rush | Complete Memory Leak |
| Ending | The Null Signal conclusion | Complete Glow Rush |

The same unlock checks guard the gate interaction and the game initialization entry points.

## 9. Mini-games

### The Forgotten Grid

A 6×6 Sudoku using digits 1–6. Each row, column and 2×3 box must contain each digit once. The supplied puzzle has 17 empty cells and one validated solution. Four marked cells reveal the sequence `5631`.

### Signal Breaker

The player inspects four marked cells on the restored grid. Each reveals a channel number. The code `5631` defines the firing order. The player selects relay plates and seats them in the four slots. Correct relays lock; incorrect relays slide back out. Hints progressively explain the evidence.

### Memory Leak

The player watches and repeats a colour sequence over five rounds. Each round adds one step, culminating in Cyan, Pink, Gold, Violet, Cyan, Pink. Three mistakes end the run; the challenge can be retried.

### Glow Rush

A 60-second arcade collection challenge. The player moves around the arena and collects 12 fragments. Matching the recovered colour pattern improves combos and score. Completion requires all 12 fragments before time expires and triggers the result sequence and prologue ending.

## 10. Archives

Six records track story discovery: Before the Disturbance, The Null Signal, The Forgotten Grid, Unidentified Transmission, Reconstructed Memory and The Connection. Records are locked, corrupted or recovered based on actual progression.

## 11. Save system

Progress is stored in `localStorage` under `neonMisfitsProgressV2`. The sanitizer enforces sequential completion and derives recovered clues from completion flags. Audio settings and living-Nova preferences are stored separately.

## 12. Ending

After Glow Rush, the player sees a five-step narrative finale that connects the grid, transmitter, melody and fragments. The final action marks the prologue complete and recovers the last Archives record. The message resolves the immediate mystery while leaving the In-Between as a future story question.

## 13. Visual and audio direction

Pixel-art city environments, layered parallax, expressive character portraits and a cyan/pink/purple/gold palette. Rainy Hearts, Kiwi Soda and CHAOS16 have clear expressive roles; PF Pixelscript is limited to short numeric/decorative use pending license confirmation. Web Audio API synthesizes the soundtrack and effects.

## 14. Technical implementation

Vanilla HTML/CSS/JavaScript; Canvas 2D; localStorage; Web Audio API. There is no bundler or build pipeline. See `TECHNICAL_OVERVIEW.md`.

## 15. Future possibilities

A later chapter could explore the In-Between and the identity of the voice. These are future directions only; they are not implemented features in this prologue build.
