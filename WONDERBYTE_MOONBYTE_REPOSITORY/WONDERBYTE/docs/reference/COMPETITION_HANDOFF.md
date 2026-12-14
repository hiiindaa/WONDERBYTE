# WONDERBYTE — Competition handoff

**A game by MoonByte · Presented for InfoBrain Game Jam**

WONDERBYTE is a browser-based pixel adventure set in Nova. The showcase is designed to introduce the world and act as a field guide before players enter the game. The story follows four connected chapters:

1. **The Forgotten Grid** — restore the damaged number grid.
2. **Signal Breaker** — use the restored record to repair the transmitter.
3. **Memory Leak** — repeat the colour sequence hidden in the signal.
4. **Glow Rush** — gather the drifting fragments and steady the frequency.

Completing all four chapters starts the final story sequence and the prologue-complete screen. Players can then return to Nova or review the Archives.

## Running locally

Keep the full `WONDERBYTE` folder together. Open `index.html` in a modern desktop browser, or serve the folder with a static local web server. Do not move individual HTML, CSS, JavaScript, or asset files out of the folder.

## Basic navigation

- In Nova: **W / A / S / D** or **arrow keys** to move.
- **E** to interact with residents and gates.
- Follow the character-led briefing at the start of each chapter; it explains that chapter's exact puzzle or arcade mechanic.
- Complete chapters in order. Progress is saved in the browser's local storage.

## Before presenting to the competition

- [ ] Deploy the complete `WONDERBYTE` folder through Vercel (GitHub import recommended, or Vercel CLI).
- [ ] Open the public HTTPS URL in a private/incognito window.
- [ ] Test the showcase navigation and all Enter Nova buttons.
- [ ] Start a fresh run and verify character selection, the city, and the four gates.
- [ ] Complete all four chapters and watch the full ending sequence.
- [ ] Check the Archives, reload persistence, sound settings, and the Return to Showcase / lobby navigation.
- [ ] Test at the screen size and browser you will use during the event.
- [ ] Keep a local copy of the ZIP as a backup.

## Vercel release workflow\n\n- For GitHub import, set the Vercel Root Directory to `WONDERBYTE` only when that folder is nested in the repository. If `index.html` is at repository root, use `./`.\n- Use the `Other` framework preset and leave Build Command, Install Command and Output Directory empty.\n- Alternatively, run `npx vercel` from inside the `WONDERBYTE` folder, test the preview, then run `npx vercel --prod`.\n- Use the production URL for the competition. The showcase **Share the build** panel copies the live URL automatically once deployed.\n\n## Important release notes

- This ZIP is the project source; it does **not** create or contain a public hosted URL. Deploy through Vercel first, then share the generated production HTTPS address.
- The full game flow and browser/device combinations should be checked on the actual competition machine before the live presentation.
- Confirm the font licence/redistribution terms for PF Pixelscript Pro before public distribution; the project notes indicate that no licence file was included.
