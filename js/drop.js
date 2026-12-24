// Der eigene Drop: ankündigen, die Schlange wachsen sehen, dann Menge und Preis entscheiden
/* ================= Drop ================= */
// Aufträge kommen von anderen, den Drop macht man selbst. Eine Minute lang legt die Werkstatt Paare zurück und die Schlange wächst.
// Danach zwei Fragen nacheinander: Wie viele Paare, welcher Preis? Wer knapp hält, macht die nächste Schlange länger, wer alles
// verkauft, kassiert jetzt. Gerechnet bringt jede immer gleiche Antwort höchstens zwei Drittel von dem, was man mit einem Blick
// auf die Schlange schafft. Verlieren kann man nichts: Was übrig bleibt, geht in die Läden.
const DROP_DAUER=60, DROP_PAUSE=240, DROP_GEDULD=150;          // Sekunden: Ankündigung, Pause danach, so lange wartet die Schlange auf eine Antwort
const DROP_MENGE=[1/3,2/3,1], DROP_PREIS=[1,1.6,2.4], DROP_RUHM=5, DROP_RUHM_PLUS=0.2;
// Wer ansteht, ändert sich jedes Mal. Der Anteil, der bei jedem der drei Preise noch kauft.
const DROP_LEUTE={nachbarn:[1,.45,.12], gemischt:[1,.62,.33], sammler:[1,.85,.62]};
const dropOffen=()=>!!S&&!S.k3&&S.factory&&S.tutDone&&extraDa("drop");
const dropRuhm=()=>S.dropRuhm||0;
const dropWartet=()=>Math.max(0,Math.ceil((S.dropT||0)-S.t));
// Der Schuh, der gerade am meisten verkauft wird. Neun von zehn Mal ist das der eigene Entwurf.
const dropModell=()=>premiere()||Object.keys(MODELS).filter(m=>S.open[m]).sort((a,b)=>perMin("sold_"+b)-perMin("sold_"+a))[0]||"runner";
const dropGeht=()=>dropOffen()&&!S.drop&&!dropWartet()&&!(S.auftrag&&S.auftrag.phase==="laeuft")&&!(S.fw&&S.fw.state==="live")&&perMin("sold")>=4;
const dropName=m=>m==="runner"&&eigeneMarke()?markeName():entwurfName(m);
const dropStueck=m=>MODELS[m].p0*hart("preis")*rufFaktor()*samFaktor();
const dropPreis=(D,i)=>Math.round(dropStueck(D.m)*DROP_PREIS[i]);
const dropMenge=(D,i)=>Math.max(1,Math.round(D.got*DROP_MENGE[i]));
const dropKaeufer=(D,i)=>Math.round(D.leute*DROP_LEUTE[D.wer][i]);

function dropStart(){ if(!dropGeht()) return false; const m=dropModell(), prem=premiere()===m; if(prem) S.premiere=null;
  const leute=Math.round((prem?PREMIERE_PLUS:1)*Math.max(9,Math.min(70,perMin("sold_"+m)*1.2))*(1+DROP_RUHM_PLUS*dropRuhm())*(.9+Math.random()*.2)), arten=Object.keys(DROP_LEUTE);
  S.auftrag=null; S.drop={phase:"schlange", m, leute, got:0, wer:S.dropZahl?arten[Math.floor(Math.random()*arten.length)]:"gemischt", ende:S.t+DROP_DAUER}; return true; }
// So viele stehen gerade an. Am Anfang kommen wenige, zum Schluss rennen sie.
const dropDa=D=>D.phase==="schlange"?Math.round(D.leute*Math.pow(Math.max(0,Math.min(1,1-(D.ende-S.t)/DROP_DAUER)),1.4)):D.leute;
function dropStep(){ const D=S.drop; if(!D) return; if(S.k3){ S.drop=null; return; }
  if(S.fw&&S.fw.state==="live"){ D.ende+=DT; return; }
  if(D.phase==="schlange"){ const ziel=Math.min(D.leute,Math.ceil(D.leute*.9));
    while(D.got<ziel){ const k=S.fin[D.m]>0?D.m:(S.fin[D.m+"_s"]||0)>0?D.m+"_s":null; if(!k) break; S.fin[k]--; D.got++; }
    if(S.t>=D.ende){ if(!D.got){ S.drop=null; S.dropT=S.t+30; meldung(TX.x_dr_leer,TX.x_dr_titel,true); return; }
      D.phase="offen"; D.ende=S.t+DROP_GEDULD; } }
  // Wer nicht antwortet, verkauft alles zum normalen Preis. Die Leute sollen nicht umsonst gewartet haben.
  else if(S.t>=D.ende){ const E=dropVerkauf(2,0); if(E) meldung(TX.x_dr_selbst(E.n,zahl(E.geld)),TX.x_dr_titel,true); } }
function dropVerkauf(menge,preis){ const D=S.drop; if(!D||D.phase!=="offen") return null;
  const angebot=dropMenge(D,menge), wollen=dropKaeufer(D,preis), n=Math.min(angebot,wollen), p=dropPreis(D,preis), geld=n*p, alt=dropRuhm();
  // Ruhm gibt es, wenn deutlich mehr Leute kaufen wollten, als Paare da waren. Geht jeder zufrieden heim, redet morgen keiner darüber.
  const knapp=n===angebot&&wollen>=angebot*1.25; S.dropRuhm=Math.max(0,Math.min(DROP_RUHM,alt+(knapp?1:-1)));
  S.money+=geld; S.earned+=geld; S.sold+=n; stat("sold",n); stat("umsatz",geld);
  S.aufBonus=(S.aufBonus||0)+Math.max(0,Math.round(geld-n*dropStueck(D.m)*.6));   // zählt wie ein Auftragsbonus nicht zum Umsatz, sonst würden große Preise teurer
  S.fin[D.m]=(S.fin[D.m]||0)+D.got-n; S.drop=null; S.dropT=S.t+DROP_PAUSE; S.dropZahl=(S.dropZahl||0)+1; S.aufT=Math.max(S.aufT||0,S.t+30);
  pop(HQ,"+"+zahl(geld),"#1F7A55");
  return {m:D.m, n, angebot, wollen, leute:D.leute, p, geld, rest:D.got-n, knapp, aus:n===angebot, ruhm:S.dropRuhm, alt}; }

/* ---------- Das Bild: Laden, Schuh im Fenster, Schlange ---------- */
const DR_JACKE=["#E0472B","#2A55B5","#E9B03A","#1F6B4F","#FBF8F1","#1E7F86","#D98A3D","#8FB4CE"], DR_HAUT=["#F0C39A","#C98E62","#8A5A35","#E6B187","#6B432A"], DR_HAAR=["#1E1D1B","#6B432A","#C98A1B","#3A3732","#B8432F"];
// Eine Person von der Seite, die Füße auf 0/0, etwa 46 hoch
function drPerson(i,tuete,m){ const z=k=>hsh(i,k,7), j=DR_JACKE[Math.floor(z(1)*8)], h=DR_HAUT[Math.floor(z(2)*5)], r=DR_HAAR[Math.floor(z(3)*5)], g=(.9+z(4)*.2).toFixed(2), art=Math.floor(z(5)*4);
  const kopf=art===0?`<path d="M-7-39a7 7 0 0 1 14 0v2H-13v-2z" fill="${j==="#E0472B"?"#2A55B5":"#E0472B"}"/>`:art===1?`<path d="M-7-37c-1-12 15-12 14 0v-3H-7z" fill="${r}"/><circle cx="6" cy="-46" r="3.500" fill="${r}"/>`:art===2?`<path d="M-7-37c0-12 14-12 14 0l1 9H3v-9z" fill="${r}"/>`:`<path d="M-7-38c0-11 14-11 14 0z" fill="${r}"/>`;
  return `<g transform="scale(${g})"><path d="M-6-14H6L7 0H1L0-9-2 0H-8z" fill="#35404F"/><path d="M-9 0h8v-3h-6zM0 0h9v-3H2z" fill="#FBF8F1"/><rect x="-9" y="-31" width="18" height="19" rx="5" fill="${j}"/><rect x="-3" y="-27" width="5" height="13" rx="2.500" fill="rgba(30,29,27,.16)"/><circle cx="0" cy="-37" r="6.500" fill="${h}"/>${kopf}${tuete?`<g transform="translate(-9 -15)"><path d="M-10 0H8v12H-10z" fill="#E0472B"/><path d="M-10 0H8v3H-10z" fill="#A93419"/></g>`:""}</g>`; }
function drBild(D,da,verkauft){ const auf=verkauft!==undefined, W=340, viele=Math.min(da,26), y=n=>148+(n%2)*13, x=n=>124+n*8.1;
  let leute=""; for(const reihe of [0,1]) for(let n=0;n<viele;n++) if(n%2===reihe) leute+=`<g class="drp" style="--i:${n%5}" transform="translate(${x(n).toFixed(1)} ${y(n)})"><g>${drPerson(n,auf&&n<Math.round(viele*verkauft/Math.max(1,da)))}</g></g>`;
  return `<svg class="drbild" viewBox="0 0 ${W} 170" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><path d="M0 0H340V170H0z" fill="#A9DBF5"/><g fill="#C9E8F6"><path d="M118 30h34v90h-34zM160 52h28v70h-28zM196 20h30v100h-30zM236 46h40v76h-40zM284 30h26v90h-26zM318 56h22v66h-22z"/></g>
   <path d="M0 122H340V170H0z" fill="#D8CDBA"/><path d="M0 122H340V126H0z" fill="#BFB39C"/><path d="M10 26H104V136H10z" fill="#FBF8F1"/><path d="M10 26H104V44H10z" fill="#1E1D1B"/>
   <g transform="translate(57 35)">${logoG(7,"#FBF8F1")}</g>${[0,1,2,3,4,5].map(k=>`<path d="M${6+k*17} 48h17v11a8.500 8.500 0 0 1-17 0z" fill="${k%2?"#FBF8F1":"#E0472B"}"/>`).join("")}
   <path d="M17 74H66V122H17z" fill="${"#8FC4DE"}"/><path d="M17 112H66V122H17z" fill="#E9B03A"/><g transform="translate(16 74) scale(.205)">${schuhG(D.m,0,true)}</g>
   ${auf||da<0?`<path d="M73 74H97V136H73z" fill="#3A3732"/><path d="M73 74H97V80H73z" fill="#7A7366"/>`:`<path d="M73 74H97V136H73z" fill="#7A7366"/>${[80,88,96,104,112,120,128].map(q=>`<path d="M73 ${q}H97v2H73z" fill="#5E584D"/>`).join("")}`}
   ${leute}</svg>`; }
const drRuhmHtml=r=>`<div class="ruf"><b>${TX.x_dr_ruhm} <span class="stern">${[0,1,2,3,4].map(i=>`<i class="${i<r?"an":""}">${ZEICHEN.stern}</i>`).join("")}</span></b></div>`;

/* ---------- Das Fenster ---------- */
let dropWahl=null, dropLief=0;
function dropSheet(){ if(!dropOffen()) return; reopen=null; const D=S.drop, kopf=(t,s)=>`<h3 data-still="1">${t}</h3><p>${s}</p>`;
  if(!D){ const m=dropModell(), w=dropWartet(), ok=dropGeht();
    openSheet(`<div data-drop="ruhe">${drBild({m},0)}</div>${kopf(premiere()===m?TX.x_en_premiere:TX.x_dr_titel,TX.x_dr_text(dropName(m)))}
      <div class="opt haupt ${ok?"":"off"}" ${ok?`data-los="1"`:""}><div><b>${ok?TX.x_dr_los:w?TX.x_dr_pause(Math.ceil(w/60)):S.auftrag&&S.auftrag.phase==="laeuft"?TX.x_dr_auftrag:S.fw&&S.fw.state==="live"?TX.x_dr_fw:TX.x_dr_zuwenig}</b></div><em>›</em></div>${drRuhmHtml(dropRuhm())}${entwurfNeu()?entwurfOpt(entwurfNeu()):""}`,()=>{ entwurfKnopf();
      const b=document.querySelector("[data-los]"); if(b) b.onclick=()=>{ if(dropStart()){ KLANG.feier(); brumm(15); dropSheet(); hud(); } }; }); return; }
  if(D.phase==="schlange"){ const da=dropDa(D);
    openSheet(`<div data-drop="schlange" data-da="${da}">${drBild(D,da)}</div><h3 data-still="1">${TX.x_dr_steht(da)}</h3><p>${TX.x_dr_sammeln}</p><div class="drz"><span><b class="drn">${D.got}</b> ${TX.x_dr_paare}</span><span><b class="drt">${aufZeit(D)}</b> ${TX.x_dr_bis}</span></div>`); dropWahl=null; return; }
  // Erst die Menge, dann der Preis. Nie beides auf einmal.
  if(dropWahl===null) openSheet(`<div data-drop="offen">${drBild(D,D.leute)}</div>${kopf(TX.x_dr_wieviel,TX.x_dr_wer[D.wer](D.leute))}`+[0,1,2].map(i=>`<div class="opt" data-menge="${i}"><div><b>${dropMenge(D,i)} ${TX.x_dr_paare}</b><span>${TX.x_dr_menge[i]}</span></div><em>›</em></div>`).join(""),()=>{
    document.querySelectorAll("[data-menge]").forEach(b=>b.onclick=()=>{ dropWahl=+b.dataset.menge; KLANG.paar(); dropSheet(); }); });
  else openSheet(`<div data-drop="offen">${drBild(D,D.leute)}</div>${kopf(TX.x_dr_preis(dropMenge(D,dropWahl)),TX.x_dr_wer[D.wer](D.leute))}`+[0,1,2].map(i=>{ const k=dropKaeufer(D,i); return `<div class="opt" data-preis="${i}"><div><b>${zahl(dropPreis(D,i))}</b><span>${TX.x_dr_wollen(k)}</span><u class="drl"><i style="width:${Math.min(100,k/D.leute*100)}%"></i><s style="left:${Math.min(100,dropMenge(D,dropWahl)/D.leute*100)}%"></s></u></div><em>›</em></div>`; }).join("")+`<p class="drh">${TX.x_dr_strich}</p>`,()=>{
    document.querySelectorAll("[data-preis]").forEach(b=>b.onclick=()=>{ const D=S.drop, E=dropVerkauf(dropWahl,+b.dataset.preis); dropWahl=null; if(E) dropErgebnis(E); else dropSheet(); }); }); }
// Tür auf: Die Zahl läuft hoch, dann kommt der Stempel
function dropErgebnis(E){ const lauf=++dropLief; reopen=null; hud();
  openSheet(`<div data-drop="fertig" class="drf">${drBild(E,E.leute,E.n)}<b class="drst ${E.aus?"aus":""}">${E.aus?TX.x_dr_aus:TX.x_dr_n(E.n)}</b></div><p class="drg">+<span>0</span></p>
    <p>${TX.x_dr_ergebnis(E.n,zahl(E.p))} ${E.knapp?TX.x_dr_knapp(E.wollen-E.angebot):E.rest?TX.x_dr_rest(E.rest):TX.x_dr_satt}</p>${drRuhmHtml(E.ruhm)}${entwurfNeu()?entwurfOpt(entwurfNeu()):""}`,entwurfKnopf);
  const el=document.querySelector("#sheet .drg span"), f=document.querySelector("#sheet .drf"), t0=performance.now(), ruhig=matchMedia("(prefers-reduced-motion:reduce)").matches, dauer=ruhig?1:1100; let ton=0;
  const tick=()=>{ if(lauf!==dropLief||!el.isConnected) return; const q=Math.min(1,(performance.now()-t0)/dauer); el.textContent=zahl(E.geld*q); if(q<1){ if(performance.now()-ton>130){ ton=performance.now(); KLANG.kasse(); } setTimeout(tick,30); return; }
    f.classList.add("fertig"); if(E.aus){ KLANG.feier(); brumm([20,40,20]); } }; tick(); }

/* ---------- Knopf am Rand und Schlange in der Stadt ---------- */
// Der Drop benutzt denselben runden Knopf wie ein Auftrag. Beides gleichzeitig gibt es nicht.
function dropKarte(){ const D=S.drop, el=$("auftrag"), offen=document.querySelector("#sheet [data-drop]"), fertig=D.phase==="offen";
  setzeWennNeu(el,`<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="28" fill="#FFFDF8"/><circle class="uhr" cx="32" cy="32" r="28" pathLength="100"/></svg>${shoeIcon(D.m,34)}<b>${fertig?TX.x_dr_auf:dropDa(D)}</b>`);
  el.classList.toggle("an",!fertig); el.classList.remove("knapp"); el.querySelector(".uhr").style.strokeDasharray=Math.max(0,(D.ende-S.t)/(fertig?DROP_GEDULD:DROP_DAUER)*100)+" 100";
  if(fertig&&!D.gemeldet){ D.gemeldet=true; KLANG.paar(); if(!offen) meldung(TX.x_dr_bereit(D.leute),TX.x_dr_tippen,true,dropSheet,shoeIcon(D.m,28),()=>S.drop===D); }
  if(!offen) return; if(offen.dataset.drop!==D.phase){ if(offen.dataset.drop!=="fertig") dropSheet(); return; }
  if(!fertig){ const da=dropDa(D); document.querySelector("#sheet .drn").textContent=D.got; document.querySelector("#sheet .drt").textContent=aufZeit(D);
    if(+offen.dataset.da!==da){ offen.dataset.da=da; offen.innerHTML=drBild(D,da); document.querySelector("#sheet h3").textContent=TX.x_dr_steht(da); } } }
const dropKnopf=()=>S&&S.drop?dropSheet():auftragSheet();
const dropOpt=()=>{ const m=dropModell(), D=S.drop, w=dropWartet(); return `<div class="opt" data-dropauf="1">${schuhSvg(m,64)}<div><b>${TX.x_dr_titel}</b><span>${D?TX.x_dr_steht(dropDa(D)):w?TX.x_dr_pause(Math.ceil(w/60)):TX.x_dr_opt}</span></div><em>›</em></div>`; };
// Von oben, wie alles in der Stadt: Die Schlange steht rechts neben deinem Haus und biegt am Rand um. Weiter unten läge sie hinter der Leiste.
function dropStadt(c,t){ const D=S.drop; if(!D) return; const n=Math.min(dropDa(D),45), jeR=15;
  for(let i=n-1;i>=0;i--){ const r=Math.floor(i/jeR), q=i%jeR, x=60+(r%2?jeR-1-q:q)*15, y=44-r*15+Math.sin(t*2.4+i*1.7)*1.3, z=k=>hsh(i,k,7);
    c.fillStyle="rgba(30,27,22,.22)"; c.beginPath(); c.ellipse(x+2,y+4,6.500,5,0,0,7); c.fill(); rund(c,x-6.500,y-4,13,9,4.500,DR_JACKE[Math.floor(z(1)*8)]); kreis(c,x,y,4.200,DR_HAAR[Math.floor(z(3)*5)]); } }
