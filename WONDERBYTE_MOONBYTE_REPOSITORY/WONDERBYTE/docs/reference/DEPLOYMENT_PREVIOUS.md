# WONDERBYTE — Vercel Deployment Guide

## Project type

WONDERBYTE is a static HTML/CSS/JavaScript website and browser game. It has no framework build step and requires no package installation. The included `vercel.json` supplies the small set of hosting headers used by the project.

## Recommended: deploy through Vercel and GitHub

1. Extract the latest WONDERBYTE ZIP.
2. Keep the complete `WONDERBYTE` folder intact. It must contain `index.html`, the CSS/JS files, `assets/`, and `vercel.json`.
3. Create a GitHub repository and upload/commit the contents of the extracted project. You can either make `WONDERBYTE` the repository root, or keep it inside a parent repository folder.
4. Open [Vercel New Project](https://vercel.com/new) and import that GitHub repository. Connect your GitHub account if Vercel asks.
5. Configure the project:
   - **Framework Preset:** Other
   - **Root Directory:** `WONDERBYTE` only if the folder is nested inside the repository. If the repository itself contains `index.html`, use `./`.
   - **Build Command:** leave empty
   - **Install Command:** leave empty
   - **Output Directory:** leave empty
6. Select **Deploy**. Vercel will publish the static files and provide a public HTTPS URL.
7. Open the production URL in a private/incognito window or on another device. Test the showcase and game before sending the link to the competition group.

Vercel is connected to the Git repository, so future commits can trigger new deployments automatically. Use the production domain for the competition rather than a temporary preview URL.

## Alternative: deploy with the Vercel CLI

1. Install Node.js if it is not already installed.
2. Open a terminal in the extracted `WONDERBYTE` folder — the same folder that contains `index.html` and `vercel.json`.
3. Run:

```bash
npx vercel
```

4. Follow the prompts and sign in to your Vercel account when asked. Check the generated preview URL.
5. When it is ready for the public competition build, run:

```bash
npx vercel --prod
```

6. Save the production URL Vercel prints. Open it in a private/incognito window and test it before sharing.

Do not put Vercel access tokens, passwords, or private credentials in the project files or share them in chat.

## Sharing the live build

- Open the deployed production URL.
- Choose **Share the build** in the showcase navigation.
- **Copy link** copies the current deployed page URL.
- **Copy group invite** copies a short invitation containing that URL.
- **Share showcase** opens the device/browser share sheet when supported, with a clipboard fallback.
- These sharing actions are disabled on `file://` and localhost previews. They activate automatically on a public HTTP(S) deployment, including Vercel's `vercel.app` address and a connected custom domain.

The share panel does not deploy the project or create a URL itself. Deploy first; it then shares the real URL currently in the browser.

## Competition verification checklist

- [ ] The production Vercel URL opens at `/`.
- [ ] The loading screen exits and the showcase navigation works.
- [ ] The Enter Nova buttons reach the game lobby.
- [ ] The lobby, character art, fonts and city/game assets load.
- [ ] The four chapters launch and complete in the intended order.
- [ ] The full ending sequence appears after the final challenge.
- [ ] Archives, reload persistence, sound settings and return navigation work.
- [ ] **Share the build** copies the production HTTPS URL, not a local file or localhost address.
- [ ] Test on the exact browser, screen size and computer you will use at the event.
- [ ] Keep the ZIP and a local copy of the project as a backup.

No public URL is written here because a Vercel deployment was not performed from this workspace. Use the production URL generated in your own Vercel account.
