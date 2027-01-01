# Hosting First PC

The static build targets [GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages), [Vercel](https://vercel.com/docs/project-configuration/vercel-json) or [Netlify](https://docs.netlify.com/build/configure-builds/file-based-configuration/). All public routes are hash links, including `#work`, `#nexux` and `#contact`. No application server or database is needed.

Use the contents of `main/` or of the extracted `phase-7/` source folder as the repository root. The root contains `package.json`, the lockfile and `.github/`. Keep earlier snapshots, reviews and original private documents out of the deployment. The site includes the public-facing résumé text and contact information. It ships with noindex. This asks search engines to omit the site and provides no access control. Keep review deployments private using the chosen host's access controls if needed.

## Prepare and verify

Use Node.js 22 and npm from the repository root.

```sh
npm ci --include=dev
npm run build
npm test
node preview.mjs 4995
```

Open [the preview](http://127.0.0.1:4995/). The build stages the public files in `dist/` with `index.html` at its root. If a rebuild reports an unexpected file, inspect it or rebuild in a clean copy.

## Choose the music before you publish

1. Check `assets/music/` and the `music` section of `assets/site.json`. An empty `tracks` list includes every supported recording in the folder. An explicit list selects only those tracks for playback. With no recordings and `demoWhenEmpty` enabled, the player uses the included instrumental.
2. Rebuild. Open the CD folder to inspect the titles, then check `dist/assets/`. Audio in the static build is downloadable by anyone who can access it. The portable `First-PC.html` also contains the selected recordings and grows with the playlist.
3. Use only recordings you can share. Keep private audio out of the upload and the source repository, including generated copies. For a clean public build, move private tracks outside the project, clear the playlist and rebuild before committing. A host building from source needs the listed files in its build environment.

## GitHub Pages

1. Put the project at the root of the chosen repository. Include the hidden `.github/workflows/pages.yml` file.
2. In repository Settings → Pages, choose GitHub Actions as the publishing source.
3. When ready to publish, select Actions → Publish the portfolio to GitHub Pages → Run workflow. The [manual workflow](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages) reads the site origin and base path, runs the build and tests, then deploys only `dist/`.
4. For a project site, open the published URL including its repository path and final slash. Check a refresh at `/repository/#nexux` and navigation back from `/repository/missing/page`. For a user site or a custom domain at the root, the base path is empty.

## Vercel

Import the source repository with the project root set to the folder containing `vercel.json`. It selects the static build, installs locked dependencies including build tools, runs `npm run build` and serves `dist`. Use the provider’s preview deployment before assigning a production domain.

## Netlify

Use the folder containing `netlify.toml` as the base directory. It sets Node 22, the build command `npm run build` and publish directory `dist`. For a manual upload at a domain root, use the generated `dist/` directory. No rewrite rule is required.

## Production checks

- Optionally set `SITE_ORIGIN` to the HTTPS origin without a trailing slash to generate a canonical link and an absolute social image URL. For a custom subfolder set `SITE_BASE_PATH` to the mounted path, such as `/portfolio/`. The Pages workflow supplies both values. Neither is a secret.
- The Walkman uses same-site audio files. A custom media policy needs to allow `media-src 'self'` for the hosted build and `data:` for embedded tracks if you serve the portable page. The player requires no external frame.
- Confirm public permission for the wallpaper and shortcut artwork. Check the contact links, the public résumé, loaded fonts, 3D models, error page and mobile performance. Remove the noindex directive from the main template only when public indexing is intended, then rebuild. The 404 can remain excluded.
- On the hosted path, open the CD folder and confirm it stays silent. Select a track, check the timer and seek control, then close the player and confirm the sound stops. If a track fails, check its exact filename, deployed path and browser format support.
- Revert to the previous known-good static output or rebuild a preserved milestone to roll back. Never place credentials in the browser bundle.
