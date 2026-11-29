/* CrownPVP staff panel shell: sidebar, top bar, page transitions, counters and the confirm dialog.
   It only wraps the existing page. Authentication, permissions and data stay in the page's own scripts. */
(() => {
  if (!document.body.classList.contains("panel-page")) return;
  const page = document.body.dataset.page || "";
  const ico = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const I = {
    dash: ico('<rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/>'),
    staff: ico('<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.6-3.6 3.2-5.5 6.5-5.5s5.9 1.9 6.5 5.5"/><path d="M16 4.7a3.5 3.5 0 0 1 0 6.6M18 14.8c2 .6 3.2 2.3 3.5 5.2"/>'),
    app: ico('<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M9 12h6M9 16h6"/>'),
    rep: ico('<path d="M5 21V4M5 4h12l-2 4 2 4H5"/>'),
    appeal: ico('<path d="M12 3 4 6v6c0 4.5 3.2 7.6 8 9 4.8-1.4 8-4.5 8-9V6z"/><path d="m9 12 2 2 4-4"/>'),
    player: ico('<circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2"/>'),
    ban: ico('<circle cx="12" cy="12" r="9"/><path d="m5.6 5.6 12.8 12.8"/>'),
    log: ico('<path d="M4 6h16M4 12h16M4 18h10"/>'),
    bell: ico('<path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 21h4"/>'),
    cog: ico('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3h0a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5h0a1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8v0a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>'),
    out: ico('<path d="M15 4h4a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1h-4M10 8l-4 4 4 4M6 12h10"/>'),
    search: ico('<circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2"/>'),
    menu: ico('<path d="M4 7h16M4 12h16M4 17h16"/>')
  };
  window.PN_ICONS = I;

  /* key, label, href, icon, kind ("tab" = a tab of dashboard.html) */
  const NAV = [
    ["overview", "Dashboard", "dashboard.html#overview", I.dash, "tab"],
    ["staff", "Staff Management", "dashboard.html#staff", I.staff, "tab"],
    ["applications", "Applications", "dashboard.html#applications", I.app, "tab"],
    ["reports", "Reports", "dashboard.html#reports", I.rep, "tab"],
    ["appeals", "Appeals", "dashboard.html#appeals", I.appeal, "tab"],
    ["--"],
    ["player", "Player Management", "player.html", I.player, "page"],
    ["punishments", "Punishments", "punishments.html", I.ban, "page"],
    ["audit", "Activity Logs", "dashboard.html#audit", I.log, "tab"],
    ["alerts", "Announcements", "alerts.html", I.bell, "page"],
    ["profile", "Settings", "profile.html", I.cog, "page"]
  ];
  const TITLES = { overview: "Dashboard", staff: "Staff Management", applications: "Applications", reports: "Reports", appeals: "Appeals", audit: "Activity Logs" };

  /* ---- build the shell around the existing <main> ---- */
  const main = document.querySelector("main");
  const acct = document.getElementById("acct-slot");
  const bg = document.createElement("div"); bg.className = "pn-bg"; bg.setAttribute("aria-hidden", "true"); bg.innerHTML = "<i></i><i></i><i></i>";
  const shell = document.createElement("div"); shell.className = "pn";
  shell.innerHTML = `
    <aside class="pn-side" id="pn-side" aria-label="Staff navigation">
      <a class="pn-brand" href="index.html" aria-label="CrownPVP website"><img src="assets/logo-crownpvp-sm.webp" alt="CrownPVP"><span>Staff<b>Panel</b></span></a>
      <nav class="pn-nav" id="pn-nav"><i class="pn-ind" id="pn-ind"></i>${NAV.map(n => n[0] === "--" ? `<div class="pn-sep">Moderation</div>` :
        `<a href="${n[2]}" data-k="${n[0]}" data-kind="${n[4]}">${n[3]}<span>${n[1]}</span></a>`).join("")}</nav>
      <div class="pn-foot"><a href="index.html">${I.out}<span>Back to website</span></a></div>
    </aside>
    <div class="pn-main">
      <header class="pn-top">
        <button class="pn-menu" id="pn-menu" type="button" aria-label="Open navigation" aria-controls="pn-side">${I.menu}</button>
        <span class="pn-title" id="pn-title">Staff Panel</span>
        <form class="pn-search" id="pn-search" role="search">${I.search}<input type="search" name="q" maxlength="16" autocomplete="off" placeholder="Look up a player" aria-label="Look up a player"></form>
        <div class="pn-top-r" id="pn-top-r"></div>
      </header>
      <div class="pn-content" id="pn-content"></div>
    </div>
    <div class="pn-scrim" id="pn-scrim"></div>`;
  document.body.prepend(shell); document.body.prepend(bg);
  const content = shell.querySelector("#pn-content");
  if (main) content.append(main);
  if (acct) shell.querySelector("#pn-top-r").append(acct);
  document.body.classList.add("pn-ready");

  const nav = shell.querySelector("#pn-nav"), ind = shell.querySelector("#pn-ind"), title = shell.querySelector("#pn-title");
  const links = [...nav.querySelectorAll("a")];
  const state = { tabs: null, counts: {}, tab: "" };

  /* ---- active state + sliding indicator ---- */
  function currentKey() {
    if (page === "dashboard") return state.tab || location.hash.slice(1) || "overview";
    return page;
  }
  function paint() {
    const key = currentKey();
    links.forEach(a => {
      const tab = a.dataset.kind === "tab";
      a.hidden = !!(tab && state.tabs && !state.tabs.includes(a.dataset.k));
      const on = a.dataset.k === key && !a.hidden;
      a.classList.toggle("on", on);
      if (on) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
      let ct = a.querySelector(".ct"); const n = tab ? state.counts[a.dataset.k] : 0;
      if (n) { if (!ct) { ct = document.createElement("em"); ct.className = "ct"; ct.style.fontStyle = "normal"; a.append(ct); } if (ct.textContent !== String(n)) ct.textContent = n; }
      else if (ct) ct.remove();
    });
    title.textContent = TITLES[key] || document.title.replace(/\s*\|.*$/, "") || "Staff Panel";
    const active = links.find(a => a.classList.contains("on"));
    if (!active) { ind.style.opacity = 0; return; }
    ind.style.opacity = 1; ind.style.height = active.offsetHeight + "px"; ind.style.transform = `translateY(${active.offsetTop}px)`;
  }
  document.addEventListener("panel:state", e => { Object.assign(state, e.detail || {}); paint(); });
  addEventListener("hashchange", () => { if (page === "dashboard") { state.tab = location.hash.slice(1) || state.tab; paint(); } });
  addEventListener("resize", paint);
  paint(); requestAnimationFrame(() => requestAnimationFrame(paint));
  if (document.fonts?.ready) document.fonts.ready.then(paint);

  /* ---- page transition when leaving to another page ---- */
  document.addEventListener("click", e => {
    const a = e.target.closest("a[href]"); if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || a.target === "_blank") return;
    let u; try { u = new URL(a.href, location.href); } catch { return; }
    if (u.origin !== location.origin || (u.pathname === location.pathname && u.hash)) return;
    if (u.pathname === location.pathname && u.search === location.search) return;
    e.preventDefault(); content.style.transition = "opacity .18s, transform .18s"; content.style.opacity = "0"; content.style.transform = "translateY(-6px)";
    setTimeout(() => { location.href = a.href; }, 170);
  });
  addEventListener("pageshow", e => { if (e.persisted) { content.style.opacity = ""; content.style.transform = ""; } });

  /* ---- mobile sidebar ---- */
  const setOpen = on => { document.body.classList.toggle("pn-open", on); shell.querySelector("#pn-menu").setAttribute("aria-expanded", String(on)); };
  shell.querySelector("#pn-menu").addEventListener("click", () => setOpen(!document.body.classList.contains("pn-open")));
  shell.querySelector("#pn-scrim").addEventListener("click", () => setOpen(false));
  nav.addEventListener("click", () => setOpen(false));

  /* ---- player lookup ---- */
  shell.querySelector("#pn-search").addEventListener("submit", e => {
    e.preventDefault(); const q = e.target.q.value.replace(/[^A-Za-z0-9_]/g, "").slice(0, 16); if (q) location.href = "player.html?name=" + encodeURIComponent(q);
  });

  /* ---- button ripple ---- */
  document.addEventListener("pointerdown", e => {
    const b = e.target.closest(".pn-content .btn, .pn-dialog .btn"); if (!b || b.disabled) return;
    const r = b.getBoundingClientRect(), d = Math.max(r.width, r.height), s = document.createElement("span");
    s.className = "ripple"; s.style.cssText = `width:${d}px;height:${d}px;left:${e.clientX - r.left - d / 2}px;top:${e.clientY - r.top - d / 2}px`;
    b.append(s); setTimeout(() => s.remove(), 600);
  });

  /* ---- animated counters and bars ---- */
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  function countUp(el) {
    const to = Number(el.dataset.count); el.dataset.done = "1";
    if (!Number.isFinite(to) || reduce || to === 0) { el.textContent = Number.isFinite(to) ? to.toLocaleString("en-US") : el.textContent; return; }
    const t0 = performance.now(), dur = 900;
    const step = t => { const p = Math.min(1, (t - t0) / dur), v = Math.round(to * (1 - Math.pow(1 - p, 3))); el.textContent = v.toLocaleString("en-US"); if (p < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }
  function enhance(root) {
    root.querySelectorAll?.("[data-count]:not([data-done])").forEach(countUp);
    root.querySelectorAll?.("[data-w]:not([data-done])").forEach(el => { el.dataset.done = "1"; requestAnimationFrame(() => requestAnimationFrame(() => { el.style.width = el.dataset.w + "%"; })); });
    root.querySelectorAll?.("[data-h]:not([data-done])").forEach(el => { el.dataset.done = "1"; requestAnimationFrame(() => requestAnimationFrame(() => { el.style.height = el.dataset.h + "%"; })); });
  }
  new MutationObserver(list => { for (const m of list) m.addedNodes.forEach(n => { if (n.nodeType === 1) enhance(n); }); }).observe(content, { childList: true, subtree: true });
  enhance(content);

  /* ---- glass confirmation dialog (promise based) ---- */
  function confirmDialog(message, opts = {}) {
    return new Promise(resolve => {
      const prev = document.activeElement;
      const m = document.createElement("div"); m.className = "pn-modal"; m.setAttribute("role", "presentation");
      m.innerHTML = `<div class="pn-dialog" role="alertdialog" aria-modal="true" aria-labelledby="pn-dt" aria-describedby="pn-dd"><h3 id="pn-dt"></h3><p id="pn-dd"></p><div class="row"><button type="button" class="btn ghost" data-r="0">Cancel</button><button type="button" class="btn" data-r="1"></button></div></div>`;
      m.querySelector("#pn-dt").textContent = opts.title || "Please confirm";
      m.querySelector("#pn-dd").textContent = message;
      m.querySelector('[data-r="1"]').textContent = opts.ok || "Confirm";
      document.body.append(m); requestAnimationFrame(() => m.classList.add("on")); m.querySelector('[data-r="1"]').focus();
      const done = v => { document.removeEventListener("keydown", key, true); m.classList.remove("on"); setTimeout(() => { m.remove(); prev?.focus?.(); }, 200); resolve(v); };
      const key = e => {
        if (e.key === "Escape") { e.preventDefault(); done(false); }
        if (e.key === "Tab") { const f = [...m.querySelectorAll("button")], i = f.indexOf(document.activeElement); e.preventDefault(); f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus(); }
      };
      document.addEventListener("keydown", key, true);
      m.addEventListener("click", e => { if (e.target === m) done(false); const b = e.target.closest("[data-r]"); if (b) done(b.dataset.r === "1"); });
    });
  }
  window.PN = { confirm: confirmDialog, countUp: enhance };
})();
