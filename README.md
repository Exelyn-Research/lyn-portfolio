# lyn-portfolio

A personal portfolio studio that runs entirely in the browser. Pick one of ten layouts, fill in your work, upload photos from your phone or laptop, and share a link. No account, no database, and no build step for the site itself.

Live: <https://exelyn-research.github.io/lyn-portfolio/>

The validation core is a WebAssembly module compiled from [Lyn](https://github.com/Exelyn-Research/lyn-lang) 1.3.0 (`wasm32-wasi`). The page is static; GitHub Pages serves it as-is.

## Quick start

```bash
python3 -m http.server 8000
```

Open <http://localhost:8000>. A static server is required because browsers do not load `.wasm` from `file://`.

The root page is the studio. Press **Customize** to edit; the preview updates as you type. Everything is autosaved in `localStorage`; the draft never leaves the browser unless you explicitly publish or share.

A shared link opens the **public view**: the portfolio without the template switcher, Customize button, Share button, or editor drawer. Add `&edit=1` to the same link to reopen the studio.

The starter content is deliberately profession-agnostic. Replace it with your own, or use it as a shape for whatever you make.

## The ten templates

| # | Template | Shape |
|---|----------|-------|
| 01 | Liquid Glass Studio | Translucent glass panels, soft refraction, portrait-led hero. |
| 02 | Bento Grid | Asymmetric modular cards for bio, portrait, numbers, and featured work. |
| 03 | Visual Gallery | Full-bleed masonry wall for photographers, illustrators, and visual makers. |
| 04 | Editorial Magazine | Serif/sans contrast, numbered index, generous reading columns. |
| 05 | Split Sticky Sidebar | Fixed profile card on the left; scrollable case studies on the right. |
| 06 | Swiss Grid | 1px architectural grid, metadata tables, restrained type. |
| 07 | Minimalist Monolith | Centered single column, oversized name, quiet whitespace. |
| 08 | Interactive Showcase | Horizontal card carousel with a multi-photo lightbox. |
| 09 | Executive Resume | Structured sidebar, timeline, skills, and selected works. |
| 10 | Obsidian Terminal | Monospace telemetry, command prompts, systems-engineer tone. |

Every template supports dark and light mode, English and Bahasa Indonesia, and the same profile data. Switching templates keeps your content.

## What you can edit

- **Identity**: name, monogram, email, location, portrait, social links.
- **Copy**: role, headline, and bio in English and Indonesian; choose which language visitors see.
- **Images**: portrait, hero cover, and up to eight photos per project. Upload by click or drag-and-drop; paste an HTTPS image URL if you prefer.
- **Projects**: title, category, year, summary, detail, tools, cover, and a multi-image gallery. Drag thumbnails to reorder.
- **Skills and timeline**: level 1–5, periods, organizations, details.
- **Sections**: show or hide About, Work, Skills, History, and Contact per profile.
- **Editing**: click any heading, paragraph, project title, category, year, or bio on the page to edit it in place. Page labels, buttons, navigation, and small UI text live under **Customize → Content → Page labels**. Navigation entries follow their matching section label unless you set an explicit override.

### Photo optimization

Uploads are decoded in the browser with `createImageBitmap` (with an `Image` fallback), drawn to a canvas, and re-encoded as WebP (JPEG fallback) at a maximum width of 1200px and quality 0.78. Files up to 18 MB are accepted; large images are downscaled to a 2.5-megapixel working canvas. The result is a data URL stored in the draft. Nothing is sent to an image host.

## Sharing

### 1. Studio link

The **Studio link** field is the page URL, optionally with `?t=<template>`:

```
https://example.com/portfolio/?t=editorial
```

It opens the studio on this browser. The profile itself stays in the visitor's browser unless you publish it or generate a public link.

### 2. Public portfolio link (`?id=…` or `#p=…`)

The **Public portfolio link** opens a clean, read-only portfolio. It hides the top-bar template dropdown, the Customize button, the Share button, the template gallery, and the customizer drawer. Visitors keep the language switch, the theme switch, the section navigation, the photo lightbox, and the Lyn footer badge.

The shared URL stays in the address bar, so a refresh or a copy from the browser works. The app does not write the shared profile into the visitor's draft.

```
https://example.com/portfolio/?id=dp~ABC123
https://example.com/portfolio/#p=1.…
```

### 3. Owner edit link (`&edit=1`)

The **Owner edit link** appends `edit=1` to the public link:

```
https://example.com/portfolio/?id=dp~ABC123&edit=1
https://example.com/portfolio/#p=1.…&edit=1
```

It opens the full studio with the template switcher, Customize drawer, and Share panel. The profile is saved to this browser's `localStorage`, so edits survive a refresh after the link loads. Keep this link private.

**Share → Public and owner links → Generate links** shows both URLs with copy buttons. The same two URLs appear after **Publish**.

### 4. Short link (`?id=…`)

**Share → Publish a short link** sends the compressed profile to a provider and returns a link such as:

```
https://example.com/portfolio/?id=dp~ABC123
```

Providers:

- **Quick paste** (default): dpaste.com, text-only, 365 days. No account or key. Photos usually exceed the service limit, so use a storage provider for image-heavy profiles.
- **Supabase Storage**: create a public bucket, then paste the project URL, an anon or service key, and the bucket name. The profile is uploaded as JSON and served from the public object URL. Photos are supported.
- **GitHub Gist**: paste a token with `gist` scope. A public gist is created and the raw URL is used. Photos are supported.
- **Custom endpoint**: POST the profile JSON (`Content-Type: application/json`) to your endpoint. Return `{"id": "..."}` or `{"url": "..."}`. For an `id`, the app reads `endpoint/<id>`; include `{id}` in the endpoint to choose the URL shape. CORS must allow the site origin.

The provider settings are stored in `localStorage`. The link carries only the provider and id, not the profile.

### 5. Offline link (`#p=…`)

**Copy offline public link** and **Copy offline owner link** compress the profile with LZ-string and put it in the URL fragment. They need no server and work from a static file, but the URL grows with the profile; photos make it long and some apps truncate it. Use it for small, text-only profiles.

### 6. Standalone `portfolio.html`

**Download portfolio.html** builds one self-contained file: your profile, the chosen template and theme, the CSS, the JavaScript, and the WASM core. It is always a pure public view: no editor, no template switcher, no Customize or Share controls. Drop it on Netlify Drop, GitHub Pages, or Vercel, or open it locally. The file works offline.

### 7. JSON backup

**Export JSON** saves the profile as a readable backup. **Import JSON** restores it. The draft is also autosaved to `localStorage` on every change, so a refresh does not lose work.

## Privacy

The draft, images, and settings live in `localStorage`. Nothing is sent anywhere until you press **Publish** or **Copy offline link** and choose to share it. Publishing sends the profile to the provider you select; that provider's retention and visibility rules apply. dpaste and public gists are public. There is no analytics, account system, or tracking script.

A public view does not save the shared profile into the visitor's draft; only the owner edit link (`&edit=1`) opens the studio and autosaves.

## The Lyn core

`src/portfolio_core.lyn` validates and normalizes the profile. Contracts are written with `requires`, `ensures`, and `invariant`; the compiler checks them and `lyn test` exercises them.

Request:

```json
{ "action": "validate", "profile": { "...": "..." } }
```

Response:

```json
{ "ok": true, "errors": [], "warnings": [], "profile": { "...": "..." } }
```

The core checks required fields, email shape, length limits, template ids (the ten above), section toggles, project arrays, and safe image sources. It accepts uploaded raster data URLs (PNG, JPEG, WebP, GIF, AVIF) and HTTPS URLs; it rejects `javascript:`, `data:text/html`, and other schemes.

Build with Lyn 1.3.0:

```bash
lyn verify src/portfolio_core.lyn --ai-json
lyn test src/ --asan
lyn build src/portfolio_core.lyn --target wasm32-wasi -o dist/portfolio_core.wasm
```

`./build.sh` runs the three commands and syntax-checks every asset. The compiled `dist/portfolio_core.wasm` is committed, so the Pages workflow does not need Lyn.

## Deployment

The included `.github/workflows/pages.yml` publishes `index.html`, `assets/`, `dist/`, `src/`, and the metadata files to GitHub Pages on every push to `main`. The site has no build step.

For the optional short links:

- **Supabase**: the bucket must be public; the key needs insert/update permission on that bucket.
- **Gist**: the token needs the `gist` scope and is kept only in the browser.
- **Custom**: serve CORS headers and return JSON. The CSP allows `https:` and `localhost` origins for `connect-src`.

The standalone export needs no provider at all.

## Browser support

Modern Chromium, Firefox, and Safari. The page uses WebAssembly, Canvas, `createImageBitmap`, and `localStorage`. View Transitions are used when available and skipped otherwise; `prefers-reduced-motion` disables the animated reveal.

## Layout

```
index.html                  page shell, meta, CSP
assets/app.css              tokens, ten layouts, editor, themes
assets/app.js               boot, render, i18n, theme, share UI
assets/editor.js            customizer fields, uploads, template picker
assets/templates.js         ten template renderers
assets/image-tools.js       client-side canvas optimizer
assets/share.js             compression, providers, standalone export
assets/ui.js                DOM, storage, URL, image-safety helpers
assets/lyn-core.js          WASI preview1 shim for the core
assets/theme-boot.js        applies the saved theme before first paint
src/portfolio_core.lyn      validation core
dist/portfolio_core.wasm    compiled core
```

## Credits

Built with [Lyn](https://github.com/Exelyn-Research/lyn-lang) by [Exelyn Research](https://github.com/Exelyn-Research). The footer badge is part of every page and every standalone export.

## License

MIT. See [LICENSE](LICENSE).
