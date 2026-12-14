# WONDERBYTE — Typography Repair Notes

## Applied
- Set Rainy Hearts as the default typeface for ordinary text throughout the game and showcase website.
- Applied the type system after all legacy stylesheets so old Trebuchet/Arial declarations cannot override normal copy.
- Kept CHAOS16 for primary titles and Kiwi Soda for secondary headings.
- Kept PF Pixelscript Pro for compact decorative marks and numeric/technical readouts only.
- Updated canvas-rendered Sudoku instructions, Signal Breaker/Memory Leak copy and city labels to Rainy Hearts; numerical puzzle values and gate identifiers retain pixel/numeric typography.
- Kept font files local and referenced by relative paths.

## Verification
- All four font files exist in `assets/fonts/`.
- All six project JavaScript files pass `node --check`.
- CSS brace balance passes.
- The typography stylesheet is linked after the other stylesheets.
- A full browser visual inspection and deployed-font check were not possible in this environment; these remain required before submission.
- Rainy Hearts, Kiwi Soda and PF Pixelscript Pro license documents were not present in the supplied archive; see `ASSET_CREDITS_AUDIT.md`.
