// Sonderaufträge: Kunden wollen eine Menge Schuhe in einer Frist. Dafür gibt es mehr Geld und Ruf.
/* ================= Sonderaufträge ================= */
// Zwischen zwei Etagen gab es oft nichts zu tun als zu warten. Ein Auftrag gibt für anderthalb Minuten ein Ziel
// und einen Grund, eine Montage umzustellen. Ablehnen oder scheitern kostet nichts, sonst nimmt ihn keiner an.
const AUF_AB=40, AUF_ANGEBOT=45, AUF_PAUSE=[60,50];                  // ab so vielen Paaren; Sekunden, die ein Angebot steht; Pause dazwischen
const AUF_STUECK=0.6, AUF_BONUS=0.8, AUF_BONUS_NEU=1.4;            // Anteil am Neupreis: je Paar sofort, Bonus am Ende, Bonus für ein Modell, das gerade keiner baut
const RUF_STUFEN=[2,5,9,14,20], RUF_PLUS=0.02;                     // so viele erfüllte Aufträge je Stern, jeder Stern macht alle Schuhe teurer
const rufSterne=()=>RUF_STUFEN.filter(n=>((S&&S.ruf)||0)>=n).length;
const rufFaktor=()=>1+RUF_PLUS*rufSterne();
const aufOffen=()=>!!S&&!S.k3&&S.factory&&S.tutDone&&S.sold>=AUF_AB&&extraDa("auftrag");
// In Kapitel 2 wollen Sammler Uhren. Schuhaufträge brachten da nur noch Kleingeld, während man auf die Werkstatt sparte.
const AUF_UHR_AB=2, AUF_UHR_ANTEIL=0.7, AUF_UHR_BONUS=1.6;         // ab so vielen verkauften Uhren; so oft fragt ein Sammler; Bonus je Uhr, Anteil am Neupreis
const aufUhren=()=>!!S.uhr&&uhrenVerkauft()>=AUF_UHR_AB&&!S.meisterFertig;
const uhrenVerkauft=()=>S.uhr?(S.uhr.boutique.verkauft||0)+(S.uhr.boutiquen||[]).reduce((a,B)=>a+(B.verkauft||0),0):0;
const aufModell=A=>(A.uhr?UHREN:MODELS)[A.m], aufKunde=A=>{ const K=A.uhr?TX.x_sammler:TX.x_kunden; return K[A.kunde%K.length]; };
const aufBild=(A,w)=>A.uhr?uhrSvg(A.m,w):shoeIcon(A.m,w);
function auftragUhr(){ const mm=Object.keys(UHREN).filter(m=>S.uhr.open[m]&&uhrWerk().floors.some(F=>F.slots.some(x=>x&&x.t==="endm"&&x.model===m))), m=mm[Math.floor(Math.random()*mm.length)]; if(!m) return null;
  const n=Math.max(2,Math.min(12,Math.round(perMin("uhr_gebaut")*2)));
  return {phase:"angebot", uhr:true, m, n, got:0, zeit:150, ende:S.t+AUF_ANGEBOT, kunde:Math.floor(Math.random()*TX.x_sammler.length), bonus:Math.round(n*UHREN[m].p0*AUF_UHR_BONUS/100)*100}; }
function auftragNeu(){ const U=aufUhren()&&Math.random()<AUF_UHR_ANTEIL?auftragUhr():null; if(U) return U;
  const mm=Object.keys(MODELS).filter(m=>S.open[m]), m=mm[Math.floor(Math.random()*mm.length)];
  const rate=perMin("sold_"+m)+perMin("auf_"+m), neu=rate<3, zeit=neu?180:90;
  // So viel, wie der Turm in der Zeit gerade eben schafft
  const n=neu?6:Math.max(5,Math.min(80,Math.round(rate*zeit/60*0.9)));
  return {phase:"angebot", m, n, got:0, zeit, ende:S.t+AUF_ANGEBOT, kunde:Math.floor(Math.random()*TX.x_kunden.length), bonus:Math.round(n*MODELS[m].p0*(neu?AUF_BONUS_NEU:AUF_BONUS)/10)*10}; }
const aufEnde=()=>{ S.auftrag=null; S.aufT=S.t+AUF_PAUSE[0]+Math.random()*AUF_PAUSE[1]; };
function auftragNehmen(){ const A=S.auftrag; if(!A||A.phase!=="angebot") return; A.phase="laeuft"; A.ende=S.t+A.zeit; }
function auftragStep(){ if(!aufOffen()||S.drop) return; const A=S.auftrag;
  if(S.fw&&S.fw.state==="live"){ if(A) A.ende+=DT; return; }        // während der Modewoche steht die Uhr, die Schuhe gehen dorthin
  if(!A){ if(S.aufT===undefined) S.aufT=S.t+5; if(S.t>=S.aufT&&!paket) S.auftrag=auftragNeu(); return; }
  if(A.phase==="laeuft"){
    // Unversiegelte zuerst: Ein Siegel bringt im Laden mehr, dem Kunden ist es egal
    while(A.uhr&&A.got<A.n){ const F=S.uhr.fin, k=F[A.m]>0?A.m:(F[A.m+"_s"]||0)>0?A.m+"_s":null; if(!k) break;
      const p=UHREN[A.m].p0; F[k]--; A.got++; S.uhr.boutique.verkauft++; S.money+=p; S.earned+=p; stat("uhr_verkauft"); stat("umsatz",p); }
    while(!A.uhr&&A.got<A.n){ const k=S.fin[A.m]>0?A.m:(S.fin[A.m+"_s"]||0)>0?A.m+"_s":null; if(!k) break;
      const p=Math.round(MODELS[A.m].p0*AUF_STUECK); S.fin[k]--; A.got++; S.sold++; S.money+=p; S.earned+=p; stat("sold"); stat("auf_"+A.m); stat("umsatz",p); }
    if(A.got>=A.n){ const alt=rufSterne(); S.money+=A.bonus; S.earned+=A.bonus; S.aufBonus=(S.aufBonus||0)+A.bonus; stat("umsatz",A.bonus); S.ruf=(S.ruf||0)+1;
      pop(A.uhr?S.uhr.ort:HQ,"+"+zahl(A.bonus),"#1F7A55"); meldung(rufSterne()>alt?TX.x_auf_stern(rufSterne()):TX.x_auf_fertig(zahl(A.bonus)),TX.x_auf_titel); aufEnde(); return; } }
  if(S.t>=A.ende){ if(A.phase==="laeuft") meldung(TX.x_auf_zuspaet(A.got,A.n),TX.x_auf_titel,true); aufEnde(); } }

// Der Kunde wartet als runder Knopf am Rand: Schuh, Menge und ein Ring für die Zeit. Alles Weitere steht im Fenster.
let aufGesehen=null;
const aufZeit=A=>{ const s=Math.max(0,Math.ceil(A.ende-S.t)); return `${Math.floor(s/60)}:${String(s%60).padStart(2,"0")}`; };
const rufSterneHtml=r=>`<span class="stern" aria-label="${TX.x_auf_ruf} ${r}">${[0,1,2,3,4].map(i=>`<i class="${i<r?"an":""}">${ZEICHEN.stern}</i>`).join("")}</span>`;
function rufZeile(){ const r=rufSterne(), n=(S.ruf||0); return `<div class="ruf"><b>${TX.x_auf_ruf} ${rufSterneHtml(r)}</b><span>${r<5?TX.x_auf_warten(RUF_STUFEN[r]-n):TX.x_auf_voll}</span></div>`; }
function auftragKarte(){ if(S.drop&&!S.k3) return dropKarte(); const el=$("auftrag"), A=aufOffen()?S.auftrag:null, offen=document.querySelector("#sheet [data-auftrag]");
  if(!A){ setzeWennNeu(el,""); if(offen){ $("sheet").innerHTML=""; reopen=null; } return; }
  const an=A.phase==="laeuft";
  setzeWennNeu(el,`<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="28" fill="#FFFDF8"/><circle class="uhr" cx="32" cy="32" r="28" pathLength="100"/></svg>${aufBild(A,A.uhr?30:34)}<b>${an?A.got+"/"+A.n:A.n}</b>`);
  el.classList.toggle("an",an); el.classList.toggle("knapp",an&&A.ende-S.t<=15);
  el.querySelector(".uhr").style.strokeDasharray=Math.max(0,(A.ende-S.t)/(an?A.zeit:AUF_ANGEBOT)*100)+" 100";
  if(offen){ if(offen.dataset.auftrag!==A.phase) auftragSheet(); else { document.querySelector("#sheet .auz").textContent=aufZeit(A); const b=document.querySelector("#sheet .aub i"); if(b) b.style.width=A.got/A.n*100+"%"; } }
  if(!an&&aufGesehen!==A){ aufGesehen=A; meldung(aufKunde(A)[0],TX.x_auf_neu,false,auftragSheet,aufBild(A,28),()=>aufOffen()&&S.auftrag===A&&A.phase==="angebot"); KLANG.paar(); } }
function auftragSheet(){ const A=S.auftrag; if(!A) return; reopen=null; const M=aufModell(A), [wer,satz]=aufKunde(A), an=A.phase==="laeuft";
  openSheet(`<div class="auk" data-auftrag="${A.phase}">${aufBild(A,64)}<div><h3>${wer}</h3><p>${satz}</p></div><em class="auz">${aufZeit(A)}</em></div>
    <p>${an?`<b>${A.got} ${TX.x_auf_von} ${A.n} ${M.n}</b> · ${TX.x_auf_bonus(zahl(A.bonus))}`:TX.x_auf_will(A.n,M.n,A.zeit,zahl(A.bonus))}</p>
    ${an?`<div class="aub"><i style="width:${A.got/A.n*100}%"></i></div>`:`<div class="opt haupt" data-auf="1"><div><b>${TX.x_auf_ja}</b></div><em>›</em></div>`}${rufZeile()}`,()=>{
    const b=document.querySelector("[data-auf]"); if(b) b.onclick=()=>{ auftragNehmen(); KLANG.gebaut(); brumm(15); $("sheet").innerHTML=""; auftragKarte(); }; }); }
