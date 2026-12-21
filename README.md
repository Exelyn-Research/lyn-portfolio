# lyn-portfolio

A portfolio page you fill in from the browser and share with a link. No accounts, no database, no server. The page is static files, and the part that checks your data is a WebAssembly module compiled from [Lyn](https://github.com/Exelyn-Research/lyn-lang).

Live: <https://exelyn-research.github.io/lyn-portfolio/>

## What it does

Open the page, press **Customize**, and edit the name, role, availability, bio, links, skills, projects, and timeline. The page updates as you type.

- **Checked by the engine.** Every change is sent to the Lyn core, which enforces required fields, email shape, length limits, and URL schemes. Links must start with `http://` or `https://`; `javascript:` and `data:text/html` values are dropped before they reach the page.
- **Two ways to publish.** *Copy shareable link* packs the profile into the URL fragment (`#p=…`, deflate + base64url). *Download HTML* writes one self-contained file with the content and the engine inside.
- **Bilingual.** English and Bahasa Indonesia, switched from the navbar. The editor has its own copy language so you can fill in both.
- **Two themes.** Dark and light, remembered in `localStorage`, with a circular reveal where the browser supports View Transitions.

Nothing is uploaded. The draft lives in `localStorage`; shared profiles travel in the link itself.

## The engine

`src/portfolio_core.lyn` is the validation core. The rules are written as contracts — `requires` on entry, `ensures` on the result, `invariant` on the records — so the compiler checks them and the test suite exercises them.

```
respond(request_json) -> {
  ok, errors[], warnings[], profile{…}
}
```

The request carries `action: "validate"` and a `profile` object. The response is the normalized profile the page renders, plus a list of errors with a `code` and a message.

Build it with Lyn 1.3.0:

```bash
lyn verify src/portfolio_core.lyn --ai-json
lyn test src/ --asan
lyn build src/portfolio_core.lyn --target wasm32-wasi -o dist/portfolio_core.wasm
```

`./build.sh` runs all three. `dist/portfolio_core.wasm` is committed, so Pages serves the site without a build step.

## Run it locally

```bash
python3 -m http.server 8000
```

Open <http://localhost:8000>. A static server is needed: browsers refuse to fetch a `.wasm` file from `file://`.

## Layout

```
index.html                 page shell
assets/app.css             glass surfaces, layout, both themes
assets/app.js              render, editor, i18n, share links, standalone export
assets/lyn-core.js         wasm loader (wasi_snapshot_preview1 shims)
assets/theme-boot.js       applies the saved theme before first paint
src/portfolio_core.lyn     validation core
dist/portfolio_core.wasm   compiled core
```

## License

MIT. See [LICENSE](LICENSE).
