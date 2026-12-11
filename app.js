/* Project status, shared design. Every project's page loads this file from the master artifact.
   The page shell (index.html) of each project holds only its title, its saved copy of status.json and its capability declaration. */
{
const ROOT = document.getElementById('ps-root');
ROOT.outerHTML = "<div class=\"sky\" aria-hidden=\"true\"><i class=\"a\"></i><i class=\"b\"></i><i class=\"c\"></i></div>\n<div class=\"wrap\">\n<header>\n  <h1>Project status</h1>\n  <div class=\"meta\"><span id=\"when\">Loading\u2026</span><button id=\"refresh\" type=\"button\" class=\"lnk\">Refresh</button></div>\n</header>\n<p class=\"sum\" id=\"sum\"></p>\n<div class=\"glass tabs\" role=\"tablist\" aria-label=\"Sections\" id=\"tabs\">\n  <button type=\"button\" role=\"tab\" data-tab=\"overview\" id=\"t-overview\">Roadmap</button>\n  <button type=\"button\" role=\"tab\" data-tab=\"work\" id=\"t-work\">Work <span class=\"b\" id=\"b-work\"></span></button>\n  <button type=\"button\" role=\"tab\" data-tab=\"questions\" id=\"t-questions\">Questions <span class=\"b\" id=\"b-questions\"></span></button>\n  <button type=\"button\" role=\"tab\" data-tab=\"files\" id=\"t-files\">Files</button>\n  <button type=\"button\" role=\"tab\" data-tab=\"activity\" id=\"t-activity\">Activity</button>\n</div>\n<section class=\"panel\" data-panel=\"overview\" role=\"tabpanel\" aria-labelledby=\"t-overview\">\n  <nav class=\"glass road\" aria-label=\"Roadmap\"><h2>Roadmap</h2><ol id=\"road\"></ol></nav>\n  <div class=\"glass pane vt\"><h2>Tasks</h2><div class=\"vtrk\" id=\"trk\"><ol id=\"tasks\"></ol></div></div>\n  <div hidden><span id=\"nyc\"></span><div id=\"needs\"></div></div>\n  <div hidden><div id=\"glance\"></div><div id=\"ovq\"></div><span id=\"ovqc\"></span><div id=\"ovcheck\"></div><div id=\"ovnext\"></div><ul id=\"ovfeed\"></ul></div>\n</section>\n<section class=\"panel\" data-panel=\"work\" role=\"tabpanel\" aria-labelledby=\"t-work\" hidden><div class=\"glass pane\"><div id=\"lanes\"></div></div></section>\n<div hidden><div id=\"next\"></div><div id=\"nextdone\"></div><span id=\"b-next\"></span></div>\n<section class=\"panel\" data-panel=\"questions\" role=\"tabpanel\" aria-labelledby=\"t-questions\" hidden><div class=\"glass pane\"><h2>Open questions <span class=\"c\" id=\"qc\"></span></h2><div id=\"qs\"></div></div></section>\n<section class=\"panel\" data-panel=\"files\" role=\"tabpanel\" aria-labelledby=\"t-files\" hidden><div class=\"glass pane\"><h2>Latest files</h2><div class=\"files\" id=\"files\"></div></div></section>\n<section class=\"panel\" data-panel=\"activity\" role=\"tabpanel\" aria-labelledby=\"t-activity\" hidden><div class=\"glass pane\"><h2>Activity</h2><div id=\"feed\"></div></div></section>\n<p class=\"note\" id=\"note\">This page reads the project's status file when you open it and every minute while it's open, and Claude updates that file as work moves. Resolve, your answers and Start are saved here, and Claude reads them the next time it works in this project. Everything you do here (Resolve, Undo, answers, Start and Done) also sends a short note to Claude on this page, which reaches Claude in the project. Where that isn't available, the note is copied for you to paste in the project chat.</p>\n</div>\n<dialog id=\"dlg\" aria-labelledby=\"dt\"><div class=\"dl\"><button class=\"close\" id=\"dx\" type=\"button\" aria-label=\"Close\">\u00d7</button><h3 id=\"dt\"></h3><div class=\"st\" id=\"ds\"></div><div id=\"dbody\"></div><div class=\"links\" id=\"da\"></div></div></dialog>\n<dialog id=\"pd\" aria-labelledby=\"pdt\"><div class=\"dl\"><button class=\"close\" id=\"px\" type=\"button\" aria-label=\"Close\">\u00d7</button><h3 id=\"pdt\"></h3><div class=\"st\">Edit the prompt if you like. It goes to Claude, who starts it in the project.</div><textarea class=\"pt\" id=\"pt\" aria-label=\"Prompt\"></textarea><div class=\"links\"><button type=\"button\" class=\"p\" id=\"pgo\">Send to Claude</button><button type=\"button\" id=\"pcancel\">Cancel</button></div></div></dialog>\n<div class=\"toast\" id=\"toast\" role=\"status\"><span id=\"tm\"></span><button id=\"tu\" type=\"button\">Undo</button></div>";
}
{

const SEED = (() => { try { const el = document.getElementById('ps-seed'); const v = el ? JSON.parse(el.textContent) : null; if (v && typeof v === 'object') return v; } catch (e) {} return {updated:'', items:[], questions:[], roadmap:[], files:[], activity:[], tasks:[]}; })();
{ const t = (SEED && typeof SEED.title === 'string' && SEED.title.trim()) || document.title; const h = document.querySelector('header h1'); if (h && t) h.textContent = t; }
const PATHS = ["project-status/status.json","/project-status/status.json"];
const NAMES = {check:"Needs your check",running:"Running",done:"Done"};
const $ = id => document.getElementById(id);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const safe = u => typeof u === "string" && u.startsWith("https://") ? u : "";
const arr = v => Array.isArray(v) ? v : [];
const sv = p => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
const ICON = {
  app: sv('<rect x="6" y="2.5" width="12" height="19" rx="3"/><path d="M10.5 18.5h3"/>'),
  zip: sv('<path d="M4 7.5 12 3l8 4.5v9L12 21l-8-4.5z"/><path d="M4 7.5 12 12l8-4.5M12 12v9"/>'),
  doc: sv('<path d="M6 2.5h8l4 4v15H6z"/><path d="M14 2.5v4h4M9 12h6M9 16h6"/>'),
  design: sv('<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M3 15l5-5 4 4 3-3 6 6"/><circle cx="16" cy="8" r="1.5"/>'),
  build: sv('<path d="M14.7 6.3a4 4 0 0 0-5.4 5.2L3.5 17.3a1.8 1.8 0 0 0 2.5 2.5l5.8-5.8a4 4 0 0 0 5.2-5.4l-2.6 2.6-2.4-.6-.6-2.4z"/>'),
  question: sv('<path d="M4 5.5A1.5 1.5 0 0 1 5.5 4h13A1.5 1.5 0 0 1 20 5.5v9a1.5 1.5 0 0 1-1.5 1.5H10l-4 4v-4h-.5A1.5 1.5 0 0 1 4 14.5z"/><path d="M10.3 8.4a1.8 1.8 0 1 1 2.5 1.7c-.5.2-.8.6-.8 1.1M12 13.2h.01"/>'),
  answer: sv('<path d="M4 5.5A1.5 1.5 0 0 1 5.5 4h13A1.5 1.5 0 0 1 20 5.5v9a1.5 1.5 0 0 1-1.5 1.5H10l-4 4v-4h-.5A1.5 1.5 0 0 1 4 14.5z"/><path d="M8 9h8M8 12h5"/>'),
  resolve: sv('<path d="M3.5 7.5h17v3h-17zM5 10.5v9h14v-9M10 14h4"/>'),
  file: sv('<path d="M3 6.5A1.5 1.5 0 0 1 4.5 5h4.2l2 2h8.8A1.5 1.5 0 0 1 21 8.5v9a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 17.5z"/>'),
  start: sv('<path d="M5 21V4M5 4h11l-2 3.5 2 3.5H5"/>')
};
const allTasks = () => arr(data.tasks).concat(arr(data.next)).filter(n => n && n.id);
let data = SEED, files = null, db = null, cm = null, pathOk = null, live = false, lastRev = null; let checkedAt = null;
let res = {}, ans = {}, reqs = {}, reps = {}, mdone = {}, startId = null, tab = "overview", doneOpen = false, ansOpen = false, topicF = "all", picks = {}, openId = null, editQ = null, undoId = null, tmr = null;

function ago(iso){
  const t = Date.parse(iso); if (isNaN(t)) return "";
  const m = Math.round((Date.now()-t)/60000);
  if (m < 1) return "just now";
  if (m < 60) return m + " min ago";
  const d = new Date(t), now = new Date(), time = d.toLocaleTimeString([], {hour:"numeric", minute:"2-digit"});
  return d.toDateString() === now.toDateString() ? "today " + time : d.toLocaleDateString([], {month:"short", day:"numeric"}) + ", " + time;
}
const clock = iso => { const t = Date.parse(iso); return isNaN(t) ? "" : new Date(t).toLocaleTimeString([], {hour:"numeric", minute:"2-digit"}); };
function view(it){
  const r = res[it.id];
  if (r && it.state !== "done" && (Date.parse(r.at)||0) >= (Date.parse(it.updated)||0))
    return Object.assign({}, it, {state:"done", byYou:true, updated:r.at});
  if (r && it.state === "done") return Object.assign({}, it, {byYou:true});
  // A reply moves a waiting card right away, until status.json is updated after it.
  const p = reps[it.id];
  if (p && it.state === "check" && (Date.parse(p.at)||0) >= (Date.parse(it.updated)||0))
    return p.closes ? Object.assign({}, it, {state:"done", line:"Closed by your reply: " + p.text, updated:p.at})
                    : Object.assign({}, it, {state:"running", line:"Working on your reply", steps:null, updated:p.at});
  return it;
}
const items = () => arr(data.items).filter(i => i && i.id).map(view);

function btns(it, inDlg){
  const b = [];
  if (!inDlg) b.push(it.state === "check" ? `<button type="button" class="p" data-reply="${esc(it.id)}">Reply</button>` : `<button type="button" data-reply="${esc(it.id)}">View</button>`);
  if (it.state === "check") b.push(`<button type="button" class="ok" data-res="${esc(it.id)}"${db ? "" : " disabled"}>Resolve</button>`);
  else if (it.byYou && res[it.id]) b.push(`<button type="button" data-undo="${esc(it.id)}">Undo resolve</button>`);
  const th = safe(it.thread); if (th) b.push(`<a class="btn" href="${esc(th)}" target="_blank" rel="noopener">Open thread</a>`);
  const r = inDlg && it.result && safe(it.result.url); if (r) b.push(`<a class="btn" href="${esc(r)}" target="_blank" rel="noopener">${esc(it.result.label || "Open result")}</a>`);
  return b.join("");
}
const replied = it => { const r = reps[it.id]; return r && (Date.parse(r.at)||0) >= (Date.parse(it.updated)||0); };
let flashId = null, tasksScrolled = false;
function card(it){
  const st = it.state === "running" && it.steps && it.steps.total > 0 ? Math.max(0, Math.min(it.steps.done, it.steps.total)) : null;
  return `<article class="card ${esc(it.state)}${flashId === it.id ? " moved" : ""}"><span class="dot" aria-hidden="true"></span>
    <div class="t"><span>${esc(it.title)}${it.byYou ? `<span class="tag">Resolved by you</span>` : ""}${!it.byYou && replied(it) ? `<span class="tag">Replied</span>` : ""}</span>${it.updated ? `<time>${esc(ago(it.updated))}</time>` : ""}</div>
    <div>${esc(it.line)}</div>${it.detail && it.state !== "done" ? `<div class="x">${esc(it.detail)}</div>` : ""}
    ${st !== null ? `<div class="steps"><span class="tr"><i style="width:${Math.round(st/it.steps.total*100)}%"></i></span>${st} of ${it.steps.total} steps</div>` : ""}
    <div class="links">${btns(it,false)}</div></article>`;
}
function render(){
  const draft = $("qa") ? $("qa").value : null;
  const all = items(), by = {check:[],running:[],done:[]};
  for (const it of all) (by[it.state] || by.running).push(it);
  for (const k in by) by[k].sort((a,b) => (Date.parse(b.updated)||0) - (Date.parse(a.updated)||0));
  // Shared links between work items, questions and Up next moves keep the tabs in sync both ways.
  const LK = {}; const link = (a, b) => { (LK[a] = LK[a] || new Set()).add(b); (LK[b] = LK[b] || new Set()).add(a); };
  for (const x of [...arr(data.items), ...arr(data.questions), ...allTasks()]) if (x && x.id) for (const y of arr(x.links)) link(x.id, y);
  const lk = id => [...(LK[id] || [])];
  const itemDone = id => { const it = all.find(i => i.id === id); return !!it && it.state === "done"; };
  const qsAll = arr(data.questions).filter(q => q && q.id);
  const ownAns = q => !!(ans[q.id] || q.answer);
  const qs = qsAll, isAns = q => ownAns(q) || lk(q.id).some(itemDone), qOpen = qs.filter(q => !isAns(q)).length;
  const c = by.check.length, r = by.running.length, parts = [];
  if (c) parts.push(`<b>${c} ${c===1?"thing needs":"things need"} your check</b>`);
  if (qOpen) parts.push(`<b>${qOpen} open ${qOpen===1?"question":"questions"}</b>`);
  parts.push(r ? `${r} running` : "nothing running");
  parts.push(`${by.done.length} done`);
  $("sum").innerHTML = parts.join(", ") + ".";

  const rd = arr(data.roadmap); let ni = rd.findIndex(s => s.state === "now"); if (ni < 0) ni = rd.map(s => s.state).lastIndexOf("done");
  $("road").innerHTML = (rd.length > 1 && ni > 0 ? `<span class="fill" style="width:${(ni/(rd.length-1))*(100-100/rd.length)}%;left:${50/rd.length}%"></span>` : "") +
    rd.map(s => `<li class="s-${esc(s.state)}"${s.state==="now" ? ' aria-current="step"' : ""}><div class="n"></div><b>${esc(s.name)}</b><small>${esc(s.note)}</small></li>`).join("");
  $("road").style.gridTemplateColumns = `repeat(${rd.length || 1},minmax(0,1fr))`; $("road").style.setProperty("--inset", (50 / (rd.length || 1)) + "%");

  const lane = (k, list) => list.length ? list.map(card).join("") : `<div class="empty">${k === "check" ? "Nothing is waiting on you." : "Nothing is running right now."}</div>`;
  const nx = allTasks().filter(n => n && n.id), autoDone = n => lk(n.id).some(id => itemDone(id) || qsAll.some(q => q.id === id && isAns(q))), nOpen = nx.filter(n => !mdone[n.id] && !autoDone(n)), nFin = nx.filter(n => mdone[n.id] || autoDone(n));
  $("next").innerHTML = nOpen.length ? nOpen.map(n => `<div class="mv"><div><b>${esc(n.title)}</b><span>${esc(reqs[n.id] ? "Started " + ago(reqs[n.id].at) : n.why)}</span></div><div class="acts"><button type="button" class="p" data-start="${esc(n.id)}">${reqs[n.id] ? "Start again" : "Start"}</button><button type="button" class="ok" data-mdone="${esc(n.id)}"${db ? "" : " disabled"}>Done</button></div></div>`).join("") : `<div class="empty">You're all caught up. New suggestions will show here.</div>`;
  $("nextdone").innerHTML = nFin.length ? `<div class="sub">Completed</div><div class="next">${nFin.map(n => `<div class="mv fin"><div><b>${esc(n.title)}</b><span>${mdone[n.id] ? "Done " + esc(ago(mdone[n.id].at)) : ""}</span></div>${mdone[n.id] ? `<div class="acts"><button type="button" data-mundo="${esc(n.id)}">Undo</button></div>` : ""}</div>`).join("")}</div>` : "";
  const tState = n => (mdone[n.id] || autoDone(n) || n.state === "done") ? "done" : (n.state === "now" || reqs[n.id]) ? "now" : "next";
  const tl = nx.map(n => ({n, st:tState(n)})), ord = {done:0, now:1, next:2};
  tl.sort((a, b) => ord[a.st] - ord[b.st]);
  const lastDone = tl.map(x => x.st).lastIndexOf("done");
  const lbl = {done:"Done", now:"In progress", next:"Next"};
  const acts = x => x.st === "next" ? `<button type="button" class="p sm" data-start="${esc(x.n.id)}">Start</button><button type="button" class="ok sm" data-mdone="${esc(x.n.id)}"${db ? "" : " disabled"}>Done</button>`
    : x.st === "now" ? `<button type="button" class="ok sm" data-mdone="${esc(x.n.id)}"${db ? "" : " disabled"}>Done</button>`
    : mdone[x.n.id] ? `<button type="button" class="sm ghost" data-mundo="${esc(x.n.id)}">Undo</button>` : "";
  const firstOpen = tl.findIndex(x => x.st !== "done");
  $("tasks").innerHTML = tl.map((x, i) => (i === firstOpen && i > 0 ? `<li class="here" aria-hidden="true"><span>Now</span></li>` : "") + `<li class="s-${x.st}"><span class="n" aria-hidden="true"></span><span class="tt"><b>${esc(x.n.title)}</b><small>${lbl[x.st]}${x.st === "now" && reqs[x.n.id] ? " · started " + esc(ago(reqs[x.n.id].at)) : ""}</small></span><span class="ta">${acts(x)}</span></li>`).join("");
  if (!tasksScrolled && tl.length) { tasksScrolled = true; requestAnimationFrame(() => { const el = document.querySelector("#tasks .here") || document.querySelector("#tasks .s-now, #tasks .s-next"); const tr = $("trk"); if (el && tr) tr.scrollTop = Math.max(0, el.offsetTop - 120); }); }
  $("b-next").textContent = nOpen.length || ""; $("b-work").textContent = (c + r) || ""; $("b-questions").textContent = qOpen || "";
  $("ovcheck").innerHTML = lane("check", by.check);
  const gl = [["check", c, c === 1 ? "needs your check" : "need your check", "work"], ["q", qOpen, qOpen === 1 ? "open question" : "open questions", "questions"], ["r", r, "running", "work"], ["n", nOpen.length, "up next", "next"]];
  $("glance").innerHTML = gl.map(g => `<button type="button" class="gl" data-go="${g[3]}"><b>${g[1]}</b><span>${g[2]}</span></button>`).join("");

  $("lanes").innerHTML = `<div class="lane"><h3>Needs your check <span class="c">${c}</span></h3>${lane("check", by.check)}</div>
    <div class="lane"><h3>Running <span class="c">${r}</span></h3>${lane("running", by.running)}</div>
    <div class="lane"><button type="button" class="fold" id="fold" aria-expanded="${doneOpen}" aria-controls="donelist"><span class="chev" aria-hidden="true"></span>Done <span class="h">${by.done.length}${doneOpen ? "" : " · Show"}</span></button><div id="donelist"${doneOpen ? "" : " hidden"}>${by.done.length ? by.done.map(card).join("") : `<div class="empty">Nothing finished yet.</div>`}</div></div>`;

  $("qc").textContent = qOpen ? `${qOpen}` : "";
  const qItem = q => {
    const a = ans[q.id] || (q.answer ? {text:q.answer} : null), ed = editQ === q.id;
    const op = arr(q.options);
    const multi = +q.multi > 1, sel = picks[q.id] || [];
    const opts = op.length && !ed ? `<div class="opts">${op.map((o, i) => `<button type="button" class="opt${(multi ? sel.includes(i) : a && a.text === o.label) ? " on" : ""}" ${multi ? `data-pick="${esc(q.id)}" aria-pressed="${sel.includes(i)}"` : `data-choose="${esc(q.id)}"`} data-i="${i}"${db ? "" : " disabled"}><b>${q.ranked ? (i + 1) + ". " : ""}${esc(o.label)}${(Array.isArray(q.rec) ? q.rec.includes(i) : q.rec === i) ? `<span class="rec">Recommended</span>` : ""}</b><span>${esc(o.note)}</span></button>`).join("")}</div>${multi ? `<div class="row" style="margin-bottom:10px"><button type="button" class="p" data-sendpicks="${esc(q.id)}"${sel.length && db ? "" : " disabled"}>Send ${sel.length || ""} ${sel.length === 1 ? "pick" : "picks"}</button><span class="x" style="display:inline;align-self:center">${sel.length}/${+q.multi}</span></div>` : ""}` : "";
    return `<div class="q"><div class="x" style="font-size:12.5px;margin-bottom:4px">${esc(q.from || "")}</div><p class="qt">${esc(q.q)}</p>${q.note && !a ? `<p class="x" style="margin:-4px 0 10px">${esc(q.note)}</p>` : ""}${a && !ed ? "" : opts}${a && !ed ? `<p class="ans">${op.some(o => o.label === a.text) ? "You chose" : "You answered"}: ${esc(a.text)}</p>` : ""}
      ${ed ? `<textarea id="qa" aria-label="Your answer">${esc(a ? a.text : "")}</textarea><div class="row"><button type="button" class="p" data-save="${esc(q.id)}">Save answer</button><button type="button" data-cancel="1">Cancel</button></div>`
           : `<div class="row"><button type="button" class="${a ? "" : "ok"}" data-answer="${esc(q.id)}"${db ? "" : " disabled"}>${op.length ? (a ? "My own answer" : "My own idea") : (a ? "Edit answer" : "Answer")}</button>${safe(q.thread) ? `<a class="btn" href="${esc(q.thread)}" target="_blank" rel="noopener">${esc(q.from || "Open thread")}</a>` : ""}</div>`}</div>`;
  };
  const topicOf = q => q.topic || "Other";
  const topics = [...new Set(qs.map(topicOf))].sort((a, b) => a === "Other" ? 1 : b === "Other" ? -1 : a.localeCompare(b));
  if (topicF !== "all" && !topics.includes(topicF)) topicF = "all";
  const inF = q => topicF === "all" || topicOf(q) === topicF;
  const grouped = list => topics.map(t => { const g = list.filter(q => topicOf(q) === t); return g.length ? `<div class="tg"><h4>${esc(t)} <span class="c">${g.length}</span></h4>${g.map(qItem).join("")}</div>` : ""; }).join("");
  const chips = topics.length > 1 ? `<div class="chips" role="group" aria-label="Filter by topic"><button type="button" class="chip" data-topic="all" aria-pressed="${topicF === "all"}">All</button>${topics.map(t => { const n = qs.filter(q => topicOf(q) === t && !isAns(q)).length; return `<button type="button" class="chip" data-topic="${esc(t)}" aria-pressed="${topicF === t}">${esc(t)}${n ? ` <span class="b">${n}</span>` : ""}</button>`; }).join("")}</div>` : "";
  const qO = qs.filter(q => (!isAns(q) || editQ === q.id) && inF(q)), qA = qs.filter(q => isAns(q) && editQ !== q.id && inF(q));
  $("qs").innerHTML = chips + (qO.length ? grouped(qO) : `<div class="empty">${topicF === "all" ? "No open questions. New ones from any thread will show up here." : "No open questions in this topic."}</div>`) +
    `<div class="lane" style="margin-top:20px"><button type="button" class="fold" id="afold" aria-expanded="${ansOpen}" aria-controls="alist"><span class="chev" aria-hidden="true"></span>Answered <span class="h">${qA.length}${ansOpen ? "" : " · Show"}</span></button><div id="alist"${ansOpen ? "" : " hidden"}>${qA.length ? grouped(qA) : `<div class="empty">Nothing answered yet.</div>`}</div></div>`;
  if (draft !== null && $("qa")) $("qa").value = draft;

  const openQs = qs.filter(q => !isAns(q));
  const nrow = (kind, id, title, sub) => `<button type="button" class="nrow" data-reply="${esc(kind + id)}"><span class="ni ${kind ? "qq" : "ck"}" aria-hidden="true">${kind ? "?" : ""}</span><span class="nt"><b>${esc(title)}</b><small>${esc(sub)}</small></span><span class="na">${kind ? "Answer" : "Reply"}</span></button>`;
  const needRows = by.check.map(it => nrow("", it.id, it.title, "Your check")).concat(openQs.map(q => nrow("q:", q.id, q.q, q.topic || "Question")));
  $("nyc").textContent = needRows.length || "";
  $("needs").innerHTML = needRows.length ? `<div class="list">${needRows.join("")}</div>` : `<div class="clear"><span class="ok-ic" aria-hidden="true"></span><b>You're all caught up</b></div>`;
  $("ovqc").textContent = openQs.length ? String(openQs.length) : "";
  $("ovq").innerHTML = openQs.length ? openQs.slice(0, 3).map(q => `<div class="ovq"><div><b>${esc(q.q)}</b><span>${esc(q.topic || "Other")}${arr(q.options).length ? " · " + arr(q.options).length + " options" : ""}</span></div><button type="button" class="p" data-go="questions">Answer</button></div>`).join("") + (openQs.length > 3 ? `<button type="button" data-go="questions">See all ${openQs.length}</button>` : "") : `<div class="empty">No open questions.</div>`;
  $("ovnext").innerHTML = nOpen.length ? nOpen.slice(0, 3).map(n => `<div class="mv"><div><b>${esc(n.title)}</b><span>${esc(reqs[n.id] ? "Started " + ago(reqs[n.id].at) : n.why)}</span></div><div class="acts"><button type="button" class="p" data-start="${esc(n.id)}">${reqs[n.id] ? "Start again" : "Start"}</button><button type="button" class="ok" data-mdone="${esc(n.id)}"${db ? "" : " disabled"}>Done</button></div></div>`).join("") : `<div class="empty">You're all caught up.</div>`;
  const day = iso => { const t = Date.parse(iso); if (isNaN(t)) return ""; const d0 = new Date(t); return d0.toDateString() === new Date().toDateString() ? "Today" : d0.toLocaleDateString([], {month:"short", day:"numeric"}); };
  $("files").innerHTML = arr(data.files).map((f, i) => {
    const u = safe(f.url), inner = `<div class="ic">${ICON[f.kind] || ICON.doc}</div><b>${esc(f.title)}</b><div class="meta2">${f.at ? `<time>${esc(day(f.at))}</time>` : "<span></span>"}<span class="go">${u ? "Open" : "Download"}</span></div>`;
    if (u) return `<a class="ft" href="${esc(u)}" target="_blank" rel="noopener">${inner}</a>`;
    if (f.path) return `<button type="button" class="ft" data-file="${i}">${inner}</button>`;
    return "";
  }).join("") || `<div class="empty">No files yet.</div>`;

  const today = new Date().toDateString();
  const feed = arr(data.activity).filter(a => a && a.at).sort((a,b) => Date.parse(b.at) - Date.parse(a.at));
  const todays = feed.filter(a => new Date(a.at).toDateString() === today).slice(0, 30);
  $("ovfeed").innerHTML = feed.slice(0, 4).map(a => `<li class="${Date.now()-Date.parse(a.at) < 3600000 ? "new" : ""}"><time>${esc(clock(a.at))}</time><span>${esc(a.text)}</span></li>`).join("") || `<li><span></span><span class="x">No activity yet.</span></li>`;
  const tItem = a => `<li class="k-${esc(a.kind || "build")}"><div class="dt">${ICON[a.kind] || ICON.build}</div><span>${esc(a.text)}</span><time>${esc(clock(a.at))}</time></li>`;
  $("ovfeed").className = "tl"; $("ovfeed").innerHTML = feed.slice(0, 4).map(tItem).join("");
  const earlier = feed.filter(a => new Date(a.at).toDateString() !== today).slice(0, 20);
  $("feed").innerHTML = (todays.length ? `<div class="tlh">Today</div><ul class="tl">${todays.map(tItem).join("")}</ul>` : "") + (earlier.length ? `<div class="tlh">Earlier</div><ul class="tl">${earlier.map(tItem).join("")}</ul>` : "") || `<div class="empty">No activity yet.</div>`;

  const w = data.updated ? "Updated " + ago(data.updated) : "";
  $("when").textContent = live && checkedAt ? "Live · checked " + ago(checkedAt) : (w ? w + " · saved copy" : "Saved copy");
  $("when").title = data.updated ? "Last change " + ago(data.updated) : "";
  if (openId) { const dr = $("rt") ? $("rt").value : null; fillDlg(); if (dr && $("rt")) $("rt").value = dr; }
  if (editQ && $("qa") && document.activeElement !== $("qa")) $("qa").focus();
}
function fillQDlg(q){
  $("dt").textContent = q.q; $("ds").textContent = q.topic || "";
  const ops = arr(q.options), isRec = i => Array.isArray(q.rec) ? q.rec.includes(i) : q.rec === i;
  $("dbody").innerHTML = (q.note ? `<div class="sec"><h5>What's happening</h5><p>${esc(q.note)}</p></div>` : "") +
    `<div class="sec"><h5>Your answer</h5>${ops.length ? `<div class="ropts">${ops.map((o, i) => `<button type="button" class="opt${isRec(i) ? " recd" : ""}" data-ropt="${i}"${db || cm ? "" : " disabled"}><b>${esc(o.label)}${isRec(i) ? `<span class="rec">Recommended</span>` : ""}</b></button>`).join("")}</div>` : ""}<textarea class="pt" id="rt" aria-label="My own answer" placeholder="My own answer" style="min-height:84px"></textarea><div class="links"><button type="button" class="p" id="rsend">Send answer</button></div></div>`;
  $("da").innerHTML = safe(q.thread) ? `<a class="btn" href="${esc(q.thread)}" target="_blank" rel="noopener">Open thread</a>` : "";
}
const dlgQ = () => openId && openId.startsWith("q:") ? arr(data.questions).find(q => q.id === openId.slice(2)) : null;
function fillDlg(){
  if (openId && openId.startsWith("t:")) {
    const n = allTasks().find(x => x.id === openId.slice(2)); if (!n) { $("dlg").close(); return; }
    const row = document.querySelector(`#tasks [data-reply="${CSS.escape(openId)}"]`), st = row ? row.parentNode.className.split(" ")[0].slice(2) : "next";
    $("dt").textContent = n.title; $("ds").textContent = "";
    $("dbody").innerHTML = `<div class="sec"><h5>Status</h5><p>${st === "done" ? "Done" : st === "now" ? "In progress" : "Next"}${reqs[n.id] ? " · started " + esc(ago(reqs[n.id].at)) : ""}</p></div>`;
    const b = [];
    if (st === "next") b.push(`<button type="button" class="p" data-start="${esc(n.id)}">Start</button>`);
    if (st !== "done") b.push(`<button type="button" class="ok" data-mdone="${esc(n.id)}"${db ? "" : " disabled"}>Mark done</button>`);
    if (mdone[n.id]) b.push(`<button type="button" data-mundo="${esc(n.id)}">Undo done</button>`);
    if (st === "now") b.push(`<button type="button" data-start="${esc(n.id)}">Send a note</button>`);
    $("da").innerHTML = b.join(""); return;
  }
  if (openId && openId.startsWith("q:")) { const q = dlgQ(); if (!q) { $("dlg").close(); return; } return fillQDlg(q); }
  const it = items().find(i => i.id === openId); if (!it) { $("dlg").close(); return; }
  $("dt").textContent = it.title;
  $("ds").textContent = (it.byYou ? "Resolved by you" : NAMES[it.state] || "Running") + (it.updated ? " · " + ago(it.updated) : "");
  const sm = arr(it.summary).length ? it.summary : [it.line, it.detail].filter(Boolean);
  const hap = it.happening ? `<p>${esc(it.happening)}</p>` : `<ul>${sm.map(x => `<li>${esc(x)}</li>`).join("")}</ul>`;
  const r = reps[it.id], open = it.state !== "done", run = it.state === "running";
  const ops = arr(it.options);
  $("dbody").innerHTML = `<div class="sec"><h5>What's happening</h5>${hap}</div>` +
    (it.ask ? `<div class="sec ask"><h5>What we need from you</h5><p>${esc(it.ask)}</p></div>` : "") +
    (open ? `<div class="sec"><h5>${run ? "Interrupt with a reply" : "Your reply"}</h5>${r ? `<p class="ans">You replied: ${esc(r.text)}</p>` : ""}${ops.length ? `<div class="ropts">${ops.map((o, i) => `<button type="button" class="opt${o.recommended ? " recd" : ""}" data-ropt="${i}"${db || cm ? "" : " disabled"}><b>${esc(o.label)}${o.recommended ? `<span class="rec">Recommended</span>` : ""}</b></button>`).join("")}</div>` : ""}<textarea class="pt" id="rt" aria-label="My own reply" placeholder="${run ? "This stops the running work and tells Claude what to change" : "My own reply"}" style="min-height:84px"></textarea><div class="links"><button type="button" class="p" id="rsend">${run ? "Interrupt and send" : "Send reply"}</button></div></div>` : "");
  $("da").innerHTML = btns(it, true);
}
async function sendReply(text, closes){
  const q = dlgQ(); if (q) { text = (text || "").trim(); if (!text) return; $("dlg").close(); openId = null; return saveAns(q.id, text); }
  const it = items().find(i => i.id === openId); text = (text || "").trim(); if (!it || !text) return;
  const prev = reps[it.id]; reps[it.id] = {id:it.id, text, at:new Date().toISOString(), closes:!!closes};
  const wasCheck = it.state === "check", dest = closes ? "Done" : "Running";
  $("dlg").close(); flashId = it.id;
  if (wasCheck && tab === "overview") setTab("work"); else render();
  setTimeout(() => { const el = document.querySelector(".card.moved"); if (el) el.scrollIntoView({block:"center", behavior:"smooth"}); }, 60);
  setTimeout(() => { flashId = null; }, 1800);
  const run = it.state === "running";
  notify(run ? `Interrupt “${it.title}”: stop the running work and do this instead: ${text}` : `Reply on “${it.title}”: ${text}`, wasCheck ? `Moved to ${dest}.` : run ? "Interrupt sent." : "Reply sent.");
  try { await put("replies/" + it.id, reps[it.id]); } catch (e) { if (prev) reps[it.id] = prev; else delete reps[it.id]; render(); }
}
function toast(msg, id){
  $("tm").textContent = msg; undoId = id || null; $("tu").hidden = !id;
  $("toast").classList.add("on"); clearTimeout(tmr); tmr = setTimeout(() => $("toast").classList.remove("on"), 6000);
}
async function tellClaude(el, text){
  // Sends a comment to Claude on this page; it wakes Claude in the project. Falls back to copying.
  if (cm) {
    try {
      if ((await cm.canSendToClaude()) === "available") {
        const target = (el && el.isConnected) ? el : (document.querySelector(`[data-panel="${tab}"] h2`) || document.querySelector("h1"));
        const anchor = await cm.anchorFor(target);
        await cm.sendToClaude({anchor, text});
        return "sent";
      }
    } catch (e) {}
  }
  try { await navigator.clipboard.writeText(text); return "copied"; } catch (e) { return "none"; }
}
function notify(text, done, uid){
  tellClaude(null, text).then(how => toast(how === "sent" ? done + " Claude has been told." : how === "copied" ? done + " A note for Claude is copied: paste it in the project chat." : done, uid));
}
async function put(path, val){ if (!db) throw new Error("no db"); return db.doc(path).set(val); }
async function resolve(id){
  const at = new Date().toISOString(); res[id] = {at}; render();
  const it = arr(data.items).find(i => i.id === id), name = it ? it.title : id; toast(`Marked “${name}” as done.`, id);
  notify(`Resolved from Project status: ${name}. Please mark it done and close its thread.`, "Resolved.", id);
  try { await put("resolved/" + id, {id, at, resolved:true}); } catch (e) { delete res[id]; render(); toast("Couldn't save that. Try again."); }
}
async function unresolve(id){
  const keep = res[id]; delete res[id]; render(); toast("Moved back.");
  const it = arr(data.items).find(i => i.id === id);
  notify(`Undid resolve in Project status: ${it ? it.title : id}. It is not done yet; please reopen it.`, "Moved back.");
  try { await db.doc("resolved/" + id).delete(); } catch (e) { res[id] = keep; render(); toast("Couldn't undo that. Try again."); }
}
function start(id){
  if ($("dlg").open) $("dlg").close();
  const n = allTasks().find(x => x.id === id); if (!n) return;
  startId = id; $("pdt").textContent = n.title; $("pt").value = (reqs[id] && reqs[id].request) || n.request || "";
  $("pd").showModal(); $("pt").focus();
}
async function go(){
  const id = startId, text = ($("pt").value || "").trim(); if (!id || !text) return;
  const n = allTasks().find(x => x.id === id), el = document.querySelector(`[data-start="${CSS.escape(id)}"]`);
  $("pgo").disabled = true;
  const how = await tellClaude(el && el.closest(".mv"), `Start this from Project status (“${n ? n.title : id}”):\n\n${text}`);
  $("pgo").disabled = false; $("pd").close();
  reqs[id] = {id, request:text, at:new Date().toISOString(), via:how}; render();
  toast(how === "sent" ? "Sent to Claude. It will start this in the project." : how === "copied" ? "Copied. Paste it in the project chat to start now." : "Saved. Claude will pick it up next time it works here.");
  try { await put("requests/" + id, reqs[id]); } catch (e) { toast("Copied, but couldn't save it here."); }
}
async function markMove(id, on, el){
  if ($("dlg").open) $("dlg").close();
  const keep = mdone[id];
  if (on) mdone[id] = {at:new Date().toISOString()}; else delete mdone[id];
  render(); toast(on ? "Marked done." : "Moved back.");
  const n = allTasks().find(x => x.id === id), name = n ? n.title : id;
  notify(on ? `Done from my side (Tasks): ${name}. Please update the project.` : `Undid Done in Tasks: ${name}. It is not done yet.`, on ? "Marked done." : "Moved back.");
  try { if (on) await put("movesdone/" + id, {id, at:mdone[id].at}); else await db.doc("movesdone/" + id).delete(); }
  catch (e) { if (keep) mdone[id] = keep; else delete mdone[id]; render(); toast("Couldn't save that. Try again."); }
}
const TABS = ["overview","work","questions","files","activity"];
function setTab(t, focus){
  tab = TABS.includes(t) ? t : "overview";
  for (const p of document.querySelectorAll("[data-panel]")) p.hidden = p.dataset.panel !== tab;
  for (const b of document.querySelectorAll("[data-tab]")) { const on = b.dataset.tab === tab; b.setAttribute("aria-selected", on); b.tabIndex = on ? 0 : -1; if (on && focus) b.focus(); }
  const sel = document.querySelector(`[data-tab="${tab}"]`); if (sel) sel.scrollIntoView({block:"nearest", inline:"nearest"});
  if (location.hash.slice(1) !== tab) { try { history.replaceState(null, "", "#" + tab); } catch (e) {} }
}
async function saveAns(id, given){
  const text = (given != null ? given : ($("qa") ? $("qa").value : "") || "").trim(); if (!text) return;
  const prev = ans[id]; ans[id] = {text, at:new Date().toISOString()}; editQ = null; render(); toast("Answer saved.");
  const qs = arr(data.questions), qi = qs.findIndex(q => q.id === id), q = qs[qi];
  notify(`Answer to question ${qi + 1} (${q ? q.from || "" : ""}) from Project status:\nQ: ${q ? q.q : id}\nA: ${text}`, "Answer saved.");
  try { await put("answers/" + id, {id, text, at:ans[id].at}); } catch (e) { if (prev) ans[id] = prev; else delete ans[id]; render(); toast("Couldn't save that answer. Try again."); }
}
document.addEventListener("click", e => {
  const t = e.target.closest("button,[data-file]"); if (!t) return;
  const d = t.dataset;
  if (d.topic) { topicF = d.topic; render(); }
  else if (d.tab) setTab(d.tab);
  else if (d.go) { setTab(d.go); window.scrollTo({top:0}); }
  else if (d.mdone) markMove(d.mdone, true, t.closest(".mv"));
  else if (d.mundo) markMove(d.mundo, false);
  else if (t.id === "afold") { ansOpen = !ansOpen; render(); $("afold").focus(); }
  else if (t.id === "fold") { doneOpen = !doneOpen; render(); $("fold").focus(); }
  else if (d.reply) { openId = d.reply; fillDlg(); if (!$("dlg").open) $("dlg").showModal(); const f = document.querySelector("#dbody .ropts button") || $("rt"); if (f) f.focus(); }
  else if (d.ropt !== undefined) { const q = dlgQ(); if (q) { const o = arr(q.options)[+d.ropt]; if (o) sendReply(o.label); } else { const it = items().find(i => i.id === openId), o = it && arr(it.options)[+d.ropt]; if (o) sendReply(o.label, !!o.closes); } }
  else if (t.id === "rsend") sendReply($("rt") ? $("rt").value : "");
  else if (d.sum) { openId = d.sum; fillDlg(); if (!$("dlg").open) $("dlg").showModal(); }
  else if (d.res) resolve(d.res);
  else if (d.undo) unresolve(d.undo);
  else if (d.start) start(d.start);
  else if (d.answer) { editQ = d.answer; render(); }
  else if (d.save) saveAns(d.save);
  else if (d.pick) { const q = arr(data.questions).find(x => x.id === d.pick), i = +d.i, cur = picks[d.pick] || []; if (q) { picks[d.pick] = cur.includes(i) ? cur.filter(x => x !== i) : cur.length < +q.multi ? [...cur, i] : cur; render(); } }
  else if (d.sendpicks) { const q = arr(data.questions).find(x => x.id === d.sendpicks), sel = picks[d.sendpicks] || []; if (q && sel.length) { const text = sel.map(i => arr(q.options)[i].label).join(", "); delete picks[d.sendpicks]; saveAns(d.sendpicks, text); } }
  else if (d.choose) { const q = arr(data.questions).find(x => x.id === d.choose), o = q && arr(q.options)[+d.i]; if (o) saveAns(d.choose, o.label); }
  else if (d.cancel) { editQ = null; render(); }
  else if (d.file !== undefined) {
    const f = arr(data.files)[+d.file];
    if (!files || !f) { toast("Files aren't available in this view."); return; }
    files.download(f.path).catch(err => { if (!err || err.code !== "declined") toast("Couldn't get that file. Try again."); });
  }
});
$("pgo").addEventListener("click", go);
$("px").addEventListener("click", () => $("pd").close());
$("pcancel").addEventListener("click", () => $("pd").close());
$("pd").addEventListener("click", e => { if (e.target === $("pd")) $("pd").close(); });
$("tabs").addEventListener("keydown", e => {
  if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
  const i = TABS.indexOf(tab) + (e.key === "ArrowRight" ? 1 : -1); setTab(TABS[(i + TABS.length) % TABS.length], true); e.preventDefault();
});
window.addEventListener("hashchange", () => setTab(location.hash.slice(1)));
$("dx").addEventListener("click", () => $("dlg").close());
$("dlg").addEventListener("close", () => { openId = null; });
$("dlg").addEventListener("click", e => { if (e.target === $("dlg")) $("dlg").close(); });
$("tu").addEventListener("click", () => { if (undoId) unresolve(undoId); $("toast").classList.remove("on"); });

async function load(){
  if (!files) return;
  for (const p of pathOk ? [pathOk] : PATHS){
    try {
      const r = await files.read(p); pathOk = p; live = true; checkedAt = new Date().toISOString();
      if (r.revision !== lastRev){ lastRev = r.revision; const j = JSON.parse(new TextDecoder().decode(r.bytes)); if (j && Array.isArray(j.items)) data = j; }
      render(); return;
    } catch (e) {
      if (e && e.code === "not_granted"){ live = false; $("note").textContent = "This page couldn't read the project's files, so it shows the copy saved when it was last published."; render(); return; }
      if (e && e.code === "rate_limited") return;
    }
  }
  render();
}
function watch(col, set){
  try { db.collection(col).onSnapshot(snap => { const n = {}; for (const d of snap.docs){ const v = d.data(); const k = (v && v.id) || d.id; if (v && k) n[k] = v; } set(n); render(); }, () => {}); } catch (e) {}
}
setTab(location.hash.slice(1));
render();
setInterval(render, 60000);
$("refresh").addEventListener("click", () => { $("when").textContent = "Refreshing…"; load(); });
(async () => {
  try { cm = await claude.use("comments"); } catch (e) { cm = null; }
  try { db = await claude.use("db"); } catch (e) { db = null; }
  if (db){ watch("resolved", n => { res = n; }); watch("answers", n => { ans = n; }); watch("requests", n => { reqs = n; }); watch("movesdone", n => { mdone = n; }); watch("replies", n => { reps = n; }); }
  render();
})();
(async () => {
  try { files = await claude.use("files"); } catch (e) { files = null; }
  if (!files){ $("note").textContent = "This view can't read the project's files, so it shows the copy saved when it was last published."; render(); return; }
  await load();
  setInterval(() => { if (document.visibilityState === "visible" && pathOk) load(); }, 60000);
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible" && pathOk) load(); });
})();
}
