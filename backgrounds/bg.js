/* خلفيات أسفار العهد الجديد — سلوك مشترك لصفحات backgrounds/
   يضيف: الشريط العلوي (الشعار، المسار، الوضع الداكن، المحتويات)، شريط التقدم، الفهرس الجانبي مع تمييز القسم الحالي،
   زر الرجوع لأعلى، تكبير الصور، ومدة القراءة. لا يغيّر نص الصفحة. */
(function(){
  "use strict";
  var d=document, root=d.documentElement, KEY="tsklib:theme";
  function el(tag,attrs,html){var e=d.createElement(tag);if(attrs)for(var k in attrs)e.setAttribute(k,attrs[k]);if(html!=null)e.innerHTML=html;return e}
  var ICON={
    menu:'<svg viewBox="0 0 24 24"><path d="M4 7h16M4 12h16M4 17h10"/></svg>',
    moon:'<svg viewBox="0 0 24 24"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/></svg>',
    sun:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
    up:'<svg viewBox="0 0 24 24"><path d="M12 19V5M5 12l7-7 7 7"/></svg>',
    clock:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
    book:'<svg viewBox="0 0 24 24"><path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 19V5"/></svg>',
    img:'<svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-9 9"/></svg>',
    x:'<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>'
  };
  var AR="٠١٢٣٤٥٦٧٨٩"; function ar(n){return String(n).replace(/\d/g,function(c){return AR[c]})}

  function isDark(){var t=root.dataset.theme;if(t)return t==="dark";return window.matchMedia&&matchMedia("(prefers-color-scheme: dark)").matches}

  /* ترتيب صفحات القسم (للسابق/التالي). أضف كل صفحة جديدة هنا وفي backgrounds/index.html */
  var PAGES=[["Gen1.html","البدايات: تكوين ١–١١"],["Gen2.html","الآباء: تكوين ١٢–٣٦"],["Gen3.html","يوسف في مصر: تكوين ٣٧–٥٠"],["Gosp.html","الأناجيل الأربعة: كيف كُتبت"],["Nativity.html","أحداث الميلاد"],["World.html","العالم الذي عاش فيه يسوع"],["Galil.html","الخدمة في الجليل"],["Week.html","الطريق إلى أورشليم والأسبوع الأخير"],["Cross.html","الصليب والقبر والقيامة"],["Act1.html","أعمال الرسل ١–١٢"],["Act2.html","أعمال الرسل ١٣–٢٠"],["Act3.html","أعمال الرسل ٢١–٢٨"],["Rom.html","رومية"],["Cor.html","كورنثوس الأولى والثانية"],["Gal.html","غلاطية"],["Eph.html","أفسس"],["Phi.html","فيلبي"],
    ["Col.html","كولوسي وفليمون"],["Th.html","تسالونيكي الأولى والثانية"],["Past.html","تيموثاوس الأولى والثانية وتيطس"],["Heb.html","العبرانيين"],["Jam.html","رسالة يعقوب"],["1Pe.html","رسالة بطرس الأولى"],["2Pe.html","بطرس الثانية ويهوذا"],["Jo.html","رسائل يوحنا الثلاث"],["Rev1.html","الرؤيا ١–٣: الكنائس السبع"],["Rev2.html","الرؤيا ٤–١١: العرش والختوم والأبواق"],["Rev3.html","الرؤيا ١٢–٢٢: الوحش وبابل وأورشليم الجديدة"],["Map.html","الخريطة الكبيرة"],["FourMaps.html","كل إنجيلي وخريطته"],["Bethlehem.html","بيت لحم"],["Jordan.html","الأردن والبرية وأريحا"],["Olives.html","جبل الزيتون"],["Sychar.html","السامرة وبئر يعقوب"]];
  var FILE=(location.pathname.split("/").pop()||"index.html"), HUB=FILE==="index.html"||d.body.hasAttribute("data-hub");

  function pnav(wrap){
    var i=-1;for(var k=0;k<PAGES.length;k++)if(PAGES[k][0]===FILE)i=k; if(i<0)return;
    var pv=PAGES[i-1], nx=PAGES[i+1], nav=el("nav",{"class":"pnav","aria-label":"صفحات خلفيات الأسفار"});
    nav.innerHTML=(pv?'<a class="pv" href="'+pv[0]+'"><small>السابق</small><b>'+pv[1]+'</b></a>':'<span></span>')+
      '<a class="all" href="index.html">كل الخلفيات</a>'+
      (nx?'<a class="nx" href="'+nx[0]+'"><small>التالي</small><b>'+nx[1]+'</b></a>':'<span></span>');
    var f=wrap.querySelector("footer"); if(f)f.parentNode.insertBefore(nav,f); else wrap.appendChild(nav);
  }

  /* الجداول على الموبايل تتحول لكروت: كل خانة تأخذ اسم عمودها (الـ CSS في bg.css) */
  function stackTables(){
    var ws=d.querySelectorAll(".tablewrap");
    for(var i=0;i<ws.length;i++){var rows=ws[i].querySelectorAll("tr"); if(!rows.length)continue;
      var hd=rows[0].querySelectorAll("th"); if(!hd.length)continue; rows[0].className+=" th";
      var names=[];for(var k=0;k<hd.length;k++)names.push(hd[k].textContent.trim());
      for(var r=1;r<rows.length;r++){var cs=rows[r].children;for(var k2=0;k2<cs.length;k2++)if(names[k2])cs[k2].setAttribute("data-label",names[k2]);}
      ws[i].className+=" stack";}
  }

  function init(){
    var onScroll=null, byHash=null;
    var wrap=d.querySelector(".wrap"); if(!wrap)return;
    var hero=d.querySelector("header.hero"), kicker=hero&&hero.querySelector(".kicker"), h1=hero&&hero.querySelector("h1");
    var title=h1?h1.textContent.split(/\n/)[0].trim():d.title;
    if(h1){var br=h1.querySelector("br");title=br?br.previousSibling.textContent.trim():title}

    /* الشريط العلوي */
    var bar=el("div",{"class":"bgbar",role:"banner"});
    bar.innerHTML='<a class="home" href="../index.html" aria-label="جدد وعتقاء — الرئيسية">'+
      '<img class="logo-l" src="../assets/brand/logo-horizontal-light.svg" alt="جدد وعتقاء">'+
      '<img class="logo-d" src="../assets/brand/logo-horizontal-dark.svg" alt="جدد وعتقاء"></a>'+
      (HUB?'<div class="crumb"><b></b></div>':'<div class="crumb"><a class="c1" href="index.html">خلفيات الأسفار</a><span class="c1">›</span><b></b></div>')+
      '<button class="ibtn tocbtn" type="button" aria-label="المحتويات">'+ICON.menu+'<span>المحتويات</span></button>'+
      '<button class="ibtn themebtn" type="button" aria-label="الوضع الداكن"></button>'+
      '<div class="bgprog"><i></i></div>';
    bar.querySelector(".crumb b").textContent=title;
    d.body.insertBefore(bar,d.body.firstChild);
    var tbtn=bar.querySelector(".themebtn");
    function paintTheme(){tbtn.innerHTML=isDark()?ICON.sun:ICON.moon;tbtn.title=isDark()?"الوضع الفاتح":"الوضع الداكن";
      var m=d.querySelectorAll('meta[name="theme-color"]');for(var i=0;i<m.length;i++){if(root.dataset.theme){m[i].setAttribute("content",isDark()?"#0B1E30":"#FAF8F2")}}}
    tbtn.addEventListener("click",function(){var nx=isDark()?"light":"dark";root.dataset.theme=nx;try{localStorage.setItem(KEY,JSON.stringify(nx))}catch(e){}paintTheme()});
    paintTheme();

    /* التخطيط: الفهرس الجانبي (لكل نسخة فهرسها لو الصفحة فيها نسختان) */
    var layout=el("div",{"class":"layout"}); wrap.parentNode.insertBefore(layout,wrap); layout.appendChild(wrap);
    var tocs=wrap.querySelectorAll("nav.toc"), links=[], meta=null;
    if(tocs.length){
      var side=el("aside",{"class":"side","aria-label":"المحتويات"});
      side.innerHTML='<h4>المحتويات</h4>';
      var sheet=el("div",{"class":"sheet",role:"dialog","aria-label":"المحتويات"});
      sheet.innerHTML='<div class="scrim"></div><div class="panel"><div class="grab"></div><h4>المحتويات</h4></div>';
      tocs.forEach(function(toc){
        var lv=toc.closest(".lv-s")?"lv-s":toc.closest(".lv-a")?"lv-a":"";
        var ol=el("ol"); if(lv)ol.className=lv;
        toc.querySelectorAll("a").forEach(function(a){var li=el("li"),b=el("a",{href:a.getAttribute("href")});b.textContent=a.textContent;li.appendChild(b);ol.appendChild(li);links.push(b)});
        side.appendChild(ol);
        var ol2=ol.cloneNode(true); ol2.style.listStyle="none"; ol2.style.padding="0"; sheet.querySelector(".panel").appendChild(ol2);
        ol2.querySelectorAll("a").forEach(function(a){a.style.cssText="display:block;padding:10px 8px;border-bottom:1px solid var(--line);text-decoration:none;color:var(--ink)";a.addEventListener("click",function(){sheet.classList.remove("on")})});
      });
      meta=el("div",{"class":"meta"}); side.appendChild(meta); layout.appendChild(side); d.body.appendChild(sheet);
      sheet.querySelector(".scrim").addEventListener("click",function(){sheet.classList.remove("on")});
      bar.querySelector(".tocbtn").addEventListener("click",function(){sheet.classList.add("on")});
      d.addEventListener("keydown",function(e){if(e.key==="Escape")sheet.classList.remove("on")});
    } else { bar.querySelector(".tocbtn").style.display="none" }

    /* نسختان: مبسّطة (الأساسية) وأكاديمية. الاختيار محفوظ لكل صفحات الخلفيات */
    var LV="tsklib:bglevel", hasLv=!!wrap.querySelector(".lv-s");
    function isAcad(){return root.classList.contains("acad")}
    function setLv(acad,save){root.classList.toggle("acad",acad);
      if(save){try{localStorage.setItem(LV,acad?"acad":"simple")}catch(e){}}
      var bs=d.querySelectorAll(".lvsw button");for(var i=0;i<bs.length;i++)bs[i].setAttribute("aria-pressed",String((bs[i].dataset.lv==="acad")===acad));
      if(typeof paintMeta==="function")paintMeta(); if(typeof onScroll==="function")onScroll()}
    if(hasLv){
      var sw=el("div",{"class":"lvsw",role:"group","aria-label":"مستوى الشرح"});
      sw.innerHTML='<button type="button" data-lv="simple">مبسّط</button><button type="button" data-lv="acad">أكاديمي</button>'+
        '<small>الأكاديمي فيه درجة كل معلومة والآراء والمصادر</small>';
      if(hero)hero.parentNode.insertBefore(sw,hero.nextSibling); else wrap.insertBefore(sw,wrap.firstChild);
      sw.addEventListener("click",function(e){var b=e.target.closest("button");if(!b)return;setLv(b.dataset.lv==="acad",true);
        var t=wrap.querySelector(isAcad()?".lv-a":".lv-s");if(t&&window.scrollY>sw.offsetTop)sw.scrollIntoView({block:"start"})});
      wrap.addEventListener("click",function(e){var a=e.target.closest&&e.target.closest("[data-golv]");if(!a)return;e.preventDefault();setLv(a.dataset.golv==="acad",true);sw.scrollIntoView({block:"start"})});
      /* رابط لعنصر داخل نسخة مخفية يفتح تلك النسخة */
      byHash=function(){var h=location.hash&&d.getElementById(decodeURIComponent(location.hash.slice(1)));if(!h)return;
        if(h.closest(".lv-a")&&!isAcad())setLv(true,false); else if(h.closest(".lv-s")&&isAcad())setLv(false,false);
        setTimeout(function(){h.scrollIntoView()},0)};
      window.addEventListener("hashchange",byHash);
    }

    /* دليل الرموز */
    var ps=wrap.querySelectorAll("p"); for(var i=0;i<ps.length;i++){if(/دليل الرموز/.test(ps[i].textContent)){ps[i].classList.add("legend");ps[i].removeAttribute("style");break}}

    /* مدة القراءة وعدد الصور والمصادر (للنسخة الظاهرة) */
    if(!HUB)pnav(wrap);
    stackTables();
    var hm=null; if(hero&&!HUB){hm=el("div",{"class":"hmeta"}); hero.appendChild(hm)}
    if(meta&&HUB){meta.remove();meta=null}
    function vis(n){return !n.closest(isAcad()?".lv-s":".lv-a")}
    var paintMeta=function(){var txt=0,nImg=0,nSrc=0;
      var nodes=wrap.querySelectorAll("p,li,td,h2,h3,figcaption,.verse,.box");
      for(var i=0;i<nodes.length;i++){var n=nodes[i];if(!vis(n)||n.parentNode.closest("p,li,td,.verse,.box,figcaption"))continue;txt+=(n.textContent.match(/\S+/g)||[]).length}
      wrap.querySelectorAll("figure img").forEach(function(x){if(vis(x))nImg++});
      wrap.querySelectorAll("ol.src > li").forEach(function(x){if(vis(x))nSrc++});
      var mins=Math.max(1,Math.round(txt/180));
      if(hm)hm.innerHTML='<span>'+ICON.clock+'قراءة نحو '+ar(mins)+' دقيقة</span>'+(nSrc?'<span>'+ICON.book+ar(nSrc)+' مصدرًا</span>':'')+(nImg?'<span>'+ICON.img+ar(nImg)+' صورة</span>':'');
      if(meta)meta.textContent="نحو "+ar(mins)+" دقيقة قراءة"+(nSrc?" · "+ar(nSrc)+" مصدرًا":"")};
    paintMeta();

    /* شريط التقدم وتمييز القسم الحالي وزر الرجوع */
    var prog=bar.querySelector(".bgprog i"), top=el("button",{"class":"totop",type:"button","aria-label":"إلى أعلى الصفحة"},ICON.up);
    d.body.appendChild(top); top.addEventListener("click",function(){window.scrollTo({top:0,behavior:"smooth"})});
    var secs=links.map(function(a){return d.getElementById(decodeURIComponent(a.getAttribute("href").slice(1)))});
    var ticking=false;
    onScroll=function(){ticking=false;var y=window.scrollY,h=root.scrollHeight-innerHeight;prog.style.width=(h>0?Math.min(100,y/h*100):0)+"%";
      top.classList.toggle("on",y>900);
      var cur=-1;for(var i=0;i<secs.length;i++){if(secs[i]&&secs[i].offsetParent!==null&&secs[i].getBoundingClientRect().top<140)cur=i}
      links.forEach(function(a,i){a.classList.toggle("on",i===cur)})};
    window.addEventListener("scroll",function(){if(!ticking){ticking=true;requestAnimationFrame(onScroll)}},{passive:true}); onScroll();

    if(hasLv){var st=null;try{st=localStorage.getItem(LV)}catch(e){} setLv(st==="acad",false); byHash()}

    /* تكبير الصور */
    var lbx=el("div",{"class":"lbx",role:"dialog","aria-label":"الصورة مكبّرة"});
    lbx.innerHTML='<button class="ibtn" type="button" aria-label="إغلاق">'+ICON.x+'</button><img alt=""><p></p>';
    d.body.appendChild(lbx);
    function close(){lbx.classList.remove("on")}
    lbx.addEventListener("click",function(e){if(e.target.tagName!=="IMG")close()});
    d.addEventListener("keydown",function(e){if(e.key==="Escape")close()});
    wrap.addEventListener("click",function(e){var im=e.target.closest&&e.target.closest("figure img");if(!im)return;
      var big=im.currentSrc||im.src; lbx.querySelector("img").src=big; lbx.querySelector("img").alt=im.alt;
      var cap=im.closest("figure").querySelector("figcaption"); var t=cap?cap.cloneNode(true):null; if(t){var cr=t.querySelector(".cr");if(cr)cr.remove()}
      lbx.querySelector("p").textContent=t?t.textContent.trim():""; lbx.classList.add("on")});
  }
  if(d.readyState==="loading")d.addEventListener("DOMContentLoaded",init);else init();
})();
/* ga:start — Google Analytics (../assets/analytics.js). هذا الجزء يكتبه _tools/build_seo_pwa.js (ورقم النسخة منه)، فلا تعدّله هنا */
(function(){
  try{if(window.__tskGAload)return;window.__tskGAload=1;
  var me=document.currentScript,s=document.createElement("script");s.async=true;
  s.src=(me&&me.src?me.src.replace(/bg\.js(\?.*)?$/,""):"")+"../assets/analytics.js?v=872b6e8b";
  document.head.appendChild(s)}catch(e){}
})();
/* ga:end */
