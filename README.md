# Zihan Zhao — Personal Academic Website

A clean, zero-build personal academic website for Zihan Zhao (CS PhD Student, University of Virginia).

## Structure

- `index.html` — Page content (about & education, publications with BibTeX, work experience, teaching; news section commented out for easy re-enabling)
- `styles.css` — Single-column minimalist styling with light/dark themes and subtle UVA-inspired accents
- `script.js` — Theme toggle, `All` / `Selected` publication filter, and expandable BibTeX copy drawers
- `assets/profile-web.jpg` — Web-optimized `800×800` portrait used on the page (original high-res file kept at `assets/profile.jpg`)
- `assets/favicon.ico` & `assets/favicon.png` — University of Virginia V-Sabre browser tab icon

## Customizing

- Adjust `data-selected="true"` / `"false"` on any publication item in `index.html` whenever you want `Selected` to differ from `All`.
- If publishing to GitHub Pages, you can remove `assets/profile.jpg` (11.9 MB) and `assets/avatar-placeholder.svg` from the repo so the deployment stays lightweight.

## Local Preview

Open `index.html` directly in a browser, or run:

```bash
python -m http.server 8765
```

Then open `http://127.0.0.1:8765/`.

## Deployment

No build step required — push directly to **GitHub Pages** (`<username>.github.io`) or upload to your UVA CS webspace.
