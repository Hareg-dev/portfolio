# Abel Getachew’s portfolio

The portfolio is a static site. Its 3D renderer, fonts, icons and portrait run locally in the browser. Both hosting configurations use Node.js 24 to build the site. Hosting needs no backend, API keys or environment variables.

## Deploy on Netlify or Vercel

The production folder is **`public/`**. It contains just the site, including the assets, headers, crawler instructions and a custom 404 page. The production build includes the contact email, social profiles and photos shown in the portfolio. Keep the source and the editor in your own working copy.

### Netlify with drag and drop

1. Extract the static ZIP. Find the folder with `index.html`, `assets/` and `_headers` directly inside. The source package also includes this folder as `public/`.
2. Sign in and drag that folder onto [Netlify Drop](https://app.netlify.com/drop). Netlify publishes it immediately.
3. For later updates, upload a fresh build to the **Deploys** page of that same project. This keeps the existing URL.

### Git deployments on either host

1. The source is in `static-portfolio/` within the existing repository. A private repository works.
2. Import the repository in [Vercel](https://vercel.com/new) or [Netlify](https://app.netlify.com/start). Set the project root (Vercel **Root Directory** or Netlify **Base directory**) to `static-portfolio`. The checked-in configuration builds `public/`.
3. Deploy. Later pushes to the production branch rebuild the site. If you already have a domain, connect it in the host’s domain settings.

| Setting | Netlify | Vercel |
| --- | --- | --- |
| Configuration | `netlify.toml` | `vercel.json` |
| Framework | Static site | Other |
| Build command | `npm run build` | `npm run build` |
| Publish or output directory | `public` | `public` |
| Node.js | 24 | 24 |

### Vercel without a Git repository

Run the following from the extracted source folder with Node.js 24. The first command creates a preview and prompts you to sign in and link a project. Open the preview and check the project links and portrait before running the second command to publish.

```sh
npx vercel
npx vercel --prod
```

## Build or update locally

Run these commands from the project root with Node.js 24. There are no package dependencies. `npm test` builds the project and checks the output.

```sh
npm test
npm start
```

Open [the portfolio](http://localhost:3000/) or [the editor](http://localhost:3000/editor.html). The server uses the self-contained files in `dist/`. The local editor is excluded from the public deployment.

For a content update, edit `profile.json` directly or use **Save JSON** in the editor to replace that file. Then run `npm run build` to regenerate `public/` and `dist/`. Upload the new `public/` folder or push the changed source to your connected repository. Make changes in the source files, since the next build replaces generated output.

## Edit in the browser

1. Open the editor and choose a template in **Profile**. Edit the name, role, availability, and introduction.
2. Select **Projects**. Use **Up** or **Down** to put the three projects you want featured first. Edit the status and summary on each card and the longer explanation in its detail view. You can add both a repository URL and a service URL, as shown on EfoyPOS. Leave both URLs blank to invite email inquiries.
3. In **About**, edit the biography, replace or hide the portrait, and update skill groups. Use **Experience** for education, events, and programs. Check **Contact** for the email address and social URLs.
4. Check **Full width** and **Phone** in the live preview. On a small screen, use **Preview** and **Edit** to switch views.
5. Choose **Download HTML** to save a standalone `index.html` ready to host. **Save JSON** saves the editable data. **Import** accepts either exported file.

The editor keeps a draft in browser storage when available. An exported file is the safest backup, especially in private browsing or when switching devices. Saving a draft does not update a deployed site.

## Choose a template

| Template | Appearance | Best for |
| --- | --- | --- |
| Signal | Charcoal, lime, large sans-serif headings | The default AI engineering portfolio |
| Glacier | Dark blue, cyan, geometric type and square corners | Infrastructure and backend projects |
| Paper | Warm light background, orange details and serif headings | A softer, editorial presentation |

Visitors can switch between dark and light mode on all three. The 3D model supports dragging, arrow keys, and a pause button. Space toggles motion when the model is focused. Double-click resets its rotation. Reduced-motion preferences pause it on load.

## Portrait and 3D gallery

The gallery starts with an interactive black-and-white portrait. Select **Point cloud** to see the individual points and select it again to return to the portrait. The arrows cycle through the portrait, Trefoil, Ripple and Helix.

The About section displays Abel’s original photo in grayscale. The 3D portrait uses an AI-assisted monochrome cutout with depth estimated from a single view. It is a relief with limited rotation. The cutout is in `assets/portrait.webp` and the depth and brightness data are in `assets/abel.points`. The point renderer is in `src/portrait.js`. The separate GLB download contains a textured mesh for 3D software.

If you hide or replace the original portrait in the editor, the gallery switches to the three geometric models. To recover the 3D portrait after uploading a different photo, choose **Hide portrait**, then **Use original portrait**.

### Live development

Run `npm run dev` instead of `npm start` to watch `profile.json`, `src/`, and `assets/` and refresh the portfolio automatically when you save changes. The visual editor keeps its own local draft. The standalone HTML export has no connection to the preview server.

If the editor has an older draft, export that draft first, then use **Restore original** to load the newly built profile.

## Content and credits

The biography, project stages and internship focus come from Abel’s introduction and updates. Technical details come from public repositories on [Hareg-dev](https://github.com/Hareg-dev) and [Abel’s previous portfolio](https://abelgetachew.lovable.app/). The original portrait, email, LinkedIn URL, and X handle come from that portfolio. The [EfoyPOS service](https://efoypossystems.netlify.app/) is linked alongside its repository. The project covers were designed for this portfolio.

The interactive geometry is calculated in the browser in `src/model.js`. Font and icon licenses are in `licenses/` and embedded in the exported page.
