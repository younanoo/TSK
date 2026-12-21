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
  var PAGES=[["Nativity.html","أحداث الميلاد"],["Rom.html","رومية"],["Cor.html","كورنثوس الأولى والثانية"],["Gal.html","غلاطية"],["Eph.html","أفسس"],["Phi.html","فيلبي"],
    ["Col.html","كولوسي وفليمون"],["Th.html","تسالونيكي الأولى والثانية"],["Past.html","تيموثاوس الأولى والثانية وتيطس"],["Heb.html","العبرانيين"]];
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

    /* التخطيط: الفهرس الجانبي */
    var layout=el("div",{"class":"layout"}); wrap.parentNode.insertBefore(layout,wrap); layout.appendChild(wrap);
    var toc=wrap.querySelector("nav.toc"), links=[];
    if(toc){
      var side=el("aside",{"class":"side","aria-label":"المحتويات"});
      side.innerHTML='<h4>المحتويات</h4>';
      var ol=el("ol"); toc.querySelectorAll("a").forEach(function(a){var li=el("li"),b=el("a",{href:a.getAttribute("href")});b.textContent=a.textContent;li.appendChild(b);ol.appendChild(li);links.push(b)});
      side.appendChild(ol); var meta=el("div",{"class":"meta"}); side.appendChild(meta); layout.appendChild(side);
      /* قائمة الموبايل */
      var sheet=el("div",{"class":"sheet",role:"dialog","aria-label":"المحتويات"});
      sheet.innerHTML='<div class="scrim"></div><div class="panel"><div class="grab"></div><h4>المحتويات</h4></div>';
      var ol2=ol.cloneNode(true); sheet.querySelector(".panel").appendChild(ol2); d.body.appendChild(sheet);
      ol2.className=""; ol2.style.listStyle="none"; ol2.style.padding="0";
      ol2.querySelectorAll("a").forEach(function(a){a.style.cssText="display:block;padding:10px 8px;border-bottom:1px solid var(--line);text-decoration:none;color:var(--ink)";a.addEventListener("click",function(){sheet.classList.remove("on")})});
      sheet.querySelector(".scrim").addEventListener("click",function(){sheet.classList.remove("on")});
      bar.querySelector(".tocbtn").addEventListener("click",function(){sheet.classList.add("on")});
      d.addEventListener("keydown",function(e){if(e.key==="Escape")sheet.classList.remove("on")});
    } else { bar.querySelector(".tocbtn").style.display="none" }

    /* دليل الرموز */
    var ps=wrap.querySelectorAll(":scope > p"); for(var i=0;i<ps.length;i++){if(/دليل الرموز/.test(ps[i].textContent)){ps[i].classList.add("legend");ps[i].removeAttribute("style");break}}

    /* مدة القراءة وعدد الصور والمصادر */
    var words=(wrap.textContent.match(/\S+/g)||[]).length, mins=Math.max(1,Math.round(words/180));
    var nImg=wrap.querySelectorAll("figure img").length, nSrc=wrap.querySelectorAll("ol.src > li").length;
    if(!HUB)pnav(wrap);
    stackTables();
    if(hero&&!HUB){var hm=el("div",{"class":"hmeta"});
      hm.innerHTML='<span>'+ICON.clock+'قراءة نحو '+ar(mins)+' دقيقة</span>'+(nSrc?'<span>'+ICON.book+ar(nSrc)+' مصدرًا</span>':'')+(nImg?'<span>'+ICON.img+ar(nImg)+' صورة</span>':'');
      hero.appendChild(hm)}
    if(meta&&HUB)meta.remove(); else if(meta)meta.textContent="نحو "+ar(mins)+" دقيقة قراءة · "+ar(nSrc)+" مصدرًا";

    /* شريط التقدم وتمييز القسم الحالي وزر الرجوع */
    var prog=bar.querySelector(".bgprog i"), top=el("button",{"class":"totop",type:"button","aria-label":"إلى أعلى الصفحة"},ICON.up);
    d.body.appendChild(top); top.addEventListener("click",function(){window.scrollTo({top:0,behavior:"smooth"})});
    var secs=links.map(function(a){return d.getElementById(decodeURIComponent(a.getAttribute("href").slice(1)))});
    var ticking=false;
    function onScroll(){ticking=false;var y=window.scrollY,h=root.scrollHeight-innerHeight;prog.style.width=(h>0?Math.min(100,y/h*100):0)+"%";
      top.classList.toggle("on",y>900);
      var cur=-1;for(var i=0;i<secs.length;i++){if(secs[i]&&secs[i].getBoundingClientRect().top<140)cur=i}
      links.forEach(function(a,i){a.classList.toggle("on",i===cur)})}
    window.addEventListener("scroll",function(){if(!ticking){ticking=true;requestAnimationFrame(onScroll)}},{passive:true}); onScroll();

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
