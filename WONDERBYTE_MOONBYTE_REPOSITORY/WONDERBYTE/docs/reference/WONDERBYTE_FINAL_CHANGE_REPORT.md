# WONDERBYTE — Final Change Report

## Gameplay and progression changes

- Signal Breaker now uses the recovered Sudoku code `5631` as its actual firing-order validation. Each inspected gold mark reveals a relay channel; each firing slot is checked against the corresponding code digit.
- Signal Breaker instructions and hints now explain the channel-code relationship instead of implying that the code is only decorative.
- Successful chapters 1–3 now continue automatically to the next chapter briefing after a readable result pause. The player can cancel the handoff with Return to Nova or replay the chapter.
- The city animation loop is paused while a challenge/tutorial, opening story, NPC dialogue, gate modal, living-object modal or Archives modal is active, then resumes only when returning to the city. This avoids leaving the city simulation running invisibly behind other screens.
- The final Archives record, **The Connection**, is no longer marked recovered immediately when Glow Rush ends. It becomes recovered only after the player acknowledges the final prologue screen.
- The prologue completion flag is now written at the end of the ending sequence, rather than at the beginning. Refreshing during the finale no longer falsely marks the story complete.

## Loading and presentation changes

- The loading screen now waits for both DOM images and canvas-only environment images, plus the declared fonts.
- Added a 12-second fail-open so a stalled resource cannot trap the player on the loading screen; fallback art remains available where the game already provides it.
- Added a dedicated MoonByte team section with Hinda, Farah and Bella and the exact supplied Instagram/Discord links. Hinda's Discord destination is labelled as a personal profile, not a team server.
- Replaced empty, nonfunctional footer social placeholders with the supplied real team contact destinations.
- Updated website title treatment so WONDERBYTE is the game identity and The Null Signal is explicitly labelled as the opening prologue.

## Documentation and deployment preparation

Added/updated:

- `README.md`
- `ASSET_CREDITS_AUDIT.md`
- `COMPETITION_OVERVIEW.md`
- `CREATIVE_VISION.md`
- `GAME_DESIGN_DOCUMENT.md`
- `TECHNICAL_OVERVIEW.md`
- `JUDGE_PREP.md`
- `PORTFOLIO_AND_CV.md`
- `FINAL_TEST_REPORT.md`
- `vercel.json`

## Not claimed

- No Vercel deployment was performed; no public URL is invented.
- No new screenshots were fabricated. A live browser session was blocked by the execution environment.
- Third-party asset and three font licenses remain partly unverified; the audit marks those gaps explicitly.
- Team presentation now acknowledges Hinda's implementation lead and Farah and Bella's ideas/creative support without inventing detailed job titles.
