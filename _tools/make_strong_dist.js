/* توزيع كلمات سترونج على الأسفار (تبويب «رقم سترونج» في search.html)
   المصدر: أرقام سترونج على KJV (assets/tr_<السفر>.js → kjvS)، بنفس ترقيم القاموس.
   الناتج: assets/strong/k/<G|H><الرقم÷١٠٠>.js (نفس تقسيم assets/strong/) =
     STRK("G0",{"G11":[["Mat",1,1,عدد المرات,"كلمات فاندايك","كلمات كتاب الحياة","كلمات KJV"],...]})
   وassets/strong/k/w.js = عدد كلمات كل سفر في النص الأصلي (من bsb_<السفر>.js) لحساب «بالنسبة لطول السفر».
   شغّله بعد أي تعديل في tr_*.js أو أرقام سترونج: node _tools/make_strong_dist.js  ثم build_seo_pwa.js */
const fs=require("fs"),path=require("path");
const ROOT=path.join(__dirname,".."),A=p=>path.join(ROOT,"assets",p);
global.window={};
const load=f=>{eval(fs.readFileSync(f,"utf8"))};
load(A("catalog.js"));
const ABBR=window.CATALOG.map(b=>b.abbr);
if(ABBR.length!==66)throw new Error("catalog: "+ABBR.length);

/* كلمات كتاب الحياة من ملفات القاموس الحالية (o = [سفر, أصحاح, عدد, "كلمة|كلمة"]) */
const ALAB={};
global.STRC=window.STRC=(k,d)=>{for(const num in d){const o=d[num].o||[];const m=ALAB[num]||(ALAB[num]={});o.forEach(x=>{m[x[0]+" "+x[1]+":"+x[2]]=x[3]})}};
fs.readdirSync(A("strong")).filter(f=>/^[GH]\d+\.js$/.test(f)).forEach(f=>load(A("strong/"+f)));

const OUT={};   /* num → occurrences */
const W={};     /* سفر → عدد كلمات الأصل */
const words=(seg,num)=>seg?seg.filter(([t,ns])=>ns&&ns.includes(num)).map(([t])=>t.replace(/[.,;:!?«»"()\[\]]+$/,"").replace(/^[«"(\[]+/,"").trim()).filter(Boolean):[];
const vkey=k=>k.split(":").map(Number);
for(const ab of ABBR){
  window.TR={};load(A("tr_"+ab+".js"));const T=window.TR[ab];
  if(!T||!T.kjvS)throw new Error("no kjvS: "+ab);
  window.BSBI={};load(A("bsb_"+ab+".js"));const B=window.BSBI[ab]||{};
  W[ab]=Object.values(B).reduce((s,v)=>s+v.length,0);
  const keys=Object.keys(T.kjvS).sort((a,b)=>{const[x1,y1]=vkey(a),[x2,y2]=vkey(b);return x1-x2||y1-y2});
  for(const k of keys){
    const seg=T.kjvS[k],cnt={};
    seg.forEach(([t,ns])=>(ns||[]).forEach(num=>{if(/^[GH]\d+$/.test(num))cnt[num]=(cnt[num]||0)+1}));
    const [c,v]=vkey(k);
    for(const num in cnt){
      const sv=[...new Set(words(T.svdS&&T.svdS[k],num))].join("|");
      const al=(ALAB[num]&&ALAB[num][ab+" "+k])||"";
      const kj=[...new Set(words(seg,num))].join("|");
      (OUT[num]||(OUT[num]=[])).push([ab,c,v,cnt[num],sv,al,kj]);
    }
  }
  process.stdout.write(ab+" ");
}
console.log();
const dir=A("strong/k");fs.mkdirSync(dir,{recursive:true});
const chunks={};
for(const num in OUT){const ck=num[0]+Math.floor(+num.slice(1)/100);(chunks[ck]||(chunks[ck]={}))[num]=OUT[num]}
let bytes=0;
for(const ck in chunks){const s=`STRK(${JSON.stringify(ck)},${JSON.stringify(chunks[ck])});`;fs.writeFileSync(path.join(dir,ck+".js"),s);bytes+=s.length}
fs.writeFileSync(path.join(dir,"w.js"),`window.STRKW=${JSON.stringify(W)};`);
console.log("numbers:",Object.keys(OUT).length,"chunks:",Object.keys(chunks).length,"MB:",(bytes/1048576).toFixed(1));
