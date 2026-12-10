---
name: project-status
description: Set up or keep current a Project status page in any project, using the shared Project status design. Use when asked for a project status page or to update its tasks or data.
---

# Project status (shared design)

The page design is shared and maintained centrally. It is published as the public npm package `project-status-design`. Every page loads `https://cdn.jsdelivr.net/npm/project-status-design@1/app.js` and `app.css` each time it opens, so design updates arrive automatically. Each project keeps its own data in `/mnt/project-files/project-status/status.json`, which the page reads live.

Design changes are not made from here. If the person asks to change the look or layout, tell them design changes go to whoever shared this skill with them.

## Set up a project's page

1. Create `/mnt/project-files/project-status/status.json` (schema below) with the project's real roadmap, tasks and work so far. Add `"title": "<Project name>"` to name the heading; otherwise it reads "Project status".
2. Get `shell.html`, `app.js` and `app.css` from the npm package (for example `npm pack project-status-design` and unpack it, or download from https://cdn.jsdelivr.net/npm/project-status-design@1/).
3. In `shell.html`, set the `<title>` and put the current status.json inside `<script type="application/json" id="ps-seed">` (write each `<` as `\u003c`). Save it as index.html.
4. Publish a NEW artifact from files: index.html, plus app.js and app.css as the fallback copy (title "Project status", icon "checklist").
5. Declare capabilities on it (project id = THIS project's chan_ id):
   `{"comments":{},"user":{},"files":{"project":"<chan_id>"},"db":{"rules":[{"path":"resolved","read":"view","write":"owner"},{"path":"answers","read":"view","write":"owner"},{"path":"requests","read":"view","write":"owner"},{"path":"movesdone","read":"view","write":"owner"},{"path":"replies","read":"view","write":"owner"}]}}`
6. Save the page's slug and URL in project memory and give the person the link.

## status.json schema

Top level: `updated` (ISO), optional `title`, `items`, `tasks`, `roadmap`, `questions`, `files`, `activity`.
- items: `{id, title, state: check|running|done, line (one plain sentence), steps {done,total}?, updated (ISO), thread (https thread URL), result {label,url}?, summary [2-4 sentences]?, happening?, ask?, options [{label, recommended?}]?, links [ids]?}`. "check" = waiting on the person.
- tasks: `{id, title (short), state: done|now|next, request? (prompt for Start), links?}`. Small steps; done ones sit above Now.
- roadmap: `{name, note, state: done|now|next|later}`. Major milestones only.
- questions: `{id, topic, q (plain words), from, thread, options [{label, note}], rec (index or list), multi?, ranked?, answer?, answered_at?, links?}`. Topics are high level (e.g. Mobile app, Desktop, Brand and naming, Clients and access, Tech and data).
- files: `{title (short), kind: app|zip|doc|design|report, at, url (https) or path (project file)}`.
- activity: `{at, text (3-5 words), kind: build|question|answer|resolve|file|doc|start}`, newest first.
- Thread URL: `https://claude.ai/code/project/<chan_id>?thread=<thread root cmsg id>`. All links https.

## Keep it current (every project, every session)

- Re-read status.json right before every write and merge. Several sessions write it; never write from a stale copy.
- Bump top-level `updated` and the item's `updated` on every change.
- Auto-complete: when work finishes in chat or a thread, mark its task and item done in the same turn. Add tasks when work starts.
- Lifecycle: "Claude made it" is NOT done. Work moves running -> check (the person needs to review, approve or decide) -> done only when they have approved it or the outcome is fully finished. When a deliverable is ready, set its item to check and add a review task (e.g. "Review and finalize <X>", state now) without being asked.
- Next steps: when an item becomes done, add the obvious follow-on tasks right away (hand-off, approval, testing, going live, sharing, telling the team), so the Tasks list always shows what comes next. Never leave a finished item with no next step unless the work is truly closed.
- Thread sync: when an item is done, resolve its thread in the same turn; when a thread starts or reopens, set its item to running.
- On each wake, read the page's db collections with `db_list` on the page slug: `resolved` (set item done + resolve thread, unless the item's updated is newer), `answers` (record answer), `requests` (start the prompt), `movesdone` (mark task done), `replies` (act on the reply, then update the item promptly).
- When an answer asks for more options, add a NEW open question id.
- Link related items, tasks and questions with `links` so they complete together.

## Design rules (keep in every change)

- Very clean: headings, items and buttons only. No subtitles, helper text or notes on screen.
- Apple-like: one centered column, frosted glass panes, small uppercase section labels, inset-grouped rows, green as the only accent.
- Tabs: Roadmap (milestone strip + Tasks timeline with Start/Done/Undo), Work, Questions (topic chips, Open/Answered), Files, Activity. Done group collapsed by default.
- Every button reaches Claude (db write + comment/sendToClaude, copy-to-paste fallback).
- Icons: activity uses neutral subject icons; a check only for a real done state.
