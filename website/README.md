# website/

Vite and TypeScript site built from the validated rows. `build/project_data.py` writes `public/data.json` from `results/`; `build/check_projection.py` checks every displayed value against it; `tools/check_export.py <file>` checks an exported comparison. Commands: `npm ci`, `npm run build` (output in `dist/`), `npm run check`, `npm run preview` (127.0.0.1). `SITE_BASE` sets the base path (default `./`).
