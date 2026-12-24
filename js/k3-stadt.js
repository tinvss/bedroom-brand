// Kapitel 3: was in der Stadt passiert, solange niemand angreift. Etappen als Weg bis zum Finale,
// Rivalen, die man ganz aus der Stadt wirft, Waffenstillstand und Ereignisse mit einer Entscheidung.
/* ================= Kapitel 3: Etappen ================= */
// Zwischen dem ersten Haus und dem Finale lagen für ruhige Spieler bis zu zwanzig Minuten ohne Ziel.
// f: Belohnung als Anteil am Startbudget. ok liest nur den Stand, deshalb zählt auch, was in alten Ständen schon geschafft ist.
const K3_ETAPPEN=[
 {id:"zwei",    f:0.15, ok:()=>k3Meine().length>=2,  st:()=>[k3Meine().length,2]},
 {id:"aktie",   f:0.15, ok:()=>(k3P().rekord||0)>0},
 {id:"vier",    f:0.4,  ok:()=>k3Meine().length>=4,  st:()=>[k3Meine().length,4]},
 {id:"umbau",   f:0.3,  ok:()=>k3Meine().some(b=>S.k3.g[b.id].reno>0)},
 {id:"holen",   f:0.6,  ok:()=>k3Meine().some(b=>b.o)},
 {id:"viertel", f:0.9,  ok:()=>K3_VIERTEL.some(v=>k3ViertelKomplett(v.id))},
 {id:"raus",    f:1.2,  ok:()=>Object.keys(k3Raus()).length>=1},
 {id:"zehn",    f:1.5,  ok:()=>k3Meine().length>=10, st:()=>[k3Meine().length,10]},
 {id:"finale",  f:2,    ok:()=>!!k3F().offen,        st:()=>[4-Math.min(4,k3FReste().length),4]}];
const k3Et=()=>S.k3.et=S.k3.et||{da:{},geholt:{}};
const k3EtLohn=e=>Math.round(S.k3.budget*e.f/1000)*1000;
// Zuerst, was abzuholen ist, sonst die nächste offene Etappe
const k3EtDran=()=>{ const E=k3Et(); return K3_ETAPPEN.find(e=>E.da[e.id]&&!E.geholt[e.id])||K3_ETAPPEN.find(e=>!E.da[e.id]); };
// Einmal geschafft bleibt geschafft, auch wenn das Haus vor dem Abholen wieder weg ist
function k3EtStep(){ const E=k3Et(); for(const e of K3_ETAPPEN) if(!E.da[e.id]&&e.ok()) E.da[e.id]=true; }
function k3EtHolen(){ const E=k3Et(), e=k3EtDran(); if(!e||!E.da[e.id]) return false;
  E.geholt[e.id]=true; const n=k3EtLohn(e); S.money+=n; S.earned+=n; k3Hoch(5); return true; }
function k3EtZeigen(){ const el=$("k3etappe"), e=k3EtDran(); let h="";
  if(e){ const da=!!k3Et().da[e.id], st=!da&&e.st?e.st():null, nr=K3_ETAPPEN.indexOf(e)+1;
    h=`<button class="${da?"da":""}" ${da?`data-hol="1"`:`data-was="1"`}><i>${da?ZEICHEN.haken:nr}</i><span><b>${TX.k3_et[e.id][0]}</b>${st?` <u>${st[0]}/${st[1]}</u>`:""}</span><em>${da?`<q>${TX.k3_et_holen} </q>`:""}+${k3Fmt(k3EtLohn(e))}</em></button>`; }
  if(el.dataset.h===h) return; el.dataset.h=h; el.innerHTML=h;
  const b=el.querySelector("button"); if(b) b.onclick=()=>{ if(b.dataset.hol){ if(k3EtHolen()){ KLANG.feier(); brumm([20,40,20]); hud(); } } else k3EtSheet(); }; }
function k3EtSheet(){ reopen=null; const E=k3Et(), dran=k3EtDran();
  openSheet(`<h3>${TX.k3_et_titel}</h3><p>${TX.k3_et_text}</p>${heuteAn()?heuteOpt():""}`+K3_ETAPPEN.map(e=>{ const da=E.da[e.id];
    return `<div class="k3etz ${da?"an":""} ${e===dran?"dran":""}"><i>${da?ZEICHEN.haken:K3_ETAPPEN.indexOf(e)+1}</i><div><b>${TX.k3_et[e.id][0]}</b><span>${TX.k3_et[e.id][1]}</span></div><em>${k3Fmt(k3EtLohn(e))}</em></div>`; }).join(""),heuteKnopf); }

/* ================= Kapitel 3: Raus aus der Stadt ================= */
// Wem kein Haus mehr gehört, der geht, und zwar für immer. Er kauft und greift nie wieder an und lässt etwas da.
// Goldhorn zählt nicht dazu, seinen Abgang macht das Finale.
const K3_RAUS=["hammer","bloom","blink"];
const K3_ERBE={hype:0.7, miete:1.15, abwehr:0.5, aufschlag:0.15};
const k3Raus=()=>S.k3.raus=S.k3.raus||{};
const k3IstRaus=k=>!!k3Raus()[k];
function k3RausStep(){ const K=S.k3; for(const k of K3_RAUS){ if(k3IstRaus(k)||K3_GEB.some(b=>K.g[b.id].o===k)||(K.auktion&&K.auktion.rival===k)) continue;
  k3Raus()[k]=S.t; if(K.angriff&&K.angriff.rival===k) K.angriff=null; if(K.ereignis&&K.ereignis.rival===k) K.ereignis=null;
  k3Hoch(15); k3Erklaer("k3raus_"+k,TX.k3_raus_titel(K3_RIVALEN[k].n),TX.k3_raus[k][0]+`<p><b>${TX.k3_raus_erbe}</b> ${TX.k3_raus[k][1]}</p>`); return; } }

// Waffenstillstand: vier Minuten kein Angriff von einem bestimmten Rivalen
const K3_FRIEDEN=240;
const k3Friede=k=>Math.max(0,Math.ceil(((S.k3.friede||{})[k]||0)-S.t));
const k3FriedePreis=()=>Math.round(S.k3.budget*(0.1+k3Gewicht()*1.2)/1000)*1000;
const k3FriedeGeht=k=>!k3IstRaus(k)&&!k3Friede(k)&&!(k==="goldhorn"&&k3F().offen);   // im Finale verhandelt Goldhorn nicht mehr
function k3FriedeKaufen(k){ const c=k3FriedePreis(); if(!k3FriedeGeht(k)||S.money<c) return false;
  S.money-=c; (S.k3.friede=S.k3.friede||{})[k]=S.t+K3_FRIEDEN; k3Rv(k).rache=false;
  if(S.k3.angriff&&S.k3.angriff.rival===k) S.k3.angriff=null; return true; }

/* ================= Kapitel 3: Ereignisse ================= */
// Alle paar Minuten will jemand etwas. Zwei Knöpfe, 25 Sekunden. Wer nicht antwortet, sagt nein.
const K3_ERE_ZEIT=25, K3_ERE_TAKT=100, K3_FEST=90, K3_STREIK=60;
const k3Rund=n=>Math.max(1000,Math.round(n/1000)*1000);
const k3Zufall=a=>a[Math.floor(Math.random()*a.length)];
const k3Skylinewert=()=>k3Meine().reduce((a,b)=>a+S.k3.g[b.id].wert,0);
const k3Fest=v=>!!(S.k3.fest&&S.k3.fest.v===v&&S.k3.fest.ende>S.t);
// start: liefert die Einzelheiten oder null, wenn das Ereignis gerade nicht passt. ja/nein: was die Antwort bewirkt.
const K3_EREIGNISSE={
 // Ein Rivale bietet mehr, als das Haus wert ist
 angebot:{ start:()=>{ const k=k3Zufall(Object.keys(K3_RIVALEN).filter(x=>!k3IstRaus(x)&&!(x==="goldhorn"&&(k3F().offen||k3FFertig())))||[]), H=k3Meine().filter(b=>b.typ!=="turm"&&!K3_TYPEN[b.typ].waffe);
     if(!k||k3Meine().length<4||!H.length) return null; const b=k3Zufall(H); return {id:b.id, rival:k, preis:k3Rund(S.k3.g[b.id].wert*1.7)}; },
   geht:()=>true,
   ja:E=>{ const G=S.k3.g[E.id]; if(G.o!=="du") return; G.o=E.rival; G.kaufT=S.t; S.money+=E.preis; k3Pop(k3Geb(E.id),"+"+k3Fmt(E.preis),"#7CE0A6"); },
   nein:()=>k3Hoch(6)},
 // Die Belegschaft streikt: einmal zahlen oder eine Minute ohne Einnahmen
 streik:{ start:()=>{ const H=k3Meine().filter(b=>b.typ!=="turm"&&!K3_TYPEN[b.typ].waffe); if(!H.length) return null; const b=H.sort((a,c)=>k3Rate(c)-k3Rate(a))[0];
     return {id:b.id, preis:k3Rund(k3Rate(b)*0.6)}; },
   ja:E=>{ S.money-=E.preis; k3Hoch(3); },
   nein:E=>{ S.k3.g[E.id].aus=S.t+K3_STREIK; k3Pop(k3Geb(E.id),TX.k3_pop_streik,"#FF6B5B"); }},
 // Ein Star will auf dem Dach feiern
 promi:{ start:()=>k3Hype()>75?null:{id:k3Zufall(k3Meine()).id, preis:k3Rund(S.k3.budget*0.04+k3Skylinewert()*0.03)},
   ja:E=>{ S.money-=E.preis; k3Hoch(28); k3Pop(k3Geb(E.id),TX.k3_pop_party,"#E9B03A"); }, nein:()=>{}},
 // Die Bürgermeisterin sammelt für einen Park und hat bei der Aufsicht ein gutes Wort
 park:{ start:()=>k3A().v<30?null:{id:k3Zufall(k3Meine()).id, preis:k3Rund(S.k3.budget*0.05+k3Skylinewert()*0.03)},
   ja:E=>{ S.money-=E.preis; k3A().v=Math.max(0,k3A().v-30); k3Hoch(4); }, nein:()=>{}},
 // Ein Rivale braucht sofort Geld und verkauft ohne Aufschlag und ohne Bieterkampf
 not:{ start:()=>{ const H=K3_GEB.filter(b=>{ const o=S.k3.g[b.id].o; return o&&o!=="du"&&k3Kaufbar(b)&&S.money>=S.k3.g[b.id].wert*0.9; }); if(!H.length) return null;
     const b=k3Zufall(H); return {id:b.id, rival:S.k3.g[b.id].o, preis:k3Rund(S.k3.g[b.id].wert*0.9)}; },
   geht:E=>S.money>=E.preis&&S.k3.g[E.id].o===E.rival&&k3Kaufbar(k3Geb(E.id)),
   ja:E=>{ k3Kaufen(E.id,E.preis); }, nein:()=>{}},
 // Straßenfest: für kurze Zeit doppelte Einnahmen in einem Viertel
 fest:{ start:()=>{ const V=K3_VIERTEL.filter(v=>k3Meine().filter(b=>b.v===v.id&&b.typ!=="turm").length>=2); if(!V.length) return null; const v=k3Zufall(V), H=k3Meine().filter(b=>b.v===v.id);
     return {id:H[0].id, v:v.id, preis:k3Rund(H.reduce((a,b)=>a+k3Rate(b),0)*0.5)}; },
   ja:E=>{ S.money-=E.preis; S.k3.fest={v:E.v,ende:S.t+K3_FEST}; k3Hoch(8); k3Meine().filter(b=>b.v===E.v).forEach(b=>k3Pop(b,"×2","#E9B03A")); }, nein:()=>{}}};
const k3EreGeht=E=>{ const D=K3_EREIGNISSE[E.art]; return D.geht?D.geht(E):S.money>=E.preis; };
function k3EreStart(art){ const E=K3_EREIGNISSE[art].start(); if(!E) return false; S.k3.ereignis=Object.assign({art,ende:S.t+K3_ERE_ZEIT},E); return true; }
function k3EreAntwort(ja){ const E=S.k3.ereignis; if(!E||(ja&&!k3EreGeht(E))) return false; S.k3.ereignis=null; K3_EREIGNISSE[E.art][ja?"ja":"nein"](E); return true; }
function k3EreStep(){ const K=S.k3, E=K.ereignis;
  if(E){ const o=K.g[E.id].o;   // das Haus, um das es geht, kann inzwischen den Besitzer gewechselt haben
    if(E.art==="not"?o!==E.rival:o!=="du") K.ereignis=null; else if(S.t>=E.ende) k3EreAntwort(false); return; }
  if(K.ereT===undefined) K.ereT=S.t+K3_ERE_TAKT;
  // Nie zusammen mit etwas anderem, das eine Antwort will
  if(S.t<K.ereT||!k3Meine().length||K.auktion||K.angriff||k3AKlopft()||k3P().akt||k3FFertig()&&!k3F().schluss) return;
  const arten=Object.keys(K3_EREIGNISSE).filter(a=>a!==K.ereArt); let art; 
  while(arten.length){ art=arten.splice(Math.floor(Math.random()*arten.length),1)[0]; if(k3EreStart(art)){ K.ereArt=art; K.ereT=S.t+K3_ERE_ZEIT+K3_ERE_TAKT*(0.7+Math.random()*0.6); return; } }
  K.ereT=S.t+15; }
function k3EreKarte(E,w){ const b=k3Geb(E.id), T=TX.k3_ere[E.art], v=E.v&&K3_VIERTEL.find(x=>x.id===E.v).n, r=E.rival&&K3_RIVALEN[E.rival].n;
  return `<div class="k3karte ere breit" data-geh="${E.id}">${k3LogoSvg(E.rival||"du",30)}<div class="txt"><b>${T.t(b.n,r,v)}</b><span>${T.s} <span data-w="${w}"></span></span></div>
    <div class="kn"><button data-ere="1" ${k3EreGeht(E)?"":"disabled"}>${T.ja(k3Fmt(E.preis))}</button><button class="still" data-ere="0">${T.nein}</button></div></div>`; }

function k3StadtStep(){ k3EtStep(); k3RausStep(); k3EreStep(); }
