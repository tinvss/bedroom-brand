// PC-Ansicht: Auf breiten Bildschirmen stehen Menü, Turm und Stadt nebeneinander. Spielstand und Regeln sind dieselben wie am Handy.
/* ================= PC ================= */
// Vorher war das Spiel am PC ein schmaler Handystreifen in der Mitte. Jetzt sieht man Werkstatt und Stadt zugleich,
// und Fenster gehen links auf, statt das Bild zuzudecken.
let PC=false;
function pcPruefen(){ const an=innerWidth>=1000&&innerHeight>=520&&innerWidth/innerHeight>=1.2, D=document.documentElement.style, neu=an!==PC; PC=an;
  document.body.classList.toggle("pc",an); if(!an){ if(neu&&S) ansichtZeigen(); return; }
  // Die Stadt ist hochkant und bekommt genau die Breite, in der sie ganz zu sehen ist
  const h=innerHeight-$("kopf").offsetHeight; D.setProperty("--pl",Math.round(Math.max(300,Math.min(370,innerWidth*.28)))+"px");
  D.setProperty("--st",Math.round(Math.min(h*W/(H+TOPR()),innerWidth*.36)+4)+"px"); if(neu&&S) ansichtZeigen(); }
// Welche Ansicht zu sehen ist. Am PC beide.
function ansichtZeigen(){ if(S.k3) return; $("turmView").style.display=PC||view==="turm"?"":"none"; $("stadtView").style.display=PC||view==="stadt"?"":"none"; document.body.classList.toggle("instadt",!PC&&view==="stadt"); }
let pcTS=0;
// Das Haus so groß wie möglich, aber ganz im Bild. Erst ein sehr hoher Turm auf einem kleinen Laptop lässt sich scrollen.
function sizeTowerPC(dt){ const el=$("turmView"), w=el.clientWidth||600, hb=el.clientHeight||600, W0=aktivesWerk(), sl=W0.floors[0].slots, nah=!S.factory&&W0.floors.length===1, u=46;
  const ziel=Math.max(.58,Math.min(nah?2.3:1.55,w/(nah?470:540),(hb-u)/(towerH()+(nah?6:14)))); pcTS=pcTS&&!$("overlay").innerHTML?pcTS+(ziel-pcTS)*Math.min(1,dt*3.5):ziel; if(Math.abs(ziel-pcTS)<.002) pcTS=ziel;
  TDPR=bildDichte(); TS=pcTS; TVW=w/TS; TVX=(VW-TVW)/2; const hoch=towerH()*TS, h=Math.round(Math.max(hb,hoch+u)); TVH=h/TS; TVY=(h-u-hoch)/TS;
  if(Math.abs(tcv.height-h*TDPR)>2||tcv.width!==Math.round(w*TDPR)){ tcv.style.height=h+"px"; tcv.width=Math.round(w*TDPR); tcv.height=Math.round(h*TDPR); if(h>hb+2) el.scrollTop=1e6; } }
// Der Hinweis steht neben dem, was er meint, nie darüber
function tutBoxPC(box,r){ const b=box.offsetWidth, h=box.offsetHeight, oben=$("kopf").offsetHeight+12, links=parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--pl"))||340;
  let x,y; if(!r){ x=links+14; y=oben; } else { y=r.y+r.h/2-h/2; x=r.x+r.w+20; if(x+b>innerWidth-12) x=r.x-b-20; if(x<12){ x=links+14; y=r.y-h-18; } }
  box.classList.toggle("oben",!r); box.style.left=Math.round(x)+"px"; box.style.right=box.style.bottom="auto"; box.style.top=Math.round(Math.max(oben,Math.min(y,innerHeight-h-12)))+"px"; }
function pcEingaben(){ const zeiger=(el,f)=>el.addEventListener("mousemove",e=>{ if(PC) el.style.cursor=f(e)?"pointer":""; });
  zeiger(tcv,e=>{ const r=tcv.getBoundingClientRect(), x=(e.clientX-r.left)/TS+TVX, y=(e.clientY-r.top)/TS-TVY; return hits.some(h=>x>=h.x&&x<=h.x+h.w&&y>=h.y&&y<=h.y+h.h); });
  zeiger(cv,()=>true);
  // Esc schließt das Fenster, die Leertaste macht Pause
  addEventListener("keydown",e=>{ if(e.target.closest&&e.target.closest("input,textarea")) return;
    if(e.key==="Escape"&&$("cl")) $("cl").click(); else if(e.key===" "&&!$("overlay").innerHTML&&!$("k3intro")){ e.preventDefault(); if(document.activeElement) document.activeElement.blur(); if(!e.repeat) $("pause").click(); } }); }
// Die Stadt erscheint erst im Lauf des Tutorials und bekommt nach dem Verkauf eine Reihe dazu. Beides ändert ihre Größe ohne ein resize.
// Turm und Stadt zugleich zu malen kostet doppelt. In der kleinen Stadt reicht jedes zweite Bild.
let pcReihen=0, pcTakt=0;
function zeichneStadtPC(){ if(++pcTakt%2) return; if(pcReihen!==TOPR()){ pcReihen=TOPR(); pcPruefen(); } const w=cv.clientWidth; if(!w) return; if(Math.abs(w-T*W)>1) size(); drawCity(); }
