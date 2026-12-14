# WONDERBYTE — Final Test Report

**Source archive:** `WONDERBYTE_LIVING_NOVA_SHARE_READY(1).zip`  
**Updated project:** the source archive with the targeted changes listed in `WONDERBYTE_FINAL_CHANGE_REPORT.md`.

## Checks performed in this work session

| Check | Result | Evidence / scope |
|---|---|---|
| JavaScript syntax | Passed | `node --check` passed for all six project JavaScript files after the final code edits; the inline loading-screen script also passed `node --check`. |
| Sudoku row/column/box rules | Passed | Independent check confirmed every row, column and 2×3 box in the preserved solution contains 1–6 exactly once. |
| Sudoku solution uniqueness | Passed | Independent backtracking solver found exactly one solution for the supplied puzzle; it matches the preserved `sudokuSolution`. The puzzle has 17 empty cells. |
| Sudoku clue extraction | Passed (logic-level) | Marked cells `[4, 8, 11, 17]` read as `[5, 6, 3, 1]`, yielding the preserved code `5631`. |
| Signal Breaker code integration | Passed (logic-level) | Relay placement validation now compares each plate's channel to the corresponding digit in `CODE` for the chosen slot. |
| Gate routing | Passed (static review) | Gate IDs 1–4 map to `sudoku`, `signal`, `memory`, `glow`; the Glow Rush initializer independently checks that `glow` is unlocked. |
| Sequential progression sanitizer | Reviewed | Later completion flags are retained only while every earlier chapter is complete. Clues/transmission are reconstructed from valid completion flags. |
| Glow Rush timing | Corrected (static review) | Movement, combo and particle updates now use elapsed frame time rather than a hard-coded 1/60 second per frame; movement is no longer tied to monitor refresh rate. |
| City/game loop lifecycle | Corrected (static review) | City loop is paused for active challenges, tutorials, opening story, gate/NPC dialogue, living-object modals and Archives, and resumes when the player returns to the city. |
| Finale/Archives completion state | Corrected (static review) | The prologue and final Archives record are committed only after the player reaches and acknowledges the final ending action. |
| HTML IDs | Passed | 83 IDs found in `index.html`; no duplicates. |
| HTML local references | Passed | All 32 local script, stylesheet, image and download references in `index.html` resolve. |
| Touch controls | Present (static review) | Touch/narrow-screen directional pads are wired for city movement and Glow Rush; the city also has a tap-to-interact button. Browser touch interaction still requires manual QA. |
| Loading fail-open | Present (static review) | Loader waits for DOM/canvas images and declared fonts, with a 12-second fallback exit. Browser loading behavior still requires manual QA. |
| Literal local asset paths in HTML/CSS/JS | Passed | 19 literal `assets/...` references found in source files; none missing. Runtime-generated asset paths still require the manual browser loading check below. |
| Team contacts | Passed (source review) | All four supplied destinations are present: Hinda Instagram, Hinda personal Discord profile, Farah Instagram and Bella Instagram. |
| Asset inventory | Counted | 1,530 files under `assets/`; includes 1,523 PNGs, one SVG, four font files and two CHAOS16 license/log documents. |
| Presentation deck | Passed | `WONDERBYTE_GAMEJAM_PRESENTATION.pptx` opens as an 8-slide PowerPoint file. |
| Vercel config | Passed | `vercel.json` parses as valid JSON; static deployment instructions are in `DEPLOYMENT.md`. |

## Browser testing limitation

A fresh Chromium browser run was attempted with Playwright against a local static HTTP server. Chromium returned `ERR_BLOCKED_BY_ADMINISTRATOR` for `http://127.0.0.1:8765/`. The browser could not navigate to the project in this environment. Therefore this report does **not** claim a fresh visual inspection, live interaction test or complete end-to-end playthrough for the updated build.

The supplied archive contains historical test notes (`SUDOKU_TUTORIAL_REPAIR_REPORT.txt` and `STRICT_REFINEMENT_TEST_REPORT.txt`) documenting earlier Chromium interaction tests against earlier project revisions. Those records are useful context but do not certify the newly edited build.

## Manual browser QA still required

- Open a clean browser profile and verify the loading screen, including its fail-open fallback.
- Start a new game, select a character and enter Nova.
- Verify city movement, all four gates, locked warnings and NPC interactions.
- Complete Sudoku with the unique solution; verify the 5631 result and local save.
- Complete Signal Breaker by inspecting all marked channels and seating plates in 5–6–3–1 order.
- Complete all five Memory Leak rounds; verify the recovered colour order.
- Open the Glow Rush briefing and verify character art, all pages, progress dots, hints and Start action.
- Complete Glow Rush by collecting all 12 fragments; verify score/rank, automatic finale and return to Nova.
- Verify Archives before, during and after the finale; refresh and confirm persistence.
- Replay completed chapters and verify later gates remain unlocked.
- Test desktop, narrow/mobile and short-height viewports; verify the new touch D-pads and Interact button; inspect every overlay for clipping.
- Test audio unlock, mute/volume persistence and reduced-motion/accessibility settings.
- Test every showcase navigation, team contact and share action.
- Deploy to Vercel and repeat the checks against the actual public URL.

## Release blockers / user actions

1. Browser QA must be completed on a machine where the local or deployed page can be opened.
2. Verify the full external art-pack and font licenses; only CHAOS16's license is verified from files in this archive.
3. Deploy through an authorized Vercel account and verify the real URL.
4. Confirm any more detailed team task breakdown before making role-specific CV or judge claims.
5. Capture genuine project screenshots after the live build has been verified; see `SHOWCASE_CAPTURE_GUIDE.md`.
