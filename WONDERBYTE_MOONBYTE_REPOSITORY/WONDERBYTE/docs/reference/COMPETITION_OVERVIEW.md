# WONDERBYTE — Competition Overview

**The Null Signal** is the opening prologue of **WONDERBYTE**, a colorful pixel-art adventure set in Nova.

**Team:** MoonByte — Hinda, Farah and Bella  
**Event:** InfoBrain — Game Jam  
**Format:** Browser-based game, built with vanilla HTML, CSS and JavaScript.

## The premise

Nova is a lively city whose ordinary connections have begun to misremember themselves. Signs flicker in unfamiliar patterns, a damaged transmitter carries a voice that seems to know the player, and fragments of a forgotten melody are scattered across the streets. The player explores the city, meets its residents and restores the signal piece by piece.

## Core experience

A walkable city hub connects four challenges into one mystery:

1. **The Forgotten Grid** — a 6×6 Sudoku restores the old relay map and reveals the channel code `5631`.
2. **Signal Breaker** — the player inspects the four marked grid cells and arranges the relay plates according to the recovered channel order.
3. **Memory Leak** — five rounds of a growing colour-sequence challenge recover a six-note memory pattern.
4. **Glow Rush** — a timed arcade collection challenge asks the player to gather 12 signal fragments while following that pattern.

Completing the four challenges unlocks the Null Signal ending and the final Archives record.

## Identity

WONDERBYTE balances cute, expressive characters and colourful pixel-art environments with a gentle mystery. Its identity is built around discovery, playful arcade challenges and the emotional idea that a city can remember people and connections.

## Technical implementation

- HTML/CSS/JavaScript with no build step.
- Canvas 2D for city movement and game playfields.
- Fixed 960×540 canvas coordinates, scaled responsively.
- LocalStorage progression and settings.
- Web Audio API synthesized soundtrack and sound effects.
- Static-site deployment target: Vercel.

## Team contribution note

MoonByte is a three-person team. Hinda led the hands-on implementation; Farah and Bella contributed ideas, creative feedback and encouragement. Keep this high-level description unless the team confirms a more detailed task-by-task breakdown for a formal submission.

## Access

The supplied package runs locally using a static HTTP server. A public Vercel URL has not been created or verified as part of this handoff; add it only after deployment and a live test.
