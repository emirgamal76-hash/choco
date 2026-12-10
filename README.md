# ChocoStore

Static rank store page for ChocoSMP. Single file: `index.html`.

## Deploy on GitHub Pages
1. Upload `index.html` to the root of a repository.
2. Settings > Pages > Deploy from a branch > `main` / `(root)`.
3. Open the URL GitHub gives you.

## Notes
- Edit ranks, prices and perks in the `ranks` array inside `index.html`.
- The Ask AI button only works when the page is opened inside claude.ai; on GitHub Pages it stays hidden.
- Order tickets need a backend: set `API_URL` in `index.html` once the Discord ticket bot is running.
