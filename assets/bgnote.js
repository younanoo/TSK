/* جدد وعتقاء — ملاحظات الخلفية التاريخية داخل صفحة الأصحاح (تجربة على test_Rom.html).
   ملف مستقل (لا يغيّر app.js): في وضع «دراسة» فقط يضيف زرًّا صغيرًا «الخلفية» عند أول آية في كل مقطع له خلفية،
   والضغط عليه يفتح لوحة (نفس شكل لوحات الموقع) فيها الملاحظة القصيرة، و«اقرأ أكثر»، ورابط المقال.
   البيانات: assets/bgn/index.js + assets/bgn/<السفر>/<الأصحاح>.js، يولّدها _tools/build_bgnotes.js من مقالات backgrounds/.
   المفتاح في ⚙: «علامات الخلفية التاريخية» (tsklib:bgn، الافتراضي شغّال). */
(function(){
  "use strict";
  const m0 = location.pathname.match(/\/(?:test_)?([1-3]?[A-Za-z]{2,3})\.html$/);
  const BOOK = m0 && m0[1]; if (!BOOK) return;
  const BASE = "assets/bgn/", VER = "1";
  const sget = (k, d) => { try { const v = localStorage.getItem("tsklib:" + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } };
  const sset = (k, v) => { try { localStorage.setItem("tsklib:" + k, JSON.stringify(v)); } catch (e) {} };
  const esc = s => String(s).replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
  const ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 21l18 0"/><path d="M4 21v-15a2 2 0 0 1 2 -2h12a2 2 0 0 1 2 2v15"/><path d="M9 21v-8a3 3 0 0 1 6 0v8"/></svg>';
  const isOn = () => sget("bgn", true) !== false;

  /* ---------- تحميل عند الطلب ---------- */
  const loaded = {};
  function load(src, cb){
    if (loaded[src] === true) return cb();
    if (loaded[src]) return loaded[src].push(cb);
    loaded[src] = [cb];
    const el = Object.assign(document.createElement("script"), {src});
    el.onload = () => { const q = loaded[src]; loaded[src] = true; q.forEach(f => f()); };
    el.onerror = () => { delete loaded[src]; el.remove(); };
    document.head.appendChild(el);
  }
  const chapters = () => (window.BGNI && window.BGNI[BOOK]) || [];
  const data = c => window.BGN && window.BGN[BOOK + "." + c];

  /* ---------- CSS ---------- */
  document.head.appendChild(Object.assign(document.createElement("style"), {id: "bgncss", textContent: `
  .cvf .bgm{position:relative;display:inline-flex;align-items:center;gap:5px;min-height:34px;margin:0;padding:4px 12px;border-radius:999px;
    border:1px solid var(--line);background:var(--paper);color:var(--heading);font:600 13px var(--ui);white-space:nowrap;cursor:pointer}
  .cvf .bgm::after{content:"";position:absolute;inset:-6px -3px}
  .cvf .bgm svg{width:16px;height:16px;flex:none;color:var(--gold)}
  .cvf .bgm:hover,.cvf .bgm:focus-visible{border-color:var(--gold);background:var(--gold-soft);outline:none}
  .bgn-sheet{--fixed:#2F7A50;--likely:#2F5D9E;--debate:#B4532A}
  [data-theme="dark"] .bgn-sheet{--fixed:#6FC394;--likely:#8DB4EE;--debate:#F09A70}
  @media (prefers-color-scheme:dark){:root:not([data-theme="light"]) .bgn-sheet{--fixed:#6FC394;--likely:#8DB4EE;--debate:#F09A70}}
  .bgn-sheet .bgn-n+.bgn-n{border-top:1px solid var(--line);margin-top:16px;padding-top:14px}
  .bgn-sheet .bgn-r{margin:0 0 6px;font:700 14px var(--ui);color:var(--gold)}
  .bgn-sheet .bgn-s{margin:0;font:400 17px/1.95 var(--ui);color:var(--ink)}
  .bgn-sheet .bgn-s q{font-family:var(--script);font-size:19px;quotes:"«" "»"}
  .bgn-sheet .tag{display:inline-flex;align-items:center;gap:5px;font:600 12px var(--ui);line-height:22px;padding:0 9px 0 10px;border-radius:999px;vertical-align:2px;
    margin-inline-start:4px;white-space:nowrap;border:1px solid color-mix(in srgb,currentColor 35%,transparent);background:color-mix(in srgb,currentColor 9%,transparent)}
  .bgn-sheet .tag::before{content:"";width:6px;height:6px;border-radius:50%;background:currentColor;flex:none}
  .bgn-sheet .t-f{color:var(--fixed)}.bgn-sheet .t-l{color:var(--likely)}.bgn-sheet .t-d{color:var(--debate)}
  .bgn-sheet sup a{font:600 11px var(--ui);color:var(--muted);text-decoration:none}
  .bgn-d{margin-top:12px;border:1px solid var(--line);border-radius:12px;background:var(--bg)}
  .bgn-d>summary{display:flex;align-items:center;gap:8px;min-height:48px;padding:6px 14px;cursor:pointer;font:600 14.5px var(--ui);color:var(--heading);list-style:none}
  .bgn-d>summary::-webkit-details-marker{display:none}
  .bgn-d>summary::before{content:"+";flex:none;width:22px;height:22px;line-height:20px;text-align:center;border-radius:50%;border:1px solid var(--gold);color:var(--gold);font:600 15px var(--ui)}
  .bgn-d[open]>summary::before{content:"−"}
  .bgn-d>summary small{display:block;font:500 12.5px var(--ui);color:var(--muted)}
  .bgn-d>summary:focus-visible{outline:2px solid var(--gold);outline-offset:-2px;border-radius:12px}
  .bgn-m{padding:0 14px 12px;font:400 15.5px/1.95 var(--ui);color:var(--ink)}
  .bgn-m p{margin:0 0 10px}.bgn-m ul{margin:0 0 10px;padding-inline-start:20px}.bgn-m li{margin-bottom:4px}
  .bgn-m .verse{font-family:var(--script);font-size:18.5px;line-height:2;background:var(--gold-soft);border-radius:12px;padding:10px 14px;margin:10px 0}
  .bgn-m .verse cite{display:block;font:500 13px var(--ui);font-style:normal;color:var(--gold);margin-top:2px}
  .bgn-all{display:inline-flex;align-items:center;gap:6px;min-height:44px;margin-top:14px;font:600 14.5px var(--ui);color:var(--gold);text-decoration:none}
  .bgn-all:hover{text-decoration:underline}
  `}));

  /* ---------- اللوحة ---------- */
  let scrim, sheet, lastFocus = null;
  function ensureSheet(){
    if (sheet) return;
    scrim = Object.assign(document.createElement("div"), {className: "uxt-scrim bgn-scrim"});
    sheet = Object.assign(document.createElement("div"), {className: "uxt-sheet bgn-sheet"});
    sheet.setAttribute("role", "dialog"); sheet.setAttribute("aria-modal", "true"); sheet.setAttribute("aria-labelledby", "bgnT");
    document.body.append(scrim, sheet);
    scrim.addEventListener("click", closeSheet);
    sheet.addEventListener("click", e => { if (e.target.closest(".uxt-x")) closeSheet(); });
    addEventListener("keydown", e => { if (e.key === "Escape" && sheet.classList.contains("on")) closeSheet(); });
    addEventListener("hashchange", closeSheet); addEventListener("popstate", closeSheet);
  }
  function closeSheet(){
    if (!sheet || !sheet.classList.contains("on")) return;
    scrim.classList.remove("on"); sheet.classList.remove("on");
    document.documentElement.style.overflow = "";
    if (lastFocus && document.contains(lastFocus)) lastFocus.focus();
  }
  function openNotes(c, v){
    const D = data(c); if (!D) return;
    const notes = D.n.filter(x => x.v.includes(v)); if (!notes.length) return;
    ensureSheet(); lastFocus = document.activeElement;
    const page = "backgrounds/" + D.p + ".html";
    const one = notes.length === 1;
    const body = notes.map(x => {
      const mo = x.m && D.m[x.m];
      return `<div class="bgn-n">${one ? "" : `<p class="bgn-r">${esc(x.r)}</p>`}<p class="bgn-s">${x.h}</p>` +
        (mo ? `<details class="bgn-d"><summary><span>اقرأ أكثر<small>${esc(mo.t)}</small></span></summary><div class="bgn-m">${mo.h}</div></details>` : "") + `</div>`;
    }).join("");
    const first = notes[0].m;
    sheet.innerHTML = `<div class="grab"></div><div class="shd"><h3 id="bgnT">الخلفية التاريخية${one ? `<span class="usub">${esc(notes[0].r)}</span>` : ""}</h3><button class="uxt-x" aria-label="إغلاق">✕</button></div>` +
      `<div class="sbd">${body}<a class="bgn-all" href="${page}#${first || "texts"}" target="tskbg">اقرأ المقال كاملًا ←</a></div>`;
    sheet.scrollTop = 0;
    scrim.classList.add("on"); sheet.classList.add("on");
    document.documentElement.style.overflow = "hidden";
    setTimeout(() => { const x = sheet.querySelector(".uxt-x"); x && x.focus(); }, 60);
  }
  document.addEventListener("click", e => {
    const b = e.target.closest && e.target.closest(".bgm"); if (!b) return;
    e.preventDefault(); openNotes(+b.dataset.c, +b.dataset.v);
  });

  /* ---------- العلامات ---------- */
  function where(){
    const m = decodeURIComponent(location.hash.slice(1)).match(/^\/([1-3]?[A-Za-z]{2,3})\/ch\/(\d+)$/);
    return m && m[1] === BOOK ? +m[2] : 0;
  }
  /* على الشاشات الضيقة الأزرار تنزل سطرين: نزوّد المسافة تحت نص الآية حتى لا تغطّيه (للآيات التي عليها العلامة فقط) */
  function fit(w){
    const cv = w.querySelector(".cv[data-gk]"), foot = w.querySelector(".cvf"); if (!cv || !foot) return;
    cv.style.paddingBottom = "";
    if (foot.querySelector(".bgm") && foot.offsetHeight > 44) cv.style.paddingBottom = (foot.offsetHeight + 26) + "px";
  }
  function clear(main){ main.querySelectorAll(".bgm").forEach(x => { const w = x.closest(".cvw"); x.remove(); w && fit(w); }); }
  function mark(main, c){
    const D = data(c); if (!D) return;
    const by = {}; D.n.forEach(x => x.v.forEach(v => (by[v] = by[v] || []).push(x)));
    main.querySelectorAll(".cvlist.umode-study .cvw").forEach(w => {
      const cv = w.querySelector(".cv[data-gk]"), foot = w.querySelector(".cvf"); if (!cv || !foot || foot.querySelector(".bgm")) return;
      const m = cv.dataset.gk.match(/\.(\d+):(\d+)$/); if (!m || +m[1] !== c || !by[+m[2]]) return;
      const ref = by[+m[2]].map(x => x.r).join("، ");
      const b = document.createElement("button"); b.type = "button"; b.className = "bgm"; b.dataset.c = c; b.dataset.v = m[2];
      b.setAttribute("aria-label", "الخلفية التاريخية: " + ref); b.title = "الخلفية التاريخية: " + ref;
      b.innerHTML = ICON + "<span>الخلفية</span>";
      foot.prepend(b); fit(w);
    });
  }
  let busy = false;
  function apply(){
    busy = false;
    const main = document.getElementById("main"); if (!main) return;
    const c = where();
    if (!c || !isOn() || !main.querySelector(".cvlist.umode-study")) return clear(main);
    load(BASE + "index.js?v=" + VER, () => {
      if (!chapters().includes(c)) return;
      load(BASE + BOOK + "/" + c + ".js?v=" + VER, () => { if (where() === c && isOn()) mark(main, c); });
    });
  }
  const schedule = () => { if (!busy) { busy = true; requestAnimationFrame(apply); } };

  /* ---------- المفتاح في ⚙ «إعدادات العرض» (وضع «دراسة» فقط، وللأسفار التي لها خلفيات) ---------- */
  function setOn(v){
    sset("bgn", !!v);
    const sw = document.getElementById("bgnSw"); if (sw) sw.setAttribute("aria-checked", String(!!v));
    schedule();
  }
  new MutationObserver(() => {
    const t = document.getElementById("uxtSheetT");
    if (!t || t.textContent.trim() !== "إعدادات العرض" || document.getElementById("bgnSw")) return;
    if (!chapters().length || !document.querySelector("#main .cvlist.umode-study")) return;
    const body = t.closest(".shd") && t.closest(".shd").parentNode.querySelector(".sbd"); if (!body) return;
    const sec = document.createElement("div"); sec.className = "uxt-sec";
    sec.innerHTML = `<h4>الخلفية التاريخية</h4><button type="button" class="usw" id="bgnSw" role="switch" aria-checked="${isOn()}"><span>علامات الخلفية التاريخية عند الآيات</span><i aria-hidden="true"></i></button>`;
    body.append(sec);
    sec.querySelector("#bgnSw").addEventListener("click", () => setOn(!isOn()));
  }).observe(document.body, {childList: true, subtree: true});

  function start(){
    const main = document.getElementById("main"); if (!main) return setTimeout(start, 200);
    new MutationObserver(schedule).observe(main, {childList: true, subtree: true});
    addEventListener("hashchange", schedule);
    addEventListener("resize", () => main.querySelectorAll(".bgm").forEach(x => fit(x.closest(".cvw"))));
    load(BASE + "index.js?v=" + VER, schedule);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
