// Trophäen, Pausenleiste und die neue Runde
/* ================= Trophäen ================= */
// Trophäen liegen neben dem Spielstand und überleben ein neues Spiel. Sie lesen nur, was ohnehin im Stand steht,
// deshalb bekommt auch ein alter Spielstand nachträglich, was er schon geschafft hat.
const TR_KEY="bb.trophaeen"+(testModus()?".test":"");
let trHat={}; try{ trHat=JSON.parse(localStorage.getItem(TR_KEY))||{}; }catch(e){}
const trFinale=()=>!!S.k3&&k3FFertig();
const TROPHAEEN=[
 {id:"paar",      kap:1, ok:()=>S.sold>=1},
 {id:"werkstatt", kap:1, ok:()=>S.factory},
 {id:"hundert",   kap:1, ok:()=>S.sold>=100, st:()=>[S.sold,100]},
 {id:"tausend",   kap:1, ok:()=>S.sold>=1000, st:()=>[S.sold,1000]},
 {id:"versteck",  kap:1, ok:()=>S.cleared>=1},
 {id:"turm",      kap:1, ok:()=>S.floors.length>=FLOOR_COST.length, st:()=>[S.floors.length,FLOOR_COST.length]},
 {id:"stadt",     kap:1, ok:()=>S.districts.every(d=>d.shop), st:()=>[S.districts.filter(d=>d.shop).length,S.districts.length]},
 {id:"anwalt",    kap:1, ok:()=>S.sues>=3, st:()=>[S.sues,3]},
 {id:"forschung", kap:1, ok:()=>allResearched(), st:()=>[resFertig(),TECH.length]},
 {id:"auftrag",   kap:1, ok:()=>(S.ruf||0)>=1},
 {id:"ruf",       kap:1, ok:()=>rufSterne()>=5, st:()=>[S.ruf||0,RUF_STUFEN[4]]},
 {id:"serie",     kap:1, ok:()=>SERIEN.some(samVoll), st:()=>[Math.max(...SERIEN.map(samIn)),6]},
 {id:"modewoche", kap:1, ok:()=>S.exited||!!(S.fw&&S.fw.state==="won")},
 {id:"uhr",       kap:2, ok:()=>!!S.uhr&&boutiquen().some(b=>b.verkauft>=1)},
 {id:"meister",   kap:2, ok:()=>S.meisterFertig},
 {id:"kratzer",   kap:2, ok:()=>S.meisterFertig&&!!S.mw&&!S.mw.expWeg},
 {id:"tempo",     kap:2, ok:()=>S.meisterFertig&&(S.k3?S.k3alt?S.k3alt.t:S.k3.t0:S.t)<=3600},
 {id:"haus",      kap:3, ok:()=>!!S.k3&&k3Meine().length>=1},
 {id:"viertel",   kap:3, ok:()=>!!S.k3&&K3_VIERTEL.some(v=>k3ViertelKomplett(v.id))},
 {id:"raus",      kap:3, ok:()=>!!S.k3&&Object.keys(k3Raus()).length>=1},
 {id:"allein",    kap:3, ok:()=>!!S.k3&&K3_RAUS.every(k3IstRaus), st:()=>[S.k3?Object.keys(k3Raus()).length:0,3]},
 {id:"blase",     kap:3, ok:()=>!!S.k3&&!!S.k3.p&&(S.k3.p.platz||0)>=1},
 {id:"rekord",    kap:3, ok:()=>!!S.k3&&!!S.k3.p&&(S.k3.p.rekord||0)>=S.k3.budget},
 {id:"finale",    kap:3, ok:trFinale},
 {id:"sauber",    kap:3, ok:()=>trFinale()&&!!S.k3.fin.bilanz&&!S.k3.fin.bilanz.razzien},
 {id:"alles",     kap:3, ok:()=>trFinale()&&k3Meine().length===K3_GEB.length},
 {id:"sammlung",  kap:3, ok:()=>samZahl()>=SAM_ALLE.length, st:()=>[samZahl(),SAM_ALLE.length]},
 {id:"hart",      kap:3, ok:()=>trFinale()&&!!S.hart}];
const trZahl=()=>TROPHAEEN.filter(t=>trHat[t.id]).length;
const TR_POKAL=an=>`<svg width="26" height="26" viewBox="0 0 26 26" style="flex:none"><path d="M7 3h12v7a6 6 0 0 1-12 0z" fill="${an?"#E9B03A":"#D5CCBC"}"/><path d="M7 5H3v2a4 4 0 0 0 4 4M19 5h4v2a4 4 0 0 1-4 4" fill="none" stroke="${an?"#E9B03A":"#D5CCBC"}" stroke-width="2"/><path d="M12 15h2v4h-2zM8 20h10v3H8z" fill="${an?"#8A5A35":"#ABA394"}"/></svg>`;
const TR_LUFT=6000;   // Ruhe zwischen zwei Meldungen, sonst laufen sie wie ein Ticker
let trT=0, trWarten=[], trZeigtBis=0;
function trPruefe(){ if(!S) return; const neu=TROPHAEEN.filter(t=>!trHat[t.id]&&t.ok()); if(!neu.length) return;
  neu.forEach(t=>trHat[t.id]=Date.now()); try{ localStorage.setItem(TR_KEY,JSON.stringify(trHat)); }catch(e){}
  // Lädt jemand einen alten Stand, kommen viele auf einmal: dann eine Meldung statt zehn hintereinander
  if(neu.length>2) trWarten.push({t:TX.x_tr_mehrere(neu.length), s:TX.x_tr_mehrere_s}); else neu.forEach(t=>trWarten.push({t:TX.x_tr[t.id][0], s:TX.x_tr_neu})); }
// Auch andere dürfen hier etwas melden. still: ohne Fanfare, tap: was ein Tipp auf die Meldung tut, gilt: ob sie noch stimmt, wenn sie an der Reihe ist
function meldung(t,s,still,tap,bild,gilt){ if(trWarten.length<4) trWarten.push({t,s,still,tap,gilt,bild:bild||shoeIcon("runner",28)}); }
// Läuft in der Spielschleife, prüft einmal pro Sekunde
function trStep(dt){ trT+=dt; if(trT<1) return; trT=0; trPruefe(); const el=$("trophae"), jetzt=performance.now();
  if(jetzt<trZeigtBis) return; el.classList.remove("an"); if(jetzt<trZeigtBis+TR_LUFT&&trZeigtBis) return;
  if(!trWarten.length||$("overlay").innerHTML||$("sheet").innerHTML||$("k3intro")||S.k3&&k3Karte()||tutObenAn()) return;
  const m=trWarten.shift(); if(m.gilt&&!m.gilt()) return; el.innerHTML=(m.bild||TR_POKAL(true))+`<div><span>${m.s}</span><b>${m.t}</b></div>`; el.classList.add("an"); trZeigtBis=jetzt+3600;
  el.style.pointerEvents=m.tap?"auto":""; el.onclick=m.tap?()=>{ trZeigtBis=0; el.classList.remove("an"); m.tap(); }:null;
  if(m.tap) KLANG.paar(); else if(!m.still){ KLANG.feier(); brumm([20,40,20]); } }
function trSheet(){ reopen=null; let h=`<h3 data-still="1">${TX.x_tr_titel} ${trZahl()}/${TROPHAEEN.length}</h3><p>${TX.x_tr_text}</p>`, kap=0;
  for(const t of TROPHAEEN){ const an=!!trHat[t.id], [n,d]=TX.x_tr[t.id];
    if(t.kap!==kap){ kap=t.kap; h+=`<p class="trkap">${TX.x_tr_kapitel(kap)}</p>`; }
    const st=!an&&t.st?t.st():null;
    h+=`<div class="trz ${an?"an":""}">${TR_POKAL(an)}<div><b>${n}</b><span>${d}</span></div>${st?`<em>${zahl(Math.min(st[0],st[1]))}/${zahl(st[1])}</em>`:""}</div>`; }
  openSheet(h); }

/* ================= Neue Runde ================= */
// In der harten Stadt sind Banden zäher und schneller, Schuhe billiger, die Rivalen in Nova Harbor flinker.
const HART={dieb:1.5, takt:0.78, preis:0.85, rivale:0.75, paket:1.25};
const hart=k=>S&&S.hart?HART[k]:1;
// Neu laden statt aufräumen: So bleibt nichts aus Kapitel 3 stehen, keine Kamera, keine Karte, keine laufende Fahrt
function neuesSpiel(schwer){ const M=S.marke; loescheStand(); newGame(); if(M) S.marke=M; if(schwer) S.hart=true;
  if(trHat.finale){ S.tutDone=true; tutOn=false; tutI=TUT.length; } else { tutOn=true; tutI=0; }   // wer schon durch war, braucht das Tutorial nicht
  tutQ=[]; saveGame(); location.reload(); }
function tutorialNeu(){ if(!standParken()){ openSheet(`<h3 data-still="1">${TX.x_tn_titel}</h3><p>${TX.x_tn_geht_nicht}</p>`); return; }
  const M=S.marke; newGame(); if(M) S.marke=M; tutOn=true; tutI=0; tutQ=[]; saveGame(); location.reload(); }
const tutNeuOpt=()=>S.k3||S.factory||S.tutDone||!tutOn||standWartet()?`<div class="opt" data-tn="1"><div><b>${TX.x_tn_titel}</b><span>${TX.x_tn_text}</span></div><em>›</em></div>`:"";
const tutNeuKnopf=()=>{ const b=document.querySelector("#sheet [data-tn]"); if(b) b.onclick=tutorialNeu; };
function neuSheet(){ reopen=null; const frei=!!trHat.finale;
  openSheet(`<h3 data-still="1">${TX.x_neu_titel}</h3>${tutNeuOpt()}<p>${TX.x_neu_text}</p>
    <div class="opt" data-rn="0"><div><b>${TX.x_neu_normal}</b><span>${TX.x_neu_normal_s}</span></div></div>
    <div class="opt ${frei?"":"off"}" ${frei?'data-rn="1"':""}><div><b>${TX.x_neu_hart}</b><span>${frei?TX.x_neu_hart_s:TX.x_neu_hart_zu}</span></div></div>`,
    ()=>{ tutNeuKnopf(); document.querySelectorAll("[data-rn]").forEach(b=>b.onclick=()=>{
      if(b.dataset.sicher){ neuesSpiel(b.dataset.rn==="1"); return; }
      b.dataset.sicher="1"; b.style.borderColor="var(--bad)"; b.querySelector("b").textContent=TX.x_neu_sicher; b.querySelector("span").textContent=TX.x_neu_sicher_s; }); }); }
// Leiste, solange man selbst pausiert hat. In Kapitel 3 der einzige Weg zu Trophäen und neuem Spiel.
function pausenLeiste(an){ const el=$("pausenleiste"); el.classList.toggle("an",an); if(!an) return;
  el.innerHTML=`${standWartet()?`<button data-pl="w"><span>${TX.x_tn_zurueck}</span></button>`:""}${S.hart?`<div><i>${TX.x_neu_hart}</i></div>`:""}<button data-pl="t">${TR_POKAL(true)}<span>${TX.x_tr_titel} ${trZahl()}/${TROPHAEEN.length}</span></button>${heuteAn()?`<button data-pl="h"><span>${TX.x_tag_titel}</span></button>`:""}${S.factory?`<button data-pl="m">${schuhSvg("runner",30)}<span>${TX.x_ma_titel}</span></button>`:""}${S.factory&&extraDa("karton")?`<button data-pl="s"><span>${TX.x_sa_titel} ${samZahl()}/${SAM_ALLE.length}</span></button>`:""}${eigeneMarke()?`<button data-pl="b"><span>${TX.x_te_titel}</span></button>`:""}<button data-pl="g"><span>${TX.x_geht_titel}</span></button><button data-pl="n"><span>${TX.x_neu_titel}</span></button>${zaehlOrt&&ZAEHL_KONTO?`<button data-pl="z"><span>${TX.x_zl_titel}</span></button>`:""}`;
  const wb=el.querySelector('[data-pl="w"]'); if(wb) wb.onclick=standHolen;
  const zb=el.querySelector('[data-pl="z"]'); if(zb) zb.onclick=zaehlSheet;
  const mb=el.querySelector('[data-pl="m"]'); if(mb) mb.onclick=studioAuf;
  const sb=el.querySelector('[data-pl="s"]'); if(sb) sb.onclick=samSheet;
  const tb=el.querySelector('[data-pl="b"]'); if(tb) tb.onclick=teilenAuf;
  el.querySelector('[data-pl="t"]').onclick=trSheet; const hb=el.querySelector('[data-pl="h"]'); if(hb) hb.onclick=heuteSheet; el.querySelector('[data-pl="n"]').onclick=neuSheet;
  const g=el.querySelector('[data-pl="g"]'); if(S.k3) g.remove(); else g.onclick=gehtsSheet; }
