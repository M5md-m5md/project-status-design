# Project status design

The one shared design for every Project status page. Pages load `app.js` and `app.css` from
`https://cdn.jsdelivr.net/npm/project-status-design@1/` each time they open, and fall back to
their own saved copy if that fails. Each page supplies only its own project's data.

- Change the design: edit `app.js` / `app.css` and commit to `main`. The workflow publishes a new
  npm version and refreshes the CDN, so every page picks it up on next open.
- Never put project data here: this package is public on npm.
- `shell.html` is the page shell for a new project's artifact.
