# Project status design

The one shared design for every Project status page. Pages load `app.js` and `app.css` from
`https://cdn.jsdelivr.net/npm/project-status-design@1/` each time they open, and fall back to
their own saved copy if that fails. Each page supplies only its own project's data.

- Change the design: edit `app.js` / `app.css` and commit to `main`. The workflow publishes a new
  npm version and refreshes the CDN, so every page picks it up on next open.
- Never put project data here: this package is public on npm.
- `shell.html` is the page shell for a new project's artifact.

## Skill for colleagues

`skill/SKILL.md` (and `skill/project-status-skill.zip`) is the Claude skill colleagues install to set up their own pages.
Public links: https://cdn.jsdelivr.net/npm/project-status-design@1/skill/project-status-skill.zip and .../skill/SKILL.md
When you change the skill, update both files (rebuild the zip from a folder named project-status containing SKILL.md).
