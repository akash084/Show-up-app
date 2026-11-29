# Design-sync notes

- Shape: package. This is a Vite app, not a published library, so a library build exists only for the sync: `npm --prefix frontend run build:lib` (vite.lib.config.js, entry `frontend/src/library.js`) -> `frontend/dist/index.es.js` + `dist/style.css`. Always re-run it before the converter; `frontend/dist/` is gitignored.
- No `.d.ts` files (JS source), so components are pinned in `componentSrcMap` and prop contracts are hand-written in `dtsPropsFor`. **Adding a component = add it to `src/components/index.js`, `componentSrcMap`, `dtsPropsFor`, and author `.design-sync/previews/<Name>.tsx`.** Components use default exports; synth-entry mode would miss them.
- Previews import from `'frontend'` (the package name).
- Converter staging: `.ds-sync/` (gitignored) with esbuild, ts-morph, @types/react, playwright (+ Chromium in the user's ms-playwright cache). npm skips esbuild's postinstall script; esbuild still works.
- Run: `node .ds-sync/resync.mjs --config .design-sync/config.json --node-modules ./frontend/node_modules --entry ./frontend/dist/index.es.js --out ./ds-bundle [--remote .design-sync/.cache/remote-sync.json]`
- Upload went incrementally into an empty project (projectId in config.json); later syncs take the atomic path.
- Known render warns: none.

## Re-sync risks
- First driver run after authoring the conventions header exited 1 at the build stage with no readable reason; an immediate identical rerun passed. Not reproduced; if it recurs, run `package-build.mjs` directly to see the error.
- `TextInput` `Disabled` preview looks the same as the normal state because the component has no disabled styling.
- `conventions.md` cites token and class names (brand-*, danger-*, border, border-subtle, text, on-brand); re-validate against `_ds_bundle.css` if `src/styles/tokens.css` changes.
- `tokens/` and `guidelines/` are empty: tokens live inside the compiled Tailwind CSS, not a separate token file.
