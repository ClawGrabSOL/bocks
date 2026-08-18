/* $BOCKS - Grok AI bot landing interactivity */
(() => {
  const CYCLE_SECONDS = 180; // bot scans every ~3 min
  const STOCKS = ["NVDA", "TSLA", "AMZN", "META", "AAPL", "MSFT", "SPCX"];

  // ---------- Year ----------
  const yr = document.getElementById("yr");
  if (yr) yr.textContent = new Date().getFullYear();

  // ---------- Nav scroll state + mobile ----------
  const nav = document.getElementById("nav");
  const toggle = document.getElementById("nav-toggle");
  const mobile = document.getElementById("nav-mobile");
  const onScroll = () => {
    if (window.scrollY > 8) nav.classList.add("scrolled");
    else nav.classList.remove("scrolled");
  };
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });
  toggle.addEventListener("click", () => {
    const open = mobile.classList.toggle("open");
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
  });
  mobile.querySelectorAll("a").forEach(a => a.addEventListener("click", () => {
    mobile.classList.remove("open");
    toggle.setAttribute("aria-expanded", "false");
  }));

  // ---------- Copy toast (kept for future CA copy) ----------
  let toast = document.getElementById("copy-toast");
  if (!toast) {
    toast = document.createElement("div");
    toast.id = "copy-toast";
    toast.className = "copy-toast";
    document.body.appendChild(toast);
  }
  function showCopyToast(msg) {
    toast.textContent = msg;
    toast.classList.add("show");
    clearTimeout(showCopyToast._t);
    showCopyToast._t = setTimeout(() => toast.classList.remove("show"), 1800);
  }
  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext !== false) {
      navigator.clipboard.writeText(text).then(
        () => showCopyToast("CA copied"),
        () => fallbackCopy(text)
      );
    } else {
      fallbackCopy(text);
    }
  }
  function fallbackCopy(text) {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand("copy"); showCopyToast("CA copied"); }
    catch { showCopyToast("Copy failed"); }
    document.body.removeChild(ta);
  }
  document.querySelectorAll(".copy-mini").forEach(btn => {
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      const t = btn.dataset.copy;
      if (t) copyText(t);
    });
  });

  // ---------- Smooth scroll for hash links ----------
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener("click", (e) => {
      const id = a.getAttribute("href").slice(1);
      if (!id) return;
      const target = document.getElementById(id);
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });
  });

  // ---------- Next-cycle countdown ----------
  const nextCycleEl = document.getElementById("next-cycle");
  function updateCountdown() {
    const now = Date.now();
    const remainMs = CYCLE_SECONDS * 1000 - (now % (CYCLE_SECONDS * 1000));
    const sec = Math.floor(remainMs / 1000);
    const mm = String(Math.floor(sec / 60)).padStart(2, "0");
    const ss = String(sec % 60).padStart(2, "0");
    if (nextCycleEl) nextCycleEl.textContent = `${mm}:${ss}`;
  }
  updateCountdown();
  setInterval(updateCountdown, 1000);

  // ---------- Live airdrop feed (simulated) ----------
  const tbody = document.getElementById("live-tbody");
  function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
  function randWallet() {
    const chars = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz";
    let s = "";
    for (let i = 0; i < 44; i++) s += chars[Math.floor(Math.random() * chars.length)];
    return s;
  }
  function randSig() {
    const chars = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz";
    let s = "";
    for (let i = 0; i < 88; i++) s += chars[Math.floor(Math.random() * chars.length)];
    return s;
  }
  function shortAddr(a) { return a.slice(0, 4) + "..." + a.slice(-4); }
  function fmtTime(d) {
    const hh = String(d.getHours()).padStart(2, "0");
    const mm = String(d.getMinutes()).padStart(2, "0");
    const ss = String(d.getSeconds()).padStart(2, "0");
    return `${hh}:${mm}:${ss}`;
  }
  function makeRow(t = Date.now()) {
    const stock = pick(STOCKS);
    const amt = (Math.random() * 0.08 + 0.005).toFixed(4);
    return {
      time: new Date(t),
      wallet: randWallet(),
      stock,
      amount: amt,
      sig: randSig(),
    };
  }
  function renderRow(r, fresh = false) {
    const tr = document.createElement("tr");
    if (fresh) tr.className = "fresh";
    const stockCls = r.stock.toLowerCase();
    tr.innerHTML = `
      <td>${fmtTime(r.time)}</td>
      <td><span class="addr-mini">${shortAddr(r.wallet)}</span></td>
      <td><span class="stock-tag ${stockCls}">${r.stock}</span></td>
      <td class="num">${r.amount}</td>
      <td><a class="tx-link" href="https://solscan.io/tx/${r.sig}" target="_blank" rel="noopener">View</a></td>
    `;
    return tr;
  }
  if (tbody) {
    // Seed initial rows
    for (let i = 0; i < 14; i++) {
      tbody.appendChild(renderRow(makeRow(Date.now() - i * 12000 - Math.random() * 8000)));
    }
    // Add fresh rows on interval
    function tickRow() {
      const tr = renderRow(makeRow(), true);
      tbody.prepend(tr);
      while (tbody.children.length > 30) tbody.removeChild(tbody.lastChild);
      setTimeout(tickRow, 4000 + Math.random() * 4000);
    }
    setTimeout(tickRow, 3000);
  }
})();
