/* كراسة الدراسة — نسخة شخصية من السفر: تلوين وملاحظات، والنسخة الأصلية تفضل بلا أي تعديل.
   - الرابط: <السفر>.html?k=<id>&tr=<الترجمة>#/<السفر>/ch/<الأصحاح>. من غير ?k الصفحة هي الأصل.
   - التخزين على الجهاز فقط: localStorage "tsklib:studies" =
     {id:{id,b,bn,name,tr,created,updated,last,gen,hl:{"c:v":{رقم الكلمة:لون}},notes:{"c:v":نص}}}
   - التلوين بـ CSS Custom Highlight API (::highlight)، فما بيتغيّرش DOM النص (geo.js وأرقام سترونج ما بيتأثروش).
   - كل كراسة على ترجمة واحدة. الملف يُحمَّل قبل app.js: الجزء الأول يضبط الترجمة قبل ما app.js يقراها،
     ويرجّع ترجمة القارئ الأصلية لما يخرج من الكراسة.
   - في صفحة قوائمي (body[data-page=lists]) بيضيف تبويب «كراسات الدراسة». */
(function(){
"use strict";
const KEY="tsklib:studies", PREV="tsk-kprev";
const LS={get(k,d){try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}},
          set(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){return false}}};
const all=()=>{const o=LS.get(KEY,{});return o&&typeof o==="object"?o:{}};
function put(k,touch){const o=all();if(touch!==false)k.updated=Date.now();o[k.id]=k;if(!LS.set(KEY,o))toast("تعذّر الحفظ — مساحة التخزين في المتصفح ممتلئة")}
function drop(id){const o=all();delete o[id];LS.set(KEY,o)}
const TRN={alab:"كتاب الحياة",svd:"فاندايك",kjv:"KJV"};
/* [مفتاح, اسم, لون الدائرة, شفافية التظليل] — المفاتيح القديمة (y g b p o) ثابتة عشان الكراسات المحفوظة */
const COLORS=[["y","أصفر","#f5c400",.42],["o","برتقالي","#f08a24",.38],["r","أحمر","#e5484d",.32],["p","وردي","#e85aa6",.32],["v","بنفسجي","#8e5bd8",.32],
  ["b","أزرق","#3b8eea",.32],["c","سماوي","#1fb5c9",.32],["g","أخضر","#3fb950",.34],["n","بني","#a0703f",.34],["k","رمادي","#8b8f98",.36]];
const AN=x=>String(x).replace(/\d/g,d=>"٠١٢٣٤٥٦٧٨٩"[d]);
const esc=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const FILE=location.pathname.split("/").pop()||"";
const TEST=/^test_/.test(FILE);
const PAGE_ABBR=(FILE.match(/^(?:test_)?([1-3][A-Z][a-z]|[A-Z][a-z]{2})\.html$/)||[])[1]||null;   /* Gen، 1Sa، 2Co… */
const pageFor=ab=>(TEST?"test_":"")+ab+".html";
const kHref=(k,c)=>`${pageFor(k.b)}?k=${encodeURIComponent(k.id)}&tr=${k.tr}#/${k.b}/ch/${c||k.last||1}`;
const listsHref=()=>(TEST?"test_":"")+"lists.html?tab=kurasa";
const dateAr=t=>{try{return new Date(t).toLocaleDateString("ar-EG",{day:"numeric",month:"long",year:"numeric"})}catch(e){return ""}};
/* العدد بالعربي مع المعدود: واحد/اثنان/جمع (٣–١٠)/مفرد (١١+) */
const PL=(n,one,two,few,many)=>n===0?"":n===1?one:n===2?two:(n%100>=3&&n%100<=10?AN(n)+" "+few:AN(n)+" "+many);
const statsOf=k=>{const nh=Object.keys(k.hl||{}).length,nn=Object.keys(k.notes||{}).length;
  return [PL(nh,"آية ملوّنة واحدة","آيتان ملوّنتان","آيات ملوّنة","آية ملوّنة"),PL(nn,"ملاحظة واحدة","ملاحظتان","ملاحظات","ملاحظة"),k.gen?"ملاحظة عامة":""].filter(Boolean).join("، ")||"لم تُلوَّن آيات ولم تُكتب ملاحظات بعد"};
const cmpKey=(a,b)=>{const[x1,y1]=a.split(":").map(Number),[x2,y2]=b.split(":").map(Number);return x1-x2||y1-y2};
const ICON=p=>`<svg class="tic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
const IC={
  book:ICON('<path d="M6 4h11a2 2 0 0 1 2 2v12a2 2 0 0 1 -2 2h-11a1 1 0 0 1 -1 -1v-14a1 1 0 0 1 1 -1"/><path d="M9 4v16"/><path d="M13 8h2"/><path d="M13 12h2"/>'),
  pen:ICON('<path d="M3 19h4l10.5 -10.5a2.828 2.828 0 1 0 -4 -4l-10.5 10.5v4"/><path d="M12.5 5.5l4 4"/><path d="M4.5 13.5l4 4"/><path d="M21 15v4h-8l4 -4z"/>'),
  erase:ICON('<path d="M19 20h-10.5l-4.21 -4.3a1 1 0 0 1 0 -1.41l10 -10a1 1 0 0 1 1.41 0l5 5a1 1 0 0 1 0 1.41l-9.2 9.3"/><path d="M18 13.3l-6.3 -6.3"/>'),
  note:ICON('<path d="M13 20l7 -7"/><path d="M13 20v-6a1 1 0 0 1 1 -1h6v-7a2 2 0 0 0 -2 -2h-12a2 2 0 0 0 -2 2v12a2 2 0 0 0 2 2h7"/>'),
  edit:ICON('<path d="M4 20h4l10.5 -10.5a2.828 2.828 0 1 0 -4 -4l-10.5 10.5v4"/><path d="M13.5 6.5l4 4"/>'),
  back:ICON('<path d="M9 14l-4 -4l4 -4"/><path d="M5 10h11a4 4 0 1 1 0 8h-1"/>'),
  plus:ICON('<path d="M12 5v14"/><path d="M5 12h14"/>')
};

/* ---------- ١. قبل app.js: الكراسة المفتوحة وترجمتها ---------- */
const params=new URLSearchParams(location.search);
const KID=params.get("k");
let K=null;
function restorePrev(){let p=null;try{p=sessionStorage.getItem(PREV)}catch(e){}if(!p)return;
  try{const o=JSON.parse(p);Object.keys(o).forEach(x=>{if(o[x]==null)localStorage.removeItem("tsklib:"+x);else localStorage.setItem("tsklib:"+x,o[x])})}catch(e){}
  try{sessionStorage.removeItem(PREV)}catch(e){}}
let MISSING=false;
if(PAGE_ABBR){
  if(KID){K=all()[KID]||null;if(K&&K.b!==PAGE_ABBR)K=null;if(K){K.hl=K.hl||{};K.notes=K.notes||{}}}
  if(K){
    let p=null;try{p=sessionStorage.getItem(PREV)}catch(e){}
    if(!p){const cur={};["tr","corig","inter"].forEach(x=>cur[x]=localStorage.getItem("tsklib:"+x));try{sessionStorage.setItem(PREV,JSON.stringify(cur))}catch(e){}}
    LS.set("tsklib:tr",K.tr);LS.set("tsklib:corig",false);LS.set("tsklib:inter",false);
  }else{
    restorePrev();
    if(KID){MISSING=true;try{history.replaceState(null,"",location.pathname+location.hash)}catch(e){}}
  }
}

/* ---------- ٢. أدوات عامة ---------- */
function toast(m){let t=document.querySelector(".ktoast");if(!t){t=document.createElement("div");t.className="ktoast";t.setAttribute("role","status");document.body.append(t)}
  t.textContent=m;t.classList.add("on");clearTimeout(t._h);t._h=setTimeout(()=>t.classList.remove("on"),2800)}
function el(h){const d=document.createElement("div");d.innerHTML=h.trim();return d.firstElementChild}
function closeSheet(){const s=document.querySelector(".kscrim");if(s){s.remove();document.documentElement.style.overflow=""}}
function sheet(title,html,mount){closeSheet();
  const s=el(`<div class="kscrim"><div class="ksheet" role="dialog" aria-modal="true" aria-labelledby="ksT"><div class="ks-hd"><h3 id="ksT">${title}</h3><button type="button" class="ks-x" aria-label="إغلاق">✕</button></div><div class="ks-bd">${html}</div></div></div>`);
  document.body.append(s);document.documentElement.style.overflow="hidden";
  s.addEventListener("click",e=>{if(e.target===s||e.target.closest(".ks-x"))closeSheet()});
  mount&&mount(s.querySelector(".ks-bd"),s);
  setTimeout(()=>{const f=s.querySelector("[data-kfocus]")||s.querySelector(".ks-x");f&&f.focus()},60);
  return s}
addEventListener("keydown",e=>{if(e.key==="Escape"&&document.querySelector(".kscrim")){e.stopPropagation();closeSheet()}},true);
function bookName(ab){ab=ab||PAGE_ABBR;try{if(typeof AR!=="undefined"&&AR[ab])return AR[ab]}catch(e){}
  return (document.title.split(" — ")[0]||ab).replace(/^(رسالة|سفر|إنجيل)\s+/,"")}
function newId(){return Date.now().toString(36)+Math.random().toString(36).slice(2,6)}
function confirmSheet(title,msg,okLabel,ok){sheet(title,`<p class="kmsg">${msg}</p><div class="kact"><button type="button" class="kbtn danger" data-kok data-kfocus>${okLabel}</button><button type="button" class="kbtn" data-kno>إلغاء</button></div>`,b=>{
  b.querySelector("[data-kok]").onclick=()=>{closeSheet();ok()};b.querySelector("[data-kno]").onclick=closeSheet})}
function renameSheet(k,done){sheet("تغيير اسم الكراسة",`<label class="kf">اسم الكراسة<input type="text" id="kName" maxlength="60" value="${esc(k.name)}" data-kfocus></label><div class="kact"><button type="button" class="kbtn prim" id="kOk">حفظ</button></div>`,b=>{
  const i=b.querySelector("#kName"),go=()=>{const v=i.value.trim();if(!v){i.focus();return}k.name=v;put(k);closeSheet();done&&done()};
  b.querySelector("#kOk").onclick=go;i.addEventListener("keydown",e=>{if(e.key==="Enter")go()})})}

/* ---------- ٣. الكلمات والتلوين ---------- */
/* كلمات نص العدد بالترتيب (من غير أرقام سترونج <sup>): كل كلمة = أجزاء [عقدة نص, بداية, نهاية]، وgap = المسافة اللي قبلها */
function words(cvt){
  const res=[];let idx=-1,inW=false,gap=null;
  const tw=document.createTreeWalker(cvt,NodeFilter.SHOW_TEXT,{acceptNode:n=>n.parentElement&&n.parentElement.closest("sup")?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT});
  let t;while((t=tw.nextNode())){const s=t.data,re=/\s+|\S+/g;let m;
    while((m=re.exec(s))){if(/^\s/.test(m[0])){inW=false;gap=[t,m.index,m.index+m[0].length];continue}
      if(!inW){idx++;res[idx]={i:idx,r:[],gap};gap=null;inW=true}
      res[idx].r.push([t,m.index,m.index+m[0].length])}}
  return res}
const vk=cv=>(cv.dataset.gk||"").split(".").pop();
function caretAt(x,y){
  if(document.caretPositionFromPoint){const p=document.caretPositionFromPoint(x,y);return p&&[p.offsetNode,p.offset]}
  if(document.caretRangeFromPoint){const r=document.caretRangeFromPoint(x,y);return r&&[r.startContainer,r.startOffset]}
  return null}
function wordHit(cvt,e){
  const ws=words(cvt),p=caretAt(e.clientX,e.clientY);
  if(p)for(const w of ws)for(const[nd,a,b]of w.r)if(nd===p[0]&&p[1]>=a&&p[1]<=b)return w.i;
  /* الضغطة على رقم سترونج أو على حافة الكلمة: الكلمة اللي جواها العنصر */
  const sw=e.target.closest&&e.target.closest(".sw,.geo-nm");
  if(sw)for(const w of ws)for(const[nd]of w.r)if(sw.contains(nd))return w.i;
  return -1}
const HL_OK=!!(window.CSS&&CSS.highlights&&typeof Highlight!=="undefined");
function paint(){
  if(!HL_OK)return;
  const sets={};COLORS.forEach(([c])=>sets[c]=[]);
  if(K&&document.body.classList.contains("k-ch")){
    document.querySelectorAll("#main .cvlist .cv[data-gk]").forEach(cv=>{
      const h=K.hl[vk(cv)];if(!h)return;const cvt=cv.querySelector(".cvt");if(!cvt)return;
      const ws=words(cvt);
      ws.forEach(w=>{const col=h[w.i];if(!col||!sets[col])return;
        const add=([nd,a,b])=>{try{const r=new Range();r.setStart(nd,a);r.setEnd(nd,b);sets[col].push(r)}catch(e){}};
        if(w.gap&&w.i>0&&h[w.i-1]===col)add(w.gap);   /* كلمتين جنب بعض بنفس اللون: المسافة بينهم تتلوّن كمان */
        w.r.forEach(add)})})}
  COLORS.forEach(([c])=>{const s=sets[c];if(s.length)CSS.highlights.set("kr-"+c,new Highlight(...s));else CSS.highlights.delete("kr-"+c)})}

/* ---------- ٤. صفحة السفر ---------- */
let TOOL=null, COL=LS.get("tsklib:kcol","y"); if(!COLORS.some(c=>c[0]===COL))COL="y";
let drag=null, suppress=false;
const curCh=()=>{const m=location.hash.match(/^#\/\w+\/(?:ch\/)?(\d+)/);if(m)return +m[1];const cv=document.querySelector("#main .cv[data-gk]");return cv?+vk(cv).split(":")[0]:1};
const mine=()=>Object.values(all()).filter(k=>k.b===PAGE_ABBR).sort((a,b)=>b.updated-a.updated);
function closeUmore(){if(document.querySelector(".umore")){const b=document.getElementById("uMore");b&&b.click()}}

function ensureBar(main){
  let bar=main.querySelector(".kbar");
  const html=`<span class="kb-t">${IC.book}<b>${esc(K.name)}</b><small>${TRN[K.tr]||""}</small></span>
    <button type="button" class="kbtn sm" data-kact="rename" aria-label="تغيير اسم الكراسة" title="تغيير اسم الكراسة">${IC.edit}</button>
    <button type="button" class="kbtn sm ${K.gen?"dot":""}" data-kact="gen" title="مقدمة أو خلاصة لدراستك">${IC.note}<span>ملاحظة عامة</span></button>
    <button type="button" class="kbtn sm" data-kact="exit" title="ارجع لصفحة السفر من غير ألوانك وملاحظاتك">${IC.back}<span>النسخة الأصلية</span></button>`;
  if(!bar){bar=el(`<div class="kbar" role="region" aria-label="كراسة الدراسة"></div>`);
    const sb=main.querySelector(".stickbar");sb?sb.after(bar):main.prepend(bar)}
  if(bar._h!==html){bar.innerHTML=html;bar._h=html}}
function ensureBanner(main){
  const ks=mine();let ban=main.querySelector(".kban");
  if(!ks.length){ban&&ban.remove();return}
  const html=`${IC.book}<span>عندك ${PL(ks.length,"كراسة دراسة","كراستا دراسة","كراسات دراسة","كراسة دراسة")} في هذا السفر</span><span class="sp"></span><button type="button" class="kbtn sm prim" data-klist>افتح</button>`;
  if(!ban){ban=el(`<div class="kban"></div>`);const a=main.querySelector(".umodes")||main.querySelector(".uhead");if(!a)return;a.after(ban)}
  if(ban._h!==html){ban.innerHTML=html;ban._h=html}}
function decorate(main){
  main.querySelectorAll(".cvlist .cv[data-gk]").forEach(cv=>{
    const key=vk(cv),has=!!(K.notes[key]);let b=cv.querySelector(".knote");
    if(has&&!b){b=el(`<button type="button" class="knote" data-knote="${key}" aria-label="ملاحظتك على العدد ${AN(key.split(":")[1])}" title="ملاحظتك">${IC.note}</button>`);
      const n=cv.querySelector(".cvn");n?n.after(b):cv.prepend(b)}
    if(!has&&b)b.remove()})}
function refresh(){
  const main=document.getElementById("main");if(!main)return;
  const isCh=!!main.querySelector(".cvlist .cv[data-gk]")&&!main.querySelector(".cvlist[hidden]");
  document.body.classList.toggle("k-ch",isCh);
  if(K){ensureBar(main);
    if(isCh){const c=curCh();if(c&&K.last!==c){K.last=c;put(K,false)}decorate(main)}
    paint()}
  else if(isCh)ensureBanner(main)}

function buildTools(){
  const t=el(`<div class="ktools" role="toolbar" aria-label="أدوات الكراسة">
    <button type="button" class="kt-b" data-ktool="pen" aria-pressed="false">${IC.pen}<span>قلم</span><i class="kt-cur" aria-hidden="true"></i></button>
    <span class="kt-cols" role="group" aria-label="لون القلم">${COLORS.map(([c,nm,hex])=>`<button type="button" class="kt-c" data-kcol="${c}" style="--kc:${hex}" aria-label="${nm}" title="${nm}" aria-pressed="false"></button>`).join("")}</span>
    <button type="button" class="kt-b" data-ktool="erase" aria-pressed="false">${IC.erase}<span>ممحاة</span></button>
    <button type="button" class="kt-b" data-ktool="note" aria-pressed="false">${IC.note}<span>ملاحظة</span></button>
    <div class="kt-hint" aria-live="polite"></div></div>`);
  document.body.append(t);
  t.addEventListener("click",e=>{
    const c=e.target.closest("[data-kcol]");if(c){COL=c.dataset.kcol;LS.set("tsklib:kcol",COL);setTool("pen");return}
    const b=e.target.closest("[data-ktool]");if(b)setTool(TOOL===b.dataset.ktool?null:b.dataset.ktool)});
  syncTools()}
const HINT={pen:"اختر لونًا، ثم اضغط على كلمة لتلوينها أو على رقم العدد لتلوين الآية كلها. اضغط «قلم» مرة أخرى للرجوع للقراءة.",
  erase:"اضغط على كلمة لمسح لونها، أو على رقم العدد لمسح ألوان الآية كلها.",
  note:"اضغط على أي آية لتكتب ملاحظتك عليها."};
function setTool(x){TOOL=x;syncTools();if(x==="pen"&&!HL_OK)toast("التلوين يحتاج نسخة أحدث من المتصفح")}
function syncTools(){const t=document.querySelector(".ktools");if(!t)return;
  t.querySelectorAll("[data-ktool]").forEach(b=>b.setAttribute("aria-pressed",String(TOOL===b.dataset.ktool)));
  t.querySelectorAll("[data-kcol]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.kcol===COL)));
  t.querySelector(".kt-hint").textContent=TOOL?HINT[TOOL]:"";
  t.style.setProperty("--kcur",(COLORS.find(c=>c[0]===COL)||COLORS[0])[2]);
  document.body.classList.toggle("k-tool",!!TOOL);document.body.classList.toggle("k-pen",TOOL==="pen")}

function setRange(key,a,b,col){const h=K.hl[key]||(K.hl[key]={});for(let i=Math.min(a,b);i<=Math.max(a,b);i++){if(col)h[i]=col;else delete h[i]}if(!Object.keys(h).length)delete K.hl[key]}
function wholeVerse(key,cvt){const n=words(cvt).length,h=K.hl[key]||{};
  if(TOOL==="erase"||(n&&[...Array(n).keys()].every(i=>h[i]===COL)))delete K.hl[key];
  else{const nh={};for(let i=0;i<n;i++)nh[i]=COL;K.hl[key]=nh}
  put(K);paint()}
function verseText(key){const cv=[...document.querySelectorAll("#main .cv[data-gk]")].find(x=>vk(x)===key);const t=cv&&cv.querySelector(".cvt");if(!t)return "";
  const c=t.cloneNode(true);c.querySelectorAll("sup").forEach(x=>x.remove());return c.textContent.replace(/\s+/g," ").trim()}
function noteSheet(key){
  const gen=key==="_",[c,v]=gen?[]:key.split(":"),cur=gen?(K.gen||""):(K.notes[key]||""),vt=gen?"":verseText(key);
  sheet(gen?"ملاحظة عامة على الكراسة":`ملاحظتك على ${esc(bookName())} ${AN(c)}: ${AN(v)}`,
    `${vt?`<blockquote class="kvt">${esc(vt)}</blockquote>`:gen?`<p class="kmsg">اكتب هنا مقدمة لدراستك أو خلاصتها، أو أي فكرة عامة عن السفر.</p>`:""}
     <textarea id="kNote" placeholder="اكتب ملاحظتك…" data-kfocus>${esc(cur)}</textarea>
     <div class="kact"><button type="button" class="kbtn prim" id="kOk">تم</button>${cur?`<button type="button" class="kbtn danger" id="kDel">احذف الملاحظة</button>`:""}<span class="ksaved" aria-live="polite"></span></div>`,b=>{
    const ta=b.querySelector("#kNote"),sv=b.querySelector(".ksaved");let tm=0;
    const save=()=>{const val=ta.value.replace(/\s+$/,"");if(gen)K.gen=val;else{if(val)K.notes[key]=val;else delete K.notes[key]}put(K);sv.textContent="حُفظت";refresh()};
    ta.addEventListener("input",()=>{sv.textContent="";clearTimeout(tm);tm=setTimeout(save,500)});
    b.querySelector("#kOk").onclick=()=>{clearTimeout(tm);save();closeSheet()};
    const d=b.querySelector("#kDel");d&&(d.onclick=()=>{clearTimeout(tm);if(gen)K.gen="";else delete K.notes[key];put(K);closeSheet();refresh();toast("حُذفت الملاحظة")})})}
function newSheet(){
  const n=mine().length+1,bn=bookName();
  let trs=["alab","svd","kjv"],cur="svd";
  try{if(typeof trAvail==="function")trs=trAvail().filter(x=>TRN[x]);if(typeof trCur==="function")cur=trCur()}catch(e){}
  if(!trs.includes(cur))cur=trs[0];
  sheet("كراسة دراسة جديدة",`<p class="kmsg">نسخة خاصة بك من ${esc(bn)}: لوّن فيها الكلمات واكتب ملاحظاتك، وصفحة السفر الأصلية تبقى كما هي. تُحفظ على هذا الجهاز فقط.</p>
    <label class="kf">اسم الكراسة<input type="text" id="kName" maxlength="60" value="كراسة ${esc(bn)} ${AN(n)}" data-kfocus></label>
    <div class="kf"><span>الترجمة</span><div class="ktrs" role="radiogroup">${trs.map(t=>`<label><input type="radio" name="ktr" value="${t}" ${t===cur?"checked":""}><span>${TRN[t]}</span></label>`).join("")}</div>
    <small>كل كراسة على ترجمة واحدة، حتى تبقى الألوان على نفس الكلمات.</small></div>
    <div class="kact"><button type="button" class="kbtn prim" id="kOk">${IC.plus} ابدأ الكراسة</button></div>`,b=>{
    const i=b.querySelector("#kName");
    const go=()=>{const name=i.value.trim()||`كراسة ${bn} ${AN(n)}`,tr=(b.querySelector("input[name=ktr]:checked")||{}).value||cur,now=Date.now();
      const k={id:newId(),b:PAGE_ABBR,bn,name,tr,created:now,updated:now,last:curCh(),gen:"",hl:{},notes:{}};
      put(k);closeSheet();restorePrev();location.href=kHref(k)};
    b.querySelector("#kOk").onclick=go;i.addEventListener("keydown",e=>{if(e.key==="Enter")go()})})}
function kRow(k){return `<span class="kli-t"><b>${esc(k.name)}</b><small>${TRN[k.tr]||""} — ${statsOf(k)}<br>آخر تعديل ${dateAr(k.updated)}</small></span>`}
function listSheet(){
  const ks=mine();
  sheet(`كراسات ${esc(bookName())}`,`${ks.map(k=>`<a class="kli ${K&&K.id===k.id?"on":""}" href="${kHref(k)}" data-kopen="${k.id}">${IC.book}${kRow(k)}</a>`).join("")}
    <div class="kact"><button type="button" class="kbtn prim" id="kNew" data-kfocus>${IC.plus} كراسة دراسة جديدة</button><a class="kbtn" href="${listsHref()}">كل كراساتي ←</a></div>`,b=>{
    b.querySelector("#kNew").onclick=newSheet;
    b.querySelectorAll("[data-kopen]").forEach(a=>a.addEventListener("click",()=>{if(!K)restorePrev()}))})}
function exitK(){restorePrev();location.href=location.pathname+location.hash}
function addMore(m){
  const VV=!!document.querySelector("#main .verse-card");
  const h=(K?`<button type="button" role="menuitem" data-klist>${IC.book} كراسات هذا السفر</button><button type="button" role="menuitem" data-kexit>${IC.back} النسخة الأصلية</button>`
    :`<button type="button" role="menuitem" data-knew>${IC.book} كراسة دراسة جديدة</button>${mine().length?`<button type="button" role="menuitem" data-klist>${IC.book} كراساتي في هذا السفر</button>`:""}`);
  if(VV&&!K&&!mine().length)return;
  m.insertAdjacentHTML("afterbegin",h)}

function onClick(e){
  const t=e.target;if(!t||!t.closest)return;
  if(t.closest(".kscrim,.ktools"))return;
  let x;
  if((x=t.closest(".umore [data-knew]"))){closeUmore();newSheet();return}
  if((x=t.closest(".umore [data-klist], .kban [data-klist]"))){e.stopPropagation();closeUmore();listSheet();return}
  if((x=t.closest(".umore [data-kexit]"))){closeUmore();exitK();return}
  if((x=t.closest(".kbar [data-kact]"))){e.stopPropagation();const a=x.dataset.kact;
    if(a==="rename")renameSheet(K,refresh);else if(a==="gen")noteSheet("_");else if(a==="exit")exitK();return}
  if(!K)return;
  if((x=t.closest("#main .knote"))){e.preventDefault();e.stopPropagation();noteSheet(x.dataset.knote);return}
  if(!TOOL)return;
  const cv=t.closest("#main .cvlist .cv[data-gk]");if(!cv)return;
  e.preventDefault();e.stopImmediatePropagation();
  if(suppress){suppress=false;return}
  const key=vk(cv),cvt=cv.querySelector(".cvt");if(!cvt)return;
  if(TOOL==="note"){noteSheet(key);return}
  if(t.closest(".cvn")){wholeVerse(key,cvt);return}
  const i=wordHit(cvt,e);if(i<0)return;
  const h=K.hl[key];setRange(key,i,i,TOOL==="erase"||(h&&h[i]===COL)?null:COL);put(K);paint()}
/* بالماوس: اسحب على الكلمات لتلوينها مرة واحدة */
function onDown(e){
  if(!K||!(TOOL==="pen"||TOOL==="erase")||e.pointerType!=="mouse"||e.button!==0)return;
  const cv=e.target.closest&&e.target.closest("#main .cvlist .cv[data-gk]");if(!cv||e.target.closest(".cvn,.knote"))return;
  const cvt=cv.querySelector(".cvt");if(!cvt)return;const i=wordHit(cvt,e);if(i<0)return;
  e.preventDefault();const key=vk(cv),h=K.hl[key];
  drag={key,cvt,a:i,b:i,col:TOOL==="erase"||(h&&h[i]===COL)?null:COL,snap:JSON.stringify(h||{}),moved:false}}
function onMove(e){if(!drag)return;const i=wordHit(drag.cvt,e);if(i<0||i===drag.b)return;
  drag.b=i;drag.moved=true;const s=JSON.parse(drag.snap);if(Object.keys(s).length)K.hl[drag.key]=s;else delete K.hl[drag.key];
  setRange(drag.key,drag.a,drag.b,drag.col);paint()}
function onUp(){if(!drag)return;if(drag.moved){suppress=true;put(K);setTimeout(()=>{suppress=false},400)}drag=null}

function bookPage(){
  if(K){document.body.classList.add("k-on");buildTools()}
  const main=document.getElementById("main");if(!main)return;
  let busy=false;const sched=()=>{if(busy)return;busy=true;requestAnimationFrame(()=>{busy=false;refresh()})};
  new MutationObserver(ms=>{if(ms.every(m=>m.target.closest&&m.target.closest(".kbar,.kban")))return;sched()}).observe(main,{childList:true,subtree:true,characterData:true});
  addEventListener("hashchange",sched);addEventListener("resize",sched);
  new MutationObserver(()=>{const m=document.querySelector(".umore:not([data-k])");if(!m)return;m.dataset.k="1";addMore(m)}).observe(document.body,{childList:true});
  addEventListener("click",onClick,true);
  addEventListener("pointerdown",onDown,true);addEventListener("pointermove",onMove,true);addEventListener("pointerup",onUp,true);
  sched();
  if(MISSING)setTimeout(()=>toast("هذه الكراسة غير موجودة على هذا الجهاز — هذه هي صفحة السفر الأصلية."),700)}

/* ---------- ٥. صفحة قوائمي: تبويب «كراسات الدراسة» ---------- */
function listsPage(){
  const cpp=document.querySelector(".cpp");if(!cpp)return;
  const sub=cpp.querySelector(".sub"),h1=cpp.querySelector("h1"),h1t=h1?h1.textContent:"";
  const seg=el(`<div class="kseg" role="tablist" aria-label="قوائمي وكراسات الدراسة"><button type="button" role="tab" data-kseg="lists">قوائمي</button><button type="button" role="tab" data-kseg="kur">كراسات الدراسة <b class="kcnt"></b></button></div>`);
  (sub||h1).after(seg);
  const sec=el(`<section class="ksec" aria-label="كراسات الدراسة"></section>`);cpp.append(sec);
  const subT=sub?sub.textContent:"";
  function show(w){const kur=w==="kur";cpp.classList.toggle("k-kur",kur);
    seg.querySelectorAll("[data-kseg]").forEach(b=>b.setAttribute("aria-selected",String(b.dataset.kseg===w)));
    if(h1)h1.textContent=kur?"كراسات الدراسة":h1t;
    if(sub)sub.textContent=kur?"كل كراسة نسخة شخصية من سفر، فيها ألوانك وملاحظاتك، وصفحة السفر الأصلية تبقى كما هي. تُحفظ في هذا المتصفح على هذا الجهاز فقط، فاحفظ منها نسخة احتياطية من حين لآخر.":subT;
    const u=new URL(location.href);if(kur)u.searchParams.set("tab","kurasa");else u.searchParams.delete("tab");try{history.replaceState(null,"",u.pathname+u.search+u.hash)}catch(e){}
    if(kur)renderK()}
  seg.addEventListener("click",e=>{const b=e.target.closest("[data-kseg]");b&&show(b.dataset.kseg)});
  function renderK(){
    const ks=Object.values(all()).sort((a,b)=>b.updated-a.updated);
    seg.querySelector(".kcnt").textContent=ks.length?AN(ks.length):"";
    sec.innerHTML=`<div class="kact ktop"><button type="button" class="kbtn" id="kExp" ${ks.length?"":"disabled"}>احفظ نسخة احتياطية</button><button type="button" class="kbtn" id="kImp">استرجع من نسخة احتياطية</button><input type="file" id="kFile" accept=".json,application/json" hidden></div>`+
      (ks.length?ks.map(k=>{const notes=Object.keys(k.notes||{}).sort(cmpKey);
        return `<article class="kcard"><div class="kc-hd">${IC.book}<div class="kc-t"><a href="${kHref(k)}">${esc(k.name)}</a><small>${esc(k.bn||k.b)} — ${TRN[k.tr]||""} — آخر تعديل ${dateAr(k.updated)}</small></div></div>
          <p class="kc-st">${statsOf(k)}</p>
          ${notes.length||k.gen?`<details class="kc-n"><summary>الملاحظات</summary>${k.gen?`<div class="kc-g"><b>ملاحظة عامة</b><p>${esc(k.gen)}</p></div>`:""}<ol>${notes.map(n=>{const[c,v]=n.split(":");return `<li><a href="${kHref(k,c)}">${esc(k.bn||k.b)} ${AN(c)}: ${AN(v)}</a><p>${esc(k.notes[n])}</p></li>`}).join("")}</ol></details>`:""}
          <div class="kact"><a class="kbtn prim" href="${kHref(k)}">افتح الكراسة</a><button type="button" class="kbtn" data-kr="${k.id}">تغيير الاسم</button><button type="button" class="kbtn" data-kd="${k.id}">اعمل نسخة منها</button><button type="button" class="kbtn danger" data-kx="${k.id}">احذف</button></div></article>`}).join("")
      :`<div class="kempty">${IC.book}<p>لم تُنشئ أي كراسة دراسة بعد.</p><p>افتح أي سفر، واضغط ⋯ في أعلى الصفحة، ثم «كراسة دراسة جديدة».</p></div>`)}
  sec.addEventListener("click",e=>{const t=e.target,o=all();let b;
    if((b=t.closest("[data-kr]"))){const k=o[b.dataset.kr];k&&renameSheet(k,renderK);return}
    if((b=t.closest("[data-kd]"))){const k=o[b.dataset.kd];if(!k)return;const c=JSON.parse(JSON.stringify(k)),now=Date.now();c.id=newId();c.name=k.name+" (نسخة)";c.created=now;put(c);renderK();toast("اتعملت نسخة من الكراسة");return}
    if((b=t.closest("[data-kx]"))){const k=o[b.dataset.kx];if(!k)return;confirmSheet("حذف الكراسة",`هتتحذف «${esc(k.name)}» بكل ألوانها وملاحظاتها نهائيًا، ومش هينفع ترجع إلا لو عندك نسخة احتياطية.`,"احذف نهائيًا",()=>{drop(k.id);renderK();toast("حُذفت الكراسة")});return}
    if(t.closest("#kExp")){const data={app:"godod.app",type:"kurasa",v:1,saved:new Date().toISOString(),items:Object.values(all())};
      const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,1)],{type:"application/json"}));
      a.download="كراسات-جدد-وعتقاء-"+new Date().toISOString().slice(0,10)+".json";document.body.append(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500);return}
    if(t.closest("#kImp")){sec.querySelector("#kFile").click();return}});
  sec.addEventListener("change",e=>{if(e.target.id!=="kFile")return;const f=e.target.files[0];if(!f)return;const r=new FileReader();
    r.onload=()=>{try{const d=JSON.parse(r.result),items=Array.isArray(d)?d:d.items;if(!Array.isArray(items))throw 0;const o=all();let n=0;
      items.forEach(k=>{if(!k||!k.id||!k.b||!k.tr)return;k.hl=k.hl||{};k.notes=k.notes||{};if(!o[k.id]||(k.updated||0)>(o[k.id].updated||0)){o[k.id]=k;n++}});
      LS.set(KEY,o);renderK();toast(n?`اتضافت ${AN(n)} من الكراسات`:"كل الكراسات اللي في الملف موجودة بالفعل")}catch(x){toast("الملف ده مش نسخة احتياطية من كراسات الدراسة")}};
    r.readAsText(f);e.target.value=""});
  show(params.get("tab")==="kurasa"?"kur":"lists");
  renderK()}

/* ---------- ٦. التنسيق ---------- */
function css(){if(document.getElementById("kcss"))return;const s=document.createElement("style");s.id="kcss";s.textContent=`
${COLORS.map(([c,,hex,a])=>`::highlight(kr-${c}){background-color:rgba(${parseInt(hex.slice(1,3),16)},${parseInt(hex.slice(3,5),16)},${parseInt(hex.slice(5,7),16)},${a})}`).join("")}
.kbtn{display:inline-flex;align-items:center;justify-content:center;gap:6px;min-height:38px;padding:4px 14px;border:1px solid var(--line);border-radius:999px;background:var(--paper);color:var(--ink);font:600 13.5px var(--ui);cursor:pointer;text-decoration:none;white-space:nowrap}
.kbtn:hover{border-color:var(--gold);color:var(--gold)}.kbtn:disabled{opacity:.45;cursor:default}
.kbtn.prim{background:var(--accent);border-color:var(--accent);color:var(--on-accent,#fff)}.kbtn.prim:hover{filter:brightness(1.08);color:var(--on-accent,#fff)}
.kbtn.danger{color:var(--red,#c0392b);border-color:currentColor}
.kbtn .tic{width:17px;height:17px;flex-shrink:0}
.kbtn.sm{min-height:34px;padding:3px 10px;font-size:13px}
.kbtn.dot{position:relative}.kbtn.dot::after{content:"";position:absolute;top:4px;inset-inline-end:6px;width:7px;height:7px;border-radius:50%;background:var(--gold)}
.kbar{display:flex;align-items:center;flex-wrap:wrap;gap:6px;margin:10px 0 6px;padding:8px 10px;border:1px solid var(--gold);border-radius:14px;background:var(--gold-soft);color:var(--ink)}
.kbar .kb-t{display:flex;align-items:center;gap:6px;min-width:0;flex:1 1 180px;font:600 15px var(--ui)}
.kbar .kb-t .tic{width:20px;height:20px;color:var(--gold);flex-shrink:0}
.kbar .kb-t b{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.kbar .kb-t small{color:var(--muted);font:500 12.5px var(--ui);white-space:nowrap}
@media(max-width:520px){.kbar .kbtn.sm:not([data-kact=exit]) span{display:none}.kbar .kbtn.sm:not([data-kact=exit]){width:38px;padding:0}}
.kban{display:flex;align-items:center;gap:8px;margin:8px 0;padding:6px 8px 6px 12px;border:1px solid var(--line);border-radius:12px;background:var(--paper);font:500 13.5px var(--ui);color:var(--ink)}
.kban>.tic{width:19px;height:19px;color:var(--gold);flex-shrink:0}.kban .sp{flex:1}
.knote{display:inline-flex;align-items:center;justify-content:center;width:26px;height:26px;margin-inline:1px 3px;padding:0;border:0;border-radius:7px;background:var(--gold-soft);color:var(--gold);cursor:pointer;vertical-align:middle}
.knote .tic{width:16px;height:16px}
.ktools{position:fixed;bottom:max(10px,env(safe-area-inset-bottom));left:50%;transform:translateX(-50%);z-index:70;display:none;flex-wrap:wrap;align-items:center;justify-content:center;gap:2px 4px;width:max-content;max-width:calc(100vw - 16px);box-sizing:border-box;padding:6px 8px;border:1px solid var(--line);border-radius:18px;background:var(--paper);box-shadow:0 8px 28px rgba(0,0,0,.2)}
body.k-on.k-ch .ktools{display:flex}
.kt-b{display:inline-flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;min-width:50px;min-height:46px;padding:3px 6px;border:0;border-radius:12px;background:transparent;color:var(--muted);font:600 11.5px var(--ui);cursor:pointer}
.kt-b .tic{width:21px;height:21px}.kt-b:hover{color:var(--ink)}
.kt-b[aria-pressed=true]{background:var(--accent);color:var(--on-accent,#fff)}
.kt-b[data-ktool=pen][aria-pressed=true] .tic{color:var(--kcur)}
.kt-cols{order:5;flex-basis:100%;display:none;grid-template-columns:repeat(10,minmax(0,28px));justify-content:center;gap:5px;padding:6px 2px 2px;margin-top:2px;border-top:1px solid var(--line)}
body.k-pen .kt-cols{display:grid}
.kt-c{width:100%;aspect-ratio:1;padding:0;border-radius:50%;border:2px solid var(--paper);background:var(--kc);cursor:pointer;box-shadow:0 0 0 1px var(--line)}
.kt-cur{position:absolute;top:5px;inset-inline-end:9px;width:9px;height:9px;border-radius:50%;background:var(--kcur);box-shadow:0 0 0 1.5px var(--paper)}
.kt-b{position:relative}
.kt-c[aria-pressed=true]{box-shadow:0 0 0 2px var(--ink)}
.kt-hint{order:6;flex-basis:100%;padding:2px 4px 0;text-align:center;font:500 12px/1.5 var(--ui);color:var(--muted)}.kt-hint:empty{display:none}
body.k-on.k-ch #main{padding-bottom:140px}
body.k-tool #main .cvlist .cvt{cursor:pointer;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}
body.k-on #main .cvlist.cstr .cvt .sw{padding-inline:0}
body.k-on #main .utr,body.k-on #main [data-orig],body.k-on #main [data-inter]{display:none!important}
.kscrim{position:fixed;inset:0;z-index:1000;display:flex;align-items:flex-end;justify-content:center;background:rgba(0,0,0,.45)}
.ksheet{width:min(560px,100%);max-height:88vh;overflow:auto;box-sizing:border-box;padding:14px 16px calc(18px + env(safe-area-inset-bottom));border-radius:20px 20px 0 0;background:var(--paper);color:var(--ink);box-shadow:0 -8px 30px rgba(0,0,0,.25)}
@media(min-width:700px){.kscrim{align-items:center}.ksheet{border-radius:20px}}
.ks-hd{display:flex;align-items:center;gap:8px;margin-bottom:10px}.ks-hd h3{flex:1;margin:0;font:700 17px var(--ui)}
.ks-x{width:38px;height:38px;border:0;border-radius:10px;background:transparent;color:var(--muted);font-size:18px;cursor:pointer}.ks-x:hover{background:var(--gold-soft)}
.kmsg{margin:0 0 12px;color:var(--muted);font:500 14px/1.8 var(--ui)}
.kf{display:flex;flex-direction:column;gap:6px;margin:0 0 12px;font:600 14px var(--ui)}
.kf input[type=text],.ksheet textarea{width:100%;box-sizing:border-box;padding:9px 11px;border:1px solid var(--line);border-radius:12px;background:var(--bg);color:var(--ink);font:500 15px var(--ui)}
.kf input[type=text]:focus,.ksheet textarea:focus{outline:none;border-color:var(--gold)}
.ksheet textarea{min-height:150px;line-height:1.9;resize:vertical}
.kf small{color:var(--muted);font:500 12.5px var(--ui)}
.ktrs{display:flex;flex-wrap:wrap;gap:6px}
.ktrs label{display:inline-flex;align-items:center;gap:6px;min-height:36px;padding:4px 12px;border:1px solid var(--line);border-radius:999px;cursor:pointer;font-weight:500}
.ktrs label:has(input:checked){border-color:var(--accent);background:var(--gold-soft)}
.kact{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin-top:12px}
.ksaved{color:var(--muted);font:500 12.5px var(--ui)}
.kvt{margin:0 0 10px;padding:8px 12px;border-inline-start:3px solid var(--gold);border-radius:8px;background:var(--bg);font:400 18px/1.9 Amiri,serif}
.kli{display:flex;align-items:center;gap:10px;margin-bottom:8px;padding:10px 12px;border:1px solid var(--line);border-radius:14px;color:var(--ink);text-decoration:none}
.kli:hover,.kli.on{border-color:var(--gold);background:var(--gold-soft)}
.kli>.tic{width:22px;height:22px;color:var(--gold);flex-shrink:0}
.kli-t{display:flex;flex-direction:column;gap:2px;min-width:0}.kli-t b{font:700 15px var(--ui)}.kli-t small{color:var(--muted);font:500 12.5px/1.6 var(--ui)}
.ktoast{position:fixed;bottom:120px;left:50%;z-index:1100;max-width:90vw;padding:9px 16px;border-radius:999px;background:var(--ink);color:var(--paper);font:600 13.5px var(--ui);text-align:center;pointer-events:none;opacity:0;transform:translate(-50%,16px);transition:opacity .25s,transform .25s}
.ktoast.on{opacity:1;transform:translate(-50%,0)}
.kseg{display:flex;width:max-content;max-width:100%;gap:4px;margin:0 0 14px;padding:4px;border:1px solid var(--line);border-radius:999px;background:var(--paper)}
.kseg button{display:inline-flex;align-items:center;gap:6px;min-height:38px;padding:4px 16px;border:0;border-radius:999px;background:transparent;color:var(--muted);font:600 14px var(--ui);cursor:pointer}
.kseg button[aria-selected=true]{background:var(--accent);color:var(--on-accent,#fff)}
.kcnt{font:700 11.5px var(--ui);padding:0 7px;border-radius:999px;background:var(--gold-soft);color:var(--ink)}.kcnt:empty{display:none}
.cpp.k-kur>:not(h1):not(.sub):not(.kseg):not(.ksec){display:none!important}
.cpp:not(.k-kur)>.ksec{display:none}
.ksec .ktop{margin:0 0 14px}
.kcard{margin-bottom:12px;padding:12px 14px;border:1px solid var(--line);border-radius:16px;background:var(--paper)}
.kc-hd{display:flex;align-items:center;gap:10px}.kc-hd>.tic{width:24px;height:24px;color:var(--gold);flex-shrink:0}
.kc-t{display:flex;flex-direction:column;gap:2px;min-width:0}.kc-t a{font:700 16px var(--ui);color:var(--ink);text-decoration:none}.kc-t a:hover{color:var(--accent)}
.kc-t small{color:var(--muted);font:500 12.5px var(--ui)}
.kc-st{margin:8px 0 0;font:500 13.5px var(--ui);color:var(--muted)}
.kc-n{margin-top:8px}.kc-n summary{cursor:pointer;font:600 13.5px var(--ui);color:var(--accent)}
.kc-n ol{margin:6px 0 0;padding-inline-start:20px}.kc-n li{margin:6px 0}.kc-n li a{font:600 13.5px var(--ui);color:var(--accent);text-decoration:none}
.kc-n p,.kc-g p{margin:2px 0 0;font:500 14px/1.8 var(--ui);white-space:pre-wrap}
.kc-g{margin:6px 0;padding:6px 10px;border-radius:10px;background:var(--bg)}.kc-g b{font:600 13px var(--ui)}
.kempty{padding:30px 16px;border:1px dashed var(--line);border-radius:16px;text-align:center;color:var(--muted);font:500 14px/1.9 var(--ui)}
.kempty .tic{width:34px;height:34px;color:var(--gold)}.kempty p{margin:4px 0}
`;document.head.append(s)}

/* ---------- التشغيل ---------- */
function init(){css();
  if(document.body.dataset.page==="lists"){listsPage();return}
  if(PAGE_ABBR)bookPage()}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();
})();
