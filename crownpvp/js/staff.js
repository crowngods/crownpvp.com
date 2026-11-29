/* CrownPVP staff team page. The team comes from the website database (public_staff function), never from a hard-coded list.
   Developer is not a public rank. Empty slots are shown as open positions linking to the application form. */
(() => {
const { $, esc } = CP, N = CP.net;
const TEAM = [
  { id: "manager",   slots: 2, blurb: "Oversees staff operations, reports and appeals." },
  { id: "admin",     slots: 3, blurb: "Reviews serious cases and keeps enforcement fair and consistent." },
  { id: "moderator", slots: 3, blurb: "Investigates reports, moderates chat and handles rule violations." },
  { id: "helper",    slots: 3, blurb: "Welcomes players, answers questions and supports the community." },
  { id: "media",     slots: 3, blurb: "Creates content and spreads the word about CrownPVP." }
];
let members = null;
/* Owners and the developer have their own sections, so they never repeat in the staff tiers, whatever rank the database gives them. */
const leaders = new Set([...(window.CROWN.leadership || []).map(m => m.name), window.CROWN.developer?.name].filter(Boolean).map(n => n.toLowerCase()));

const C = window.CROWN;
const TITLES = { owner: "Owner", coowner: "Co-Owner", developer: "Developer" };
/* Owners and the developer come from js/config.js so they always show, independent of the database. */
const fixed = [
  ["owner", (C.leadership || []).filter(m => m.rank === "owner")],
  ["coowner", (C.leadership || []).filter(m => m.rank === "coowner")],
  ["developer", C.developer ? [{ name: C.developer.name, rank: "developer" }] : []]
];
const head = n => `https://mc-heads.net/avatar/${encodeURIComponent(n)}/80`;
function tile(name, rank, title) {
  const r = N.RANKS[rank];
  return `<article class="tm" style="--rc:${r.color}"><img src="${head(name)}" alt="" width="40" height="40" loading="lazy"><div><b>${esc(name)}</b><span>${esc(title || r.name)}</span></div></article>`;
}
function panel(rank, tiles, extra) {
  return `<section class="tp" style="--rc:${N.RANKS[rank].color}"><h2>${esc(N.RANKS[rank].name)}</h2><div class="tg">${tiles}${extra || ""}</div></section>`;
}
function render() {
  const root = $("#staff"); if (!root) return;
  let html = fixed.filter(([, l]) => l.length).map(([rank, list]) => panel(rank, list.map(m => tile(m.name, rank)).join(""))).join("");
  if (members === null) html += `<div class="skel"></div>`;
  else if (members === false) html += `<div class="empty"><h3>The rest of the team list is unavailable right now</h3><p>Please try again in a moment.</p></div>`;
  else html += TEAM.map(t => {
    const list = members.filter(m => m.staff_rank === t.id), free = Math.max(0, t.slots - list.length);
    if (!list.length && !free) return "";
    const open = free ? `<a class="tm tm-open" href="#apply" data-apply-role="${t.id}"><span class="plus" aria-hidden="true">+</span><div><b>${free} open</b><span>Apply for this role</span></div></a>` : "";
    return panel(t.id, list.map(m => tile(m.username, m.staff_rank, m.position_title)).join(""), open);
  }).join("");
  root.innerHTML = html;
  if (members) {
    const select = $("#application-role");
    if (select) [...select.options].forEach(o => { if (!o.value) return; const t = TEAM.find(x => x.id === o.value); if (!t) return; const free = Math.max(0, t.slots - members.filter(m => m.staff_rank === t.id).length); o.disabled = free < 1; o.textContent = `${N.RANKS[t.id].name} · ${free} open`; });
  }
  const roles = $("#roles"); if (roles) roles.innerHTML = TEAM.map(t => `<article class="role" style="--rc:${N.RANKS[t.id].color}"><b>${esc(N.RANKS[t.id].name)}</b><p>${esc(t.blurb)}</p></article>`).join("");
  document.querySelectorAll("[data-apply-role]").forEach(a => a.addEventListener("click", () => { const s = $("#application-role"); if (s) s.value = a.dataset.applyRole; }));
}

/* Add a player to a role: shown only to ranks with the manage-staff permission. The database enforces who may do what. */
async function manage(auth) {
  const box = $("#manage"); if (!box || !auth.user) return;
  let a = null; try { a = await N.access(auth); } catch { /* not set up */ }
  if (!N.can(a, "staff_manage")) return;
  box.hidden = false;
  $("#role-form").addEventListener("submit", async e => {
    e.preventDefault(); const f = e.target, m = $("#role-msg"), v = n => f.elements[n].value.trim(), btn = f.querySelector("button[type=submit]");
    const say = (t, ok) => { m.className = "kmsg " + (ok ? "ok" : "err"); m.textContent = t; };
    const remove = v("rank") === "__remove"; if (remove && !confirm(`Remove ${v("user")} from staff?`)) return;
    btn.disabled = true;
    const { error } = await auth.sb.rpc("set_staff_rank", { p_username: v("user"), p_rank: remove ? null : v("rank"), p_title: v("title") || null });
    btn.disabled = false;
    if (error) return say(N.friendly(error, "Could not save the role."));
    say(remove ? "Removed from staff." : "Role saved. Reloading...", true); setTimeout(() => location.reload(), 900);
  });
}

render();
CP.authReady.then(async auth => {
  if (!auth) { members = false; render(); return; }
  try { const { data, error } = await auth.sb.rpc("public_staff"); if (error) throw error; members = (data || []).filter(m => N.RANKS[m.staff_rank] && !["developer","owner","coowner"].includes(m.staff_rank) && !leaders.has(String(m.username).toLowerCase())); }
  catch (e) { console.error("Team list error (did you run network-upgrade.sql?)", e); members = false; }
  render();
  manage(auth);
});
document.querySelectorAll("[data-discord]").forEach(a => { a.href = window.CROWN.discord; a.target = "_blank"; a.rel = "noopener"; });
})();
