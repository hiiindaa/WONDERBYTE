# Deployment

WONDERBYTE is a static HTML, CSS and JavaScript project. The supplied project has no framework build step, package manifest or install-time dependency. The existing `vercel.json` is part of the deployment setup and has been preserved unchanged.

## Deploy with GitHub integration (recommended)

1. Create or choose the GitHub repository for the project.
2. Commit the contents of the `WONDERBYTE` project folder. Keep `index.html`, the CSS and JavaScript files, `assets/` and `vercel.json` together.
3. In Vercel, choose **Add New → Project** and import the GitHub repository.
4. Set the project configuration:
   - **Framework Preset:** Other
   - **Root Directory:** `./` if the repository root contains `index.html`; set it to the nested `WONDERBYTE` folder only if the project is inside a parent repository directory.
   - **Build Command:** leave empty.
   - **Install Command:** leave empty.
   - **Output Directory:** leave empty.
5. Deploy. Vercel will provide a deployment URL.
6. Open the deployment URL in a private/incognito window and verify that the showcase, lobby, fonts, images and all game chapters load before sharing it.

Once Git integration is active, later commits can trigger Vercel deployments according to the project's deployment settings.

## Deploy with the Vercel CLI

Use this method only if Node.js is installed and the team has access to the relevant Vercel account.

1. Open a terminal in the project root — the folder containing `index.html` and `vercel.json`.
2. Run:

   ```bash
   npx vercel
   ```

3. Follow the CLI prompts and review the generated preview deployment.
4. After the preview has been checked and the team is ready to publish, run:

   ```bash
   npx vercel --prod
   ```

5. Save the production URL printed by the CLI and test it in a browser.

The CLI may ask to download or run the Vercel CLI package. No Vercel deployment has been performed as part of this repository preparation.

## Preview and production deployments

- A **preview deployment** is intended for checking a proposed change. Use its URL for review, not as the competition's permanent public link.
- A **production deployment** is the release URL assigned by Vercel to the project's production deployment/domain.
- Confirm the active production domain in the Vercel project dashboard before adding it to the README or competition submission.
- Do not treat `localhost`, a `file://` path, or a temporary preview URL as the final public game URL.

## Included Vercel configuration

The existing `vercel.json` enables clean URLs and sets two response headers:

- `X-Content-Type-Options: nosniff`
- `Referrer-Policy: strict-origin-when-cross-origin`

This file was not modified during repository preparation.

## Release checklist

- [ ] Confirm the Vercel project is connected to the intended GitHub repository.
- [ ] Confirm the Root Directory points to the folder containing `index.html`.
- [ ] Confirm no build, install or output directory is configured for this static project.
- [ ] Open the preview URL and check the showcase and game.
- [ ] Deploy to production only after review.
- [ ] Open the production URL in a private/incognito window and on the competition device.
- [ ] Test a fresh run through all four chapters and the ending.
- [ ] Confirm local save behaviour, audio settings and navigation.
- [ ] Add the verified production URL to the root README.
- [ ] Share the production URL, not a preview, localhost or local file path.

## Security

Never commit Vercel access tokens, passwords, private environment files or account credentials. Keep deployment access within the team's authorised accounts.
