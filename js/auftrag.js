// Sonderaufträge: Kunden wollen eine Menge Schuhe in einer Frist. Dafür gibt es mehr Geld und Ruf.
/* ================= Sonderaufträge ================= */
// Zwischen zwei Etagen gab es oft nichts zu tun als zu warten. Ein Auftrag gibt für anderthalb Minuten ein Ziel
// und einen Grund, eine Montage umzustellen. Ablehnen oder scheitern kostet nichts, sonst nimmt ihn keiner an.
const AUF_AB=40, AUF_ANGEBOT=45, AUF_PAUSE=[60,50];                  // ab so vielen Paaren; Sekunden, die ein Angebot steht; Pause dazwischen
const AUF_STUECK=0.6, AUF_BONUS=0.8, AUF_BONUS_NEU=1.4;            // Anteil am Neupreis: je Paar sofort, Bonus am Ende, Bonus für ein Modell, das gerade keiner baut
const RUF_STUFEN=[2,5,9,14,20], RUF_PLUS=0.02;                     // so viele erfüllte Aufträge je Stern, jeder Stern macht alle Schuhe teurer
const rufSterne=()=>RUF_STUFEN.filter(n=>((S&&S.ruf)||0)>=n).length;
const rufFaktor=()=>1+RUF_PLUS*rufSterne();
const aufOffen=()=>!!S&&!S.k3&&S.factory&&S.tutDone&&S.sold>=AUF_AB;
function auftragNeu(){ const mm=Object.keys(MODELS).filter(m=>S.open[m]), m=mm[Math.floor(Math.random()*mm.length)];
  const rate=perMin("sold_"+m)+perMin("auf_"+m), neu=rate<3, zeit=neu?180:90;
  // So viel, wie der Turm in der Zeit gerade eben schafft
  const n=neu?6:Math.max(5,Math.min(80,Math.round(rate*zeit/60*0.9)));
  return {phase:"angebot", m, n, got:0, zeit, ende:S.t+AUF_ANGEBOT, kunde:Math.floor(Math.random()*TX.x_kunden.length), bonus:Math.round(n*MODELS[m].p0*(neu?AUF_BONUS_NEU:AUF_BONUS)/10)*10}; }
const aufEnde=()=>{ S.auftrag=null; S.aufT=S.t+AUF_PAUSE[0]+Math.random()*AUF_PAUSE[1]; };
function auftragNehmen(){ const A=S.auftrag; if(!A||A.phase!=="angebot") return; A.phase="laeuft"; A.ende=S.t+A.zeit; }
function auftragStep(){ if(!aufOffen()) return; const A=S.auftrag;
  if(S.fw&&S.fw.state==="live"){ if(A) A.ende+=DT; return; }        // während der Modewoche steht die Uhr, die Schuhe gehen dorthin
  if(!A){ if(S.aufT===undefined) S.aufT=S.t+5; if(S.t>=S.aufT) S.auftrag=auftragNeu(); return; }
  if(A.phase==="laeuft"){
    // Unversiegelte zuerst: Ein Siegel bringt im Laden mehr, dem Kunden ist es egal
    while(A.got<A.n){ const k=S.fin[A.m]>0?A.m:(S.fin[A.m+"_s"]||0)>0?A.m+"_s":null; if(!k) break;
      const p=Math.round(MODELS[A.m].p0*AUF_STUECK); S.fin[k]--; A.got++; S.sold++; S.money+=p; S.earned+=p; stat("sold"); stat("auf_"+A.m); stat("umsatz",p); }
    if(A.got>=A.n){ const alt=rufSterne(); S.money+=A.bonus; S.earned+=A.bonus; stat("umsatz",A.bonus); S.ruf=(S.ruf||0)+1;
      pop(HQ,"+"+zahl(A.bonus),"#1F7A55"); meldung(rufSterne()>alt?TX.x_auf_stern(rufSterne()):TX.x_auf_fertig(zahl(A.bonus)),TX.x_auf_titel); aufEnde(); return; } }
  if(S.t>=A.ende){ if(A.phase==="laeuft") meldung(TX.x_auf_zuspaet(A.got,A.n),TX.x_auf_titel,true); aufEnde(); } }

// Die Karte steht fest unter Turm und Stadt und ist immer gleich hoch, damit sich nichts unter dem Finger verschiebt
let aufGesehen=null;
function auftragKarte(){ const el=$("auftrag"); if(!aufOffen()){ setzeWennNeu(el,""); return; } const A=S.auftrag, r=rufSterne(), n=(S.ruf||0);
  const stern=`<span class="stern" aria-label="${TX.x_auf_ruf} ${r}">${[0,1,2,3,4].map(i=>`<i class="${i<r?"an":""}">★</i>`).join("")}</span>`;
  if(!A) setzeWennNeu(el,`<div class="auf leer"><div class="txt"><b>${TX.x_auf_ruf} ${stern}</b><span>${r<5?TX.x_auf_warten(RUF_STUFEN[r]-n):TX.x_auf_voll}</span></div></div>`);
  else { const M=MODELS[A.m], [wer,satz]=TX.x_kunden[A.kunde%TX.x_kunden.length], an=A.phase==="laeuft";
    setzeWennNeu(el,`<div class="auf ${an?"an":""}">${shoeIcon(A.m,34)}<div class="txt"><b>${wer}</b><span>${an?`${A.got} ${TX.x_auf_von} ${A.n} ${M.n}`:satz}</span><span>${an?TX.x_auf_bonus(zahl(A.bonus)):TX.x_auf_will(A.n,M.n,A.zeit,zahl(A.bonus))}</span>
      ${an?`<div class="bar"><i style="width:${A.got/A.n*100}%"></i></div>`:""}</div><div class="re"><em></em>${an?"":`<button data-auf="1">${TX.x_auf_ja}</button>`}</div></div>`);
    const uhr=el.querySelector("em"), s=Math.max(0,Math.ceil(A.ende-S.t)), t=`${Math.floor(s/60)}:${String(s%60).padStart(2,"0")}`;
    if(uhr&&uhr.textContent!==t){ uhr.textContent=t; uhr.classList.toggle("knapp",an&&s<=15); }
    const b=el.querySelector("[data-auf]"); if(b) b.onclick=()=>{ auftragNehmen(); KLANG.gebaut(); brumm(15); auftragKarte(); };
    // Ist die Karte gerade nicht im Bild, einmal Bescheid sagen. Ein Tipp auf die Meldung fährt hin.
    if(!an&&aufGesehen!==A){ aufGesehen=A; const y=el.getBoundingClientRect(); if(y.top>innerHeight-60||y.bottom<80) meldung(wer,TX.x_auf_neu,false,()=>el.scrollIntoView({block:"center",behavior:"smooth"})); else KLANG.paar(); } } }
