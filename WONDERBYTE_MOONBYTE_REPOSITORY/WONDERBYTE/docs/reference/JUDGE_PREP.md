# WONDERBYTE — Judge Preparation

## 15-second introduction

“We're MoonByte, and this is WONDERBYTE: a pixel-art adventure set in Nova. The Null Signal is our opening prologue, where four connected arcade challenges help the player uncover why the city seems to remember them.”

## 30-second pitch

“WONDERBYTE is a colourful, mysterious pixel-art adventure set in Nova. The city is receiving a strange signal, and the player follows it through four connected challenges: a Sudoku relay map, a transmitter investigation, a growing memory sequence and a timed arcade collection game. Each challenge restores a piece of the same message, and the Archives preserve what the player discovers. The Null Signal is the first prologue of a larger world.”

## 60-second pitch

“WONDERBYTE is a browser-based pixel-art adventure about a city that remembers. In Nova, signs and lights begin repeating patterns that seem to be addressed to the player. Rather than presenting four unrelated mini-games, we connected them through one signal mystery. The Forgotten Grid restores a relay map and reveals 5631. Signal Breaker uses those channel values to rebuild a transmitter. Memory Leak reconstructs a colour melody, and Glow Rush asks the player to gather the signal fragments in that pattern. The player can explore the city, talk to residents and recover six Archives records. The Null Signal ends with a message that resolves the prologue while leaving a question for a future chapter.”

## Demonstration order

1. Introduce MoonByte and WONDERBYTE.
2. Explain that The Null Signal is the opening prologue.
3. Show the showcase and Nova's layered visual identity.
4. Enter the lobby, choose a character and enter the city.
5. Show movement, gates, NPCs and an optional discovery.
6. Demonstrate the Sudoku and explain how it reveals 5631.
7. Demonstrate the relay investigation and show how the code controls channel order.
8. Demonstrate the memory sequence.
9. Show the Glow Rush character-led briefing and playfield.
10. Show the final message and Archives.
11. Explain the Canvas, local save and Web Audio implementation.
12. Show the website and credits.

Use a real complete playthrough before presenting; do not rely on this order as evidence that the final build has been browser-tested.

## Likely questions and grounded answers

**What is WONDERBYTE?**  
A colourful, mysterious pixel-art adventure set in Nova. The current playable experience is its first prologue, The Null Signal.

**Why four mini-games?**  
Each one reconstructs a different part of the same signal: the relay map, transmitter order, colour memory and scattered fragments.

**How does progression work?**  
The four gates unlock sequentially. Completion flags are stored locally, and the save sanitizer preserves the order so later chapters cannot unlock without their prerequisites.

**What does 5631 do?**  
It is the transmitter's firing-channel order. The player inspects the four marked cells to reveal the relay channel values and places those plates into the four slots in that order.

**What technologies are used?**  
Vanilla HTML, CSS and JavaScript, Canvas 2D, localStorage and the Web Audio API. No framework or build pipeline is required.

**How does the game save progress?**  
The game stores progression in browser localStorage under `neonMisfitsProgressV2`. It is local to the browser/device, not a cloud account.

**How is the soundtrack implemented?**  
Music and effects are synthesized in the browser using Web Audio API. Audio unlocks after the first user gesture; music and effects have separate volume preferences.

**What was the hardest technical challenge?**  
The project combines multiple game loops and screens while keeping a fixed 16:9 canvas usable at different viewport sizes. The progression path also needs to remain consistent between gate interactions and game initialization.

**Which assets are original?**  
The project includes code and UI authored for WONDERBYTE alongside supplied pixel-art and font files. The full source/license manifest for every external art pack and several fonts is not present in the archive; see `ASSET_CREDITS_AUDIT.md` and do not claim unverified assets as original.

**How did you divide the work?**  
MoonByte has three members: Hinda, Farah and Bella. Hinda led the hands-on implementation, while Farah and Bella contributed ideas, creative feedback and encouragement. For a formal role-by-role answer, the team should confirm any more detailed task breakdown together.

**Is it publicly deployed?**  
Not in this handoff. The project is prepared as a static site for Vercel, but the account-authorized deployment and live URL still need to be created and verified.

**What would you do next?**  
Complete the remaining browser/device QA, verify the third-party asset/font licenses, deploy the static site and test the public URL. A future chapter could explore the In-Between mystery.

## Presentation honesty checklist

Do not claim player counts, user-testing metrics, performance benchmarks, awards, development duration, deployed URLs or role breakdowns that have not been verified. The browser automation environment blocked local navigation during this work; state that clearly if asked about the current test status.
