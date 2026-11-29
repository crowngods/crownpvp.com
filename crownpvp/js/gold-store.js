/* CrownPVP store: simple Gold package list. Uses the shared cart (CP.cart) and checkout from app.js. */
(() => {
  const C = window.CROWN;
  if (!C || document.body.dataset.page !== "store") return;
  const app = document.getElementById("gold-store-app");
  if (!app) return;

  const fmt = n => n.toLocaleString("en-US");
  const money = n => "$" + n.toLocaleString("en-US", { minimumFractionDigits: n % 1 ? 2 : 0 });
  const head = name => `https://mc-heads.net/avatar/${encodeURIComponent(name || "Steve")}/40`;
  const valid = v => /^\w{3,16}$/.test(v);
  const saved = (() => { try { return localStorage.getItem("crown_user") || ""; } catch { return ""; } })();
  const packages = (C.gold || []).map(p => ({ key: p[0], name: p[1], price: p[2], gold: Math.round(p[2] * 250) }));
  const checkout = C.tebexToken ? "Tebex" : C.paypalMe ? "PayPal" : "";

  app.innerHTML = `
    <section class="store-head"><div class="wrap">
      <div><h1>Gold Store</h1><p>Gold is the in-game currency on CrownPVP. Pick a package, enter your Minecraft username and check out. Staff deliver your Gold after the payment is confirmed.</p></div>
      <div class="rate">250 Gold = $1</div>
    </div></section>
    <div class="wrap">
      <div class="store-user">
        <div><b>Minecraft username</b><span>Your Gold is delivered to this account.</span></div>
        <div>
          <div class="store-input"><img id="st-avatar" src="${head(saved)}" alt="" width="40" height="40"><input id="st-user" maxlength="16" autocomplete="off" spellcheck="false" placeholder="Your in-game name" value="${saved.replace(/[&<>"']/g, "")}" aria-label="Minecraft username"></div>
          <p class="store-err" id="st-err" aria-live="polite"></p>
        </div>
      </div>
      <div class="store-grid">${packages.map(p => `
        <div class="pack">
          <div class="pack-top"><span>${p.name}</span></div>
          <div class="pack-amt">${fmt(p.gold)}<small>Gold</small></div>
          <div class="pack-bot"><span class="pack-price">${money(p.price)}</span><button class="btn sm" type="button" data-pack="${p.key}">Add to cart</button></div>
        </div>`).join("")}
      </div>
      <div class="store-info">
        <div><b>How it works</b><p>Add a package, open your cart and pay${checkout ? " with " + checkout : ""}. Include your order code in the payment note.</p></div>
        <div><b>Delivery</b><p>Gold is delivered by staff after payment is confirmed. Keep your order details until you receive it.</p></div>
        <div><b>Need help?</b><p>Ask in store support on <a href="${C.supportChannel || C.discord}" target="_blank" rel="noopener">Discord</a> and include your username and order code.</p></div>
      </div>
    </div>`;

  const input = document.getElementById("st-user"), err = document.getElementById("st-err"), avatar = document.getElementById("st-avatar");
  input.addEventListener("input", () => {
    err.textContent = "";
    const v = input.value.trim();
    if (valid(v)) avatar.src = head(v);
  });
  app.addEventListener("click", e => {
    const btn = e.target.closest("[data-pack]");
    if (!btn) return;
    const name = input.value.trim();
    if (!valid(name)) {
      err.textContent = "Enter your Minecraft username first (3 to 16 letters, numbers or underscores).";
      input.focus();
      input.scrollIntoView({ block: "center", behavior: "smooth" });
      return;
    }
    if (!window.CP?.cart?.add) { err.textContent = "The cart is unavailable right now. Please try again."; return; }
    try { localStorage.setItem("crown_user", name); } catch { /* storage may be blocked */ }
    window.CP.cart.add(btn.dataset.pack);
    btn.classList.add("ghost");
    btn.textContent = "Added";
    setTimeout(() => { btn.classList.remove("ghost"); btn.textContent = "Add to cart"; }, 1400);
  });
  if (new URLSearchParams(location.search).has("paid")) window.CP?.cart.clear();
})();
