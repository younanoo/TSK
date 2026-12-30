#!/usr/bin/env node
/* جدد وعتقاء — ملاحظات الخلفية داخل صفحات الأسفار (تجربة).
   المصدر الوحيد هو مقالات backgrounds/: قسم «نصوص تضيئها الخلفيات» (<ol class="texts">).
   كل <li> فيه: <b>الشاهد</b> ثم الملاحظة القصيرة. ولو عليه data-more="<id>" تُسحب معه فقرة «اقرأ أكثر»
   من العنوان <h3 id="<id>"> في المقال نفسه (حتى العنوان التالي).
   الناتج: assets/bgn/index.js (أي أصحاحات لها ملاحظات) و assets/bgn/<السفر>/<الأصحاح>.js (تُحمَّل عند الطلب).

   الاستعمال:
     node _tools/build_bgnotes.js Rom        يبني صفحة أو أكثر (اسم ملف المقال بلا .html)
     node _tools/build_bgnotes.js --all      يبني كل المقالات
     node _tools/build_bgnotes.js --dry      يفحص كل المقالات ولا يكتب شيئًا */
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, ".."), BG = path.join(ROOT, "backgrounds"), OUT = path.join(ROOT, "assets", "bgn");

/* السفر الافتراضي لكل مقال (لما الشاهد مكتوب بلا اسم سفر) */
const PAGES = {Rom: "Rom", Cor: "1Co", Gal: "Gal", Eph: "Eph", Phi: "Phi", Col: "Col", Th: "1Th", Past: "1Ti", Heb: "Heb",
  Act1: "Act", Act2: "Act", Act3: "Act", Rev1: "Rev", Nativity: "Mat"};
/* اختصارات الأسفار كما تُكتب في المقالات */
const PRE = {"رو": "Rom", "١ كو": "1Co", "٢ كو": "2Co", "غل": "Gal", "أف": "Eph", "في": "Phi", "كو": "Col", "فل": "Phm",
  "١ تس": "1Th", "٢ تس": "2Th", "١ تي": "1Ti", "٢ تي": "2Ti", "تي": "Tit", "عب": "Heb", "أع": "Act", "رؤ": "Rev", "مت": "Mat", "لو": "Luk"};
const NAME = {Rom: "رومية", "1Co": "كورنثوس الأولى", "2Co": "كورنثوس الثانية", Gal: "غلاطية", Eph: "أفسس", Phi: "فيلبي", Col: "كولوسي",
  Phm: "فليمون", "1Th": "تسالونيكي الأولى", "2Th": "تسالونيكي الثانية", "1Ti": "تيموثاوس الأولى", "2Ti": "تيموثاوس الثانية", Tit: "تيطس",
  Heb: "العبرانيين", Act: "أعمال الرسل", Rev: "الرؤيا", Mat: "متى", Luk: "لوقا"};
const ONE = new Set(["Phm"]);   // أسفار من أصحاح واحد: الرقم رقم عدد

const W = s => s.replace(/[٠-٩]/g, d => "٠١٢٣٤٥٦٧٨٩".indexOf(d));
const text = h => h.replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();

/* «١٣: ١–٧» / «٩–١١» / «٣: ٢٢ – ٤: ١» / «١٣: ١٦، ٢٦» / «١: ١٩؛ ٢: ٩» / «١ كو ٦: ١–٨» / «فل ١٨–١٩»
   ← قائمة مقاطع {b,c,v1,v2}. المقطع = مكان علامة (عند v1). null لو الشاهد غير مفهوم. */
function parseRef(raw, def) {
  let book = def; const segs = [], shown = [];
  for (let part of text(raw).split("؛").map(s => s.trim()).filter(Boolean)) {
    const pm = part.match(/^((?:[١٢٣] )?[\u0621-\u064A]+)\s+(.*)$/);
    if (pm) { if (!PRE[pm[1]]) return null; book = PRE[pm[1]]; part = pm[2]; shown.push(NAME[book] + " " + part); }
    else shown.push((shown.length ? "" : NAME[book] + " ") + part);
    const p = W(part).replace(/\s+/g, "").replace(/[–—]/g, "-").replace(/،/g, ",");
    let m;
    const list = (c, vs) => { for (const x of vs.split(",")) { const r = x.match(/^(\d+)(?:-(\d+))?$/); if (!r) return false; segs.push({b: book, c, v1: +r[1], v2: +(r[2] || r[1])}); } return true; };
    if (ONE.has(book)) { if (!list(1, p)) return null; }
    else if ((m = p.match(/^(\d+)(?:-(\d+))?$/))) { for (let c = +m[1]; c <= +(m[2] || m[1]); c++) segs.push({b: book, c, v1: 1, v2: 999}); }
    else if ((m = p.match(/^(\d+):(\d+)-(\d+):(\d+)$/))) { segs.push({b: book, c: +m[1], v1: +m[2], v2: 999}, {b: book, c: +m[3], v1: 1, v2: +m[4]}); }
    else if ((m = p.match(/^(\d+):(.+)$/))) { if (!list(+m[1], m[2])) return null; }
    else return null;
  }
  return segs.length ? {segs, shown: shown.join("؛ ")} : null;
}

/* فقرة «اقرأ أكثر»: من <h3 id> إلى العنوان التالي، بلا صور، وبروابط ترجع للمقال */
function moreBlock(html, id, page) {
  const hm = html.match(new RegExp(`<h3 id="${id}">([\\s\\S]*?)</h3>`)); if (!hm) return null;
  let rest = html.slice(hm.index + hm[0].length);
  const end = rest.search(/<h[23][\s>]|<!-- =|<\/main>|<footer/); if (end >= 0) rest = rest.slice(0, end);
  rest = rest.replace(/<figure[\s\S]*?<\/figure>/g, "").replace(/<div class="gallery">\s*<\/div>/g, "");
  /* وزن الـ div: احذف أي قفل بلا فتح، وأي فتح في الآخر بلا قفل (حدود «.way») */
  const out = []; let depth = 0;
  for (const tk of rest.split(/(<\/?div\b[^>]*>)/)) {
    if (/^<div\b/.test(tk)) { depth++; out.push(tk); }
    else if (/^<\/div/.test(tk)) { if (depth > 0) { depth--; out.push(tk); } }
    else out.push(tk);
  }
  while (depth > 0) { for (let i = out.length - 1; i >= 0; i--) if (/^<div\b/.test(out[i])) { out.splice(i, 1); break; } depth--; }
  return {t: text(hm[1].replace(/<span class="tag[\s\S]*?<\/span>/g, "")), h: links(out.join("").trim(), page)};
}
const links = (h, page) => h.replace(/href="#([^"]+)"/g, `href="backgrounds/${page}.html#$1" target="tskbg"`).replace(/\s*\n\s*/g, " ");

function readPage(page) {
  const html = fs.readFileSync(path.join(BG, page + ".html"), "utf8");
  const ol = html.match(/<ol class="texts">([\s\S]*?)<\/ol>/); if (!ol) return {notes: [], bad: ["لا يوجد <ol class=\"texts\">"]};
  const notes = [], bad = [];
  for (const li of ol[1].matchAll(/<li([^>]*)>([\s\S]*?)<\/li>/g)) {
    const bm = li[2].match(/^\s*<b>([\s\S]*?)<\/b>\s*[—–:-]?\s*/); if (!bm) { bad.push(text(li[2]).slice(0, 40)); continue; }
    const ref = parseRef(bm[1], PAGES[page]); if (!ref) { bad.push(text(bm[1])); continue; }
    const mid = (li[1].match(/data-more="([^"]+)"/) || [])[1];
    const more = mid ? moreBlock(html, mid, page) : null; if (mid && !more) bad.push(`${text(bm[1])}: لا يوجد <h3 id="${mid}">`);
    notes.push({ref, h: links(li[2].slice(bm[0].length).trim(), page), mid: more ? mid : null, more});
  }
  return {notes, bad};
}

const args = process.argv.slice(2), DRY = args.includes("--dry"), ALL = args.includes("--all") || DRY;
const pages = ALL ? Object.keys(PAGES) : args.filter(a => PAGES[a]);
if (!pages.length) { console.log("usage: node _tools/build_bgnotes.js <Page ...> | --all | --dry"); process.exit(1); }

const files = {};   // "Rom/13" → {p, n:[], m:{}}
let total = 0, failed = 0;
for (const page of pages) {
  const {notes, bad} = readPage(page); total += notes.length; failed += bad.length;
  console.log(`${page}: ${notes.length} ملاحظة${bad.length ? " — لم تُفهم: " + bad.join(" | ") : ""}`);
  for (const nt of notes) {
    const by = {};
    for (const s of nt.ref.segs) (by[s.b + "/" + s.c] = by[s.b + "/" + s.c] || []).push(s.v1);
    for (const k in by) {
      const f = files[k] = files[k] || {p: page, n: [], m: {}};
      f.n.push({v: by[k], r: nt.ref.shown, h: nt.h, m: nt.mid || undefined});
      if (nt.mid) f.m[nt.mid] = nt.more;
    }
  }
}
if (DRY) { console.log(`\nالمجموع: ${total} ملاحظة في ${Object.keys(files).length} أصحاحًا، و${failed} لم تُفهم. (فحص فقط)`); process.exit(0); }

const index = {};
for (const k in files) {
  const [b, c] = k.split("/"); (index[b] = index[b] || []).push(+c);
  fs.mkdirSync(path.join(OUT, b), {recursive: true});
  fs.writeFileSync(path.join(OUT, b, c + ".js"), `(window.BGN=window.BGN||{})[${JSON.stringify(b + "." + c)}]=${JSON.stringify(files[k])};\n`);
}
for (const b in index) index[b].sort((x, y) => x - y);
fs.mkdirSync(OUT, {recursive: true});
fs.writeFileSync(path.join(OUT, "index.js"), `window.BGNI=${JSON.stringify(index)};\n`);
console.log(`\nكُتب ${Object.keys(files).length} ملف أصحاح + index.js في assets/bgn/`);
