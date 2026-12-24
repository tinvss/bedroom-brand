// Die eigene Marke: Sneaker gestalten, Logo, Name. Der Entwurf ersetzt den Runner überall im Spiel.
/* ================= Marke ================= */
// S.marke ist {f,a,w,sohle,logo,name}: Farbe vom Schuh, Akzent, Sohle. Fehlt es, sieht alles aus wie der rote Runner, und die Werkstatt heißt Sohle.
const MARKE_FARBEN=["#E0472B","#E9B03A","#1F6B4F","#58B8AE","#2A55B5","#E79AA6","#FBF8F1","#2B2926"];
const MARKE_START={f:"#E0472B",a:"#FBF8F1",w:"#FBF8F1",sohle:"lauf",logo:"streifen",name:""}, MARKE_LANG=12;
// Zeichen um 0/0, etwa 36 breit. "abc" ist der erste Buchstabe vom Namen. Kein Blitz, kein Hammer, keine Blume: Die gehören den Rivalen.
const LOGOS={
 streifen:"M-16 14L-4 -14H5L-7 14ZM1 14L10 -8H18L9 14Z",
 diamant:"M-10 -15H10L18 -5H-18ZM-18 -2H18L0 17Z",
 stern:"M"+Array.from({length:10},(_,i)=>{ const a=i*Math.PI/5-Math.PI/2, r=i%2?7.6:18; return (Math.cos(a)*r).toFixed(1)+" "+(Math.sin(a)*r+1).toFixed(1); }).join("L")+"Z",
 krone:"M-16 12L-18 -9L-8 0L0 -14L8 0L18 -9L16 12Z",
 ring:"M0 -16A16 16 0 1 0 0 16A16 16 0 1 0 0 -16ZM0 -7A7 7 0 1 1 0 7A7 7 0 1 1 0 -7Z",
 welle:"M-18 -5C-12 -14 -6 -14 0 -5S12 4 18 -5V5C12 14 6 14 0 5S-12 -4 -18 5Z",
 herz:"M0 16C-23 0 -18 -14 -9 -14C-4 -14 -1 -11 0 -8C1 -11 4 -14 9 -14C18 -14 23 0 0 16Z",
 abc:""};
const RUNNER_ROH=SCHUHE.runner, RUNNER_STREIFEN=RUNNER_ROH.slice(4,6), COURT_SOHLE=SCHUHE.court.slice(-3);
const MARKE_SOHLEN={
 lauf:RUNNER_ROH.slice(9,12), flach:COURT_SOHLE,
 plateau:[["M15 112C13 107 18 103 26 105C60 111 84 109 120 111C156 113 196 111 222 109C232 108 236 113 235 121L232 139C230 146 224 150 216 150L36 150C24 150 18 146 17 138Z","w"],
  ["M16 129C60 133 180 133 234 128L232 139C230 146 224 150 216 150L36 150C24 150 18 146 17 138Z","s"],["M19 143H231C228 148 222 150 216 150H36C28 150 22 148 19 143Z","k"],["M25 120C70 125 180 125 227 118","N"]],
 profil:[["M17 118C14 128 17 138 34 138L196 138C219 138 234 132 234 122C234 114 227 111 220 114C196 123 154 122 120 119C82 116 44 124 17 118Z","w"],
  ["M16 127C60 131 180 133 234 124C232 134 216 139 196 139L34 139C22 139 16 134 16 127Z","s"],["M22 135H228L218 143H30Z"+Array.from({length:10},(_,i)=>`M${29+i*19} 141h14l-3 9h-8z`).join(""),"k"]]};
const hell=h=>{ const n=parseInt(h.slice(1),16); return (.3*(n>>16)+.59*((n>>8)&255)+.11*(n&255))/255; };
// Schwarz wird im Schatten heller, sonst verschwindet jede Kante
const schattiert=(h,q)=>{ if(hell(h)>.25) return mischSchwarz(h,q); const n=parseInt(h.slice(1),16); return "#"+[16,8,0].map(s=>Math.min(255,((n>>s)&255)+26).toString(16).padStart(2,"0")).join(""); };
const nameSauber=s=>String(s||"").replace(/[^\p{L}\p{N} .\-!+]/gu,"").replace(/\s+/g," ").trimStart().slice(0,MARKE_LANG);
function markeGueltig(M){ const G={...MARKE_START,...(M||{})}; for(const k of ["f","a","w"]) if(!MARKE_FARBEN.includes(G[k])) G[k]=MARKE_START[k];
  if(!Object.hasOwn(MARKE_SOHLEN,G.sohle)) G.sohle="lauf"; if(!Object.hasOwn(LOGOS,G.logo)) G.logo="streifen"; G.name=nameSauber(G.name).trim(); return G; }

// Was gerade gezeichnet wird: der Entwurf im Studio oder die Marke im Spielstand
let markeBild=null;
const markenTon=B=>({f:B.f, d:schattiert(B.f,.76), h:B.a, w:B.w, s:schattiert(B.w,.86), k:B.w==="#2B2926"?"#5A554C":"#23211E", l:B.w!==B.f?B.w:B.a});
function zeigeMarke(M,E){ markeBild=M?markeGueltig(M):null; const B=markeBild;
  if(!B){ SCHUHE.runner=RUNNER_ROH; delete schuhToene.runner; }
  else { const logo=B.logo==="streifen"?RUNNER_STREIFEN:B.logo==="abc"?[[markeBuchstabe(),"T",[1,109,B.sohle==="plateau"?105:111]]]:[[LOGOS[B.logo],"h",[1,109,B.sohle==="plateau"?90:95]]];
    SCHUHE.runner=[...RUNNER_ROH.slice(0,4),...RUNNER_ROH.slice(6,9),RUNNER_ROH[12],...logo,...MARKE_SOHLEN[B.sohle]];
    schuhToene.runner=markenTon(B); }
  if(typeof Path2D!=="undefined") SCHUH_WEG.runner=schuhWege(SCHUHE.runner);
  zeigeEntwuerfe(E);
  for(const k in bildVorrat) delete bildVorrat[k]; }   // Bilder in den Fenstern zeigen den Schuh auch
const markeBuchstabe=()=>((markeBild&&markeBild.name)||"Sohle").trim()[0].toUpperCase();
const eigeneMarke=()=>!!(S&&S.marke);
const markeName=()=>(S&&S.marke&&S.marke.name)||"Sohle";

// Das Zeichen allein, für Dachschild, Karton und Kapitel 3. r ist die halbe Breite.
const LOGO_WEG={};
function cLogo(c,x,y,r,f){ const L=(markeBild||MARKE_START).logo; c.fillStyle=f;
  if(L==="abc"){ c.font=`800 ${r*2.3}px ${SCHRIFT}`; c.textAlign="center"; c.fillText(markeBuchstabe(),x,y+r*.82); return; }
  c.save(); c.translate(x,y); c.scale(r/18,r/18); c.fill(LOGO_WEG[L]=LOGO_WEG[L]||new Path2D(LOGOS[L])); c.restore(); }
function logoG(r,f,L){ L=L||(markeBild||MARKE_START).logo; return L==="abc"?`<text y="${r*.82}" text-anchor="middle" font-size="${r*2.3}" font-weight="800" fill="${f}">${markeBuchstabe()}</text>`:`<path transform="scale(${(r/18).toFixed(3)})" fill="${f}" d="${LOGOS[L]}"/>`; }

// Texte nennen die Werkstatt {M}. So steht überall der Name, den der Spieler gewählt hat.
(function namen(o){ for(const k of Object.keys(o)){ const v=o[k]; if(typeof v==="string"){ if(v.includes("{M}")) Object.defineProperty(o,k,{get:()=>v.replaceAll("{M}",markeName())}); } else if(v&&typeof v==="object") namen(v); } })(TX);
{ const alt=TX.k3_du_firma; Object.defineProperty(TX,"k3_du_firma",{get:()=>eigeneMarke()?markeName()+" Holding":alt}); }

/* ---------- Das Studio ---------- */
// Oben der Schuh auf seinem Karton, unten immer nur eine Frage. Beim ersten Mal führt der Knopf durch alle vier.
const STUDIO=["farbe","sohle","logo","name"];
let studio=null;
// Ein zweites und drittes Modell kommt erst mit eigenen Drops dazu (js/entwurf.js). Die haben nur Farben, also zwei Fragen.
function studioAuf(m){ if(studio||teilen) return; $("sheet").innerHTML=""; reopen=null; const erst=!S.marke; m=!erst&&entwurfModelle().includes(m)?m:"runner";
  studio={E:{...(S.entwurf||{}),runner:markeGueltig(S.marke)}, m, i:0, erst, pause:paused, neu:{}}; S.seen.marke=true; paused=true; setPauseUI(); $("pausenleiste").classList.remove("an");
  $("overlay").innerHTML=`<div class="titel studio"><div class="kopfz"><h2>${TX.x_ma_titel}</h2><button id="stZu">${erst?TX.x_ma_spaeter:TX.x_ma_zurueck}</button></div><div id="stModell"></div><div id="stBild"></div>
    <div class="tt"><div class="ti"><nav id="stTabs"></nav><div id="stFeld"></div><button id="stOk"></button></div></div></div>`;
  $("stZu").onclick=()=>studioZu(false);
  $("stOk").onclick=()=>{ if(studio.erst&&studio.i<STUDIO.length-1){ studio.i++; studioZeigen(); } else studioZu(true); };
  studioModell(m); }
function studioModell(m){ studio.m=m; studio.i=0; if(m!=="runner"&&!studio.E[m]){ studio.E[m]=entwurfGueltig(m); studio.neu[m]=true; } studioZeigen(); }
function studioZu(nehmen){ const {erst,pause:war,E,neu,m}=studio;
  if(nehmen){ S.marke=markeGueltig(E.runner); const mehr=entwurfModelle().filter(k=>E[k]&&(!neu[k]||k===m||neu[k]==="bunt")); if(mehr.length){ S.entwurf=S.entwurf||{}; for(const k of mehr) S.entwurf[k]=entwurfGueltig(k,E[k]); }
    const frisch=mehr.filter(k=>neu[k]); if(frisch.length&&!S.k3) S.premiere=frisch.includes(m)?m:frisch[0]; }
  studio=null; zeigeMarke(S.marke); $("overlay").innerHTML=""; paused=war; setPauseUI(); if(war) pausenLeiste(true);
  if(nehmen){ saveGame(); KLANG.feier(); brumm([20,40,20]); if(erst) meldung(TX.x_ma_da(markeName()),TX.x_ma_da_s,true,teilenAuf); else if(neu[m]&&!S.k3) meldung(TX.x_en_da(entwurfName(m)),TX.x_en_da_s,true,null,schuhSvg(m,34)); }
  if(!S.k3) renderHand(); hud(); }
function studioBild(){ const {E,m}=studio; zeigeMarke(E.runner,E); $("stBild").innerHTML=titelBild(E.runner,m); }
function studioZeigen(){ const {E,m,i,erst}=studio, M=E[m], fragen=m==="runner"?STUDIO:STUDIO.slice(0,2), t=fragen[i], mehr=erst?[]:entwurfModelle(); studioBild();
  $("stModell").innerHTML=mehr.length?["runner",...mehr].map(k=>`<button data-mo="${k}" class="${k===m?"an":""}">${MODELS[k].n}</button>`).join(""):"";
  document.querySelectorAll("[data-mo]").forEach(b=>b.onclick=()=>studioModell(b.dataset.mo));
  $("stTabs").innerHTML=fragen.map((k,q)=>`<button data-st="${q}" class="${q===i?"an":""}">${TX.x_ma_tab[k]}</button>`).join("");
  document.querySelectorAll("[data-st]").forEach(b=>b.onclick=()=>{ studio.i=+b.dataset.st; studioZeigen(); });
  $("stOk").textContent=erst&&i<STUDIO.length-1?TX.continue_2:TX.x_ma_fertig;
  const farben=(k,n)=>`<p>${n}</p><div class="farben">${MARKE_FARBEN.map((f,q)=>`<button data-f="${k}" data-w="${f}" class="${M[k]===f?"an":""}" style="background:${f};color:${hell(f)>.6?"#1E1D1B":"#fff"}" aria-label="${n}: ${TX.x_ma_farbe[q]}">${M[k]===f?ZEICHEN.haken:""}</button>`).join("")}</div>`;
  const wahl=(k,L,bild)=>`<div class="wahl">${L.map(w=>`<button data-f="${k}" data-w="${w}" class="${M[k]===w?"an":""}" aria-label="${TX.x_ma_wahl[w]}">${bild(w)}</button>`).join("")}</div>`;
  const teil=(T,vb)=>`<svg viewBox="${vb}">${T.map(([d,a])=>a==="N"?"":`<path d="${d}" fill="${a==="w"?"#F4EDE0":a==="s"?"#C9BFAD":"#8C8475"}"/>`).join("")}</svg>`;
  $("stFeld").innerHTML=t==="farbe"?farben("f",TX.x_ma_schuh)+farben("a",TX.x_ma_akzent)
    :t==="sohle"&&m!=="runner"?farben("w",TX.x_ma_sohle):t==="sohle"?wahl("sohle",Object.keys(MARKE_SOHLEN),w=>teil(MARKE_SOHLEN[w],"10 97 104 56"))+farben("w",TX.x_ma_sohle)
    :t==="logo"?wahl("logo",Object.keys(LOGOS),w=>`<svg viewBox="-24 -24 48 48">${logoG(18,"#F4EDE0",w)}</svg>`)
    :`<p>${TX.x_ma_frage}</p><input id="stName" maxlength="${MARKE_LANG}" value="${M.name}" placeholder="Sohle" autocomplete="off" autocapitalize="words" spellcheck="false" enterkeyhint="done" aria-label="${TX.x_ma_frage}"><p class="klein">${TX.x_ma_klein}</p>`;
  document.querySelectorAll("[data-f]").forEach(b=>b.onclick=()=>{ const k=b.dataset.f, w=b.dataset.w;
    // Schuh und Akzent in einer Farbe: dann wäre das Logo weg. Also tauschen die beiden.
    if(k==="f"&&w===M.a) M.a=M.f; else if(k==="a"&&w===M.f) M.f=M.a;
    M[k]=w; if(studio.neu[m]) studio.neu[m]="bunt"; studioZeigen(); });
  const n=$("stName"); if(n){ n.oninput=()=>{ const s=nameSauber(n.value); if(s!==n.value) n.value=s; M.name=s; studioBild(); }; n.onkeydown=e=>{ if(e.key==="Enter") n.blur(); }; } }

// Sobald die Werkstatt läuft, geht das Studio einmal von selbst auf, nicht mitten in der Einführung der Maschinen. Wer schon länger spielt, bekommt nur eine Meldung.
let markeGemeldet=null;
function markeStep(){ if(!S.factory||S.marke||S.seen.marke||!extraDa("marke")||S.defer&&S.defer.some(d=>d.key==="fac")||$("overlay").innerHTML||$("sheet").innerHTML||$("k3intro")||paused) return;
  if(!extraKenner()&&S.extra.marke) return studioAuf();
  // Erst wenn die Meldung wirklich dran ist, gilt sie als gesehen. Sonst ginge sie beim Neuladen verloren.
  if(markeGemeldet!==S&&trWarten.length<4){ markeGemeldet=S; meldung(TX.x_ma_neu,TX.x_ma_neu_s,true,studioAuf,null,()=>{ S.seen.marke=true; return !S.marke; }); } }
const markeOpt=()=>`<div class="opt" data-studio="1">${schuhSvg("runner",64)}<div><b>${eigeneMarke()?markeName():TX.x_ma_titel}</b><span>${eigeneMarke()?TX.x_ma_aendern:TX.x_ma_neu_s}</span></div><em>›</em></div>`;
