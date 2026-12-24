// Kapitel 3: das Finale. Der Goldhorn Tower ist nicht zu kaufen, aber die Firma, der er gehört, ist an der Börse.
// Erst alle anderen Häuser von Goldhorn, dann seine Aktien in fünf Paketen. Bei 51 Prozent fällt der Turm.
/* ================= Kapitel 3: Finale ================= */
// p: Prozent an der Firma, f: Preis als Anteil des Startbudgets. Um das letzte Paket kämpft er selbst.
const K3F_PAKETE=[{p:10,f:2.5},{p:10,f:3.5},{p:10,f:4.5},{p:10,f:6},{p:11,f:8}];
const K3F_PAUSE=25, K3F_SPERRE=60, K3F_SCHLUSS=6, K3F_REICH=6;
const k3F=()=>S.k3.fin=S.k3.fin||{n:0};
const k3FFertig=()=>!!(S.k3.fin&&S.k3.fin.fertig);
const k3FReste=()=>K3_GEB.filter(b=>b.typ!=="turm"&&S.k3.g[b.id].o==="goldhorn");
const k3FProzent=()=>K3F_PAKETE.slice(0,k3F().n).reduce((a,x)=>a+x.p,0);
const k3FLetztes=()=>k3F().n===K3F_PAKETE.length-1;
const k3FWartet=()=>Math.max(0,Math.ceil((k3F().pauseT||0)-S.t));
const k3FPreis=()=>Math.round(S.k3.budget*K3F_PAKETE[k3F().n].f*hart("paket")*(k3Skandal("goldhorn")?0.75:1)/1000)*1000;
// Wie weit er beim letzten Paket mitgeht. Ein Skandal nimmt ihm auch hier die Luft.
const k3FMax=()=>Math.round(S.k3.budget*K3F_PAKETE[K3F_PAKETE.length-1].f*hart("paket")*(k3Skandal("goldhorn")?1:1.45));

function k3FStep(){ const F=k3F();
  if(F.fertig){ if(!F.schluss&&S.t-F.siegT>=K3F_SCHLUSS&&!$("overlay").innerHTML){ F.schluss=true; k3FSchluss(); }
    if(!F.alles&&F.schluss&&k3Meine().length===K3_GEB.length){ F.alles=true; k3Erklaer("k3alles",TX.k3_f_alles_titel,TX.k3_f_alles); } return; }
  // Ab einem Fünftel der Skyline einmal sagen, worauf das alles hinausläuft
  // Auch wer nur auf dem Parkett Geld stapelt, soll wissen, wofür: vorher sagte ihm das niemand
  if((k3Anteil("du")>=0.2||S.money>=S.k3.budget*K3F_REICH)&&!F.offen&&k3FReste().length) k3Erklaer("k3weg",TX.k3_f_weg_titel,TX.k3_f_weg);
  // Einmal offen bleibt offen, auch wenn er sich danach ein Haus zurückholt
  if(!F.offen&&!k3FReste().length){ F.offen=true; k3Erklaer("k3finale",TX.k3_f_offen_titel,TX.k3_f_offen); } }

function k3FKaufen(){ const F=k3F(), K=S.k3, turm=k3Geb("goldhorn"), p=k3FPreis();
  if(!F.offen||F.fertig||k3FWartet()||K.auktion||S.money+k3KreditFrei()<p) return false;
  if(k3FLetztes()) return k3AuktionStart("goldhorn","goldhorn","turm",p,"du");
  if(!k3Zahlen(p)) return false;
  F.n++; F.pauseT=S.t+K3F_PAUSE; k3Hoch(6); k3Pop(turm,TX.k3_f_pop_paket(k3FProzent()),"#E9B03A"); k3FKonter(F.n); return true; }
// Nach jedem Paket schlägt er zurück, jedes Mal anders
function k3FKonter(n){ const F=k3F(); F.konter=n;
  if(n===1||n===4){ if(!k3AngriffStart("goldhorn")){ const R=k3Rv("goldhorn"); R.rache=true; R.nextT=Math.min(R.nextT,S.t+5); } }
  if(n===2||n===4) k3AVerdacht(n===2?45:30,true);
  if(n===3) k3Hoch(-35);
  k3Erklaer("k3konter",TX.k3_f_konter_titel,TX.k3_f_konter); }
function k3FVerloren(){ const F=k3F(); F.pauseT=S.t+K3F_SPERRE; k3Hoch(-12); k3Pop(k3Geb("goldhorn"),TX.k3_pop_blamiert,"#FF6B5B");
  k3Erklaer("k3fverloren",TX.k3_f_verloren_titel,TX.k3_f_verloren); }

function k3FSieg(preis){ const F=k3F(), K=S.k3, turm=k3Geb("goldhorn"), G=K.g.goldhorn; if(!k3Zahlen(preis)){ k3FVerloren(); return; }
  F.n=K3F_PAKETE.length; F.fertig=true; F.siegT=S.t; G.o="du"; G.kaufT=S.t; G.zahlT=S.t; G.topf=0; K.kaeufe=(K.kaeufe||0)+1; K.hype=100;
  // Was ihm sonst noch gehörte, kommt auf den Markt, und sein laufender Angriff ist vorbei
  k3FReste().forEach(b=>{ K.g[b.id].o=null; K.g[b.id].kaufT=S.t; }); if(K.angriff&&K.angriff.rival==="goldhorn") K.angriff=null;
  const A=k3A(); A.klopf=null; A.v=0;
  F.bilanz={min:Math.round(S.t/60), hafen:Math.round((S.t-K.t0)/60), haeuser:k3Meine().length, paare:S.sold, rekord:K.p?K.p.rekord||0:0, platz:K.p?K.p.platz:0, razzien:A.razzien, strafen:A.strafen};
  k3Pop(turm,TX.k3_pop_uebernommen,"#E9B03A");
  $("sheet").innerHTML=""; reopen=null; k3Ansicht("sky"); k3Fahre(turm.x+turm.w/2-k3Sicht()/2,3); }

// Schlussbild: schwarz, der ganze Weg in vier Zeilen, dann die Bilanz. Ein Tipp überspringt.
function k3FSchluss(){ paused=true; setPauseUI(); const el=document.createElement("div"); el.id="k3intro"; document.body.appendChild(el);
  el.innerHTML=`${TX.k3_f_zeilen.map(z=>`<div class="z">${z}</div>`).join("")}<div class="z zahl" style="font-size:30px;line-height:1.25">${eigeneMarke()?TX.x_ma_oben(markeName()):TX.k3_f_gross}</div><div class="weiter">${TX.k3_ue_tippen}</div>`;
  const zz=[...el.querySelectorAll(".z")], seit=[], male=szAufstieg(seit); let fertig=false; const uhren=[]; szene(el,male);
  const ende=()=>{ if(fertig) return; fertig=true; uhren.forEach(clearTimeout); el.classList.remove("an"); setTimeout(()=>el.remove(),900); k3FBilanz(true); };
  const plan=[[60,()=>el.classList.add("an")]].concat(zz.map((z,i)=>[900+i*1300,()=>{ z.classList.add("an"); seit[i]=performance.now()/1000; }]),
    [[1900+zz.length*1300,()=>{ el.innerHTML=`<div class="z kap an">${TX.k3_f_ende}</div><div class="z ktitel an">${eigeneMarke()?markeName():"Bedroom Brand"}</div><div class="weiter">${TX.k3_ue_tippen}</div>`; szene(el,male); }],[5200+zz.length*1300,ende]]);
  plan.forEach(([ms,fn])=>uhren.push(setTimeout(()=>{ if(!fertig) fn(); },ms)));
  el.onclick=ende; saveGame(); }
function k3FBilanz(neu){ const B=k3F().bilanz||{}; paused=true; setPauseUI();
  const conf=neu?`<div class="confetti">${Array.from({length:40},(_,i)=>`<i style="left:${(i*29)%100}%;background:${["#E0472B","#2A55B5","#1F6B4F","#E9B03A","#1E7F86"][i%5]};animation-delay:${(i%9)*0.1}s;animation-duration:${1.6+(i%5)*0.3}s"></i>`).join("")}</div>`:"";
  const z=(n,w)=>`<div class="k3zeile"><span>${n}</span><b>${w}</b></div>`;
  $("overlay").innerHTML=`<div class="over"><div class="box win">${conf}${momentBild("hafen")}<h2>${TX.k3_f_bilanz_titel}</h2><p>${TX.k3_f_bilanz_text}</p>
    ${z(TX.k3_b_zeit,TX.k3_b_min(B.min))}${z(TX.k3_b_hafen,TX.k3_b_min(B.hafen))}${z(TX.k3_b_paare,k3Fmt(B.paare||0))}${z(TX.k3_b_haeuser,B.haeuser+" / "+K3_GEB.length)}
    ${z(TX.k3_b_rekord,k3Fmt(B.rekord||0))}${z(TX.k3_b_platz,B.platz)}${z(TX.k3_b_razzien,B.razzien)}${z(TX.k3_b_strafen,k3Fmt(B.strafen||0))}
    <p style="font-size:13px;margin-top:12px">${TX.k3_f_weiter_text}</p><button id="k3fok">${TX.k3_f_weiter}</button>
    ${eigeneMarke()?`<button id="k3fteil" style="background:none;color:var(--ink);border:1px solid var(--line);margin-top:8px">${TX.x_te_titel}</button>`:""}
    <button id="k3fneu" style="background:none;color:var(--soft);border:1px solid var(--line);margin-top:8px">${TX.x_neu_titel}</button></div></div>`;
  if($("k3fteil")) $("k3fteil").onclick=teilenAuf;
  $("k3fneu").onclick=()=>{ $("overlay").innerHTML=""; paused=false; setPauseUI(); trPruefe(); neuSheet(); };
  $("k3fok").onclick=()=>{ $("overlay").innerHTML=""; paused=false; setPauseUI(); }; }

// Was im Fenster des Turms steht, solange er noch nicht dir gehört
function k3FTurmHtml(){ const F=k3F(), G=S.k3.g.goldhorn; let h=`<p><b>${TX.k3_wert}</b> ${k3Fmt(G.wert)}</p>`;
  if(!F.offen){ const R=k3FReste(); return h+`<p style="color:var(--bad);font-weight:700">${TX.k3_turm_nicht}</p><p>${TX.k3_f_bedingung(R.length)}</p>`
      +R.map(b=>`<div class="opt" data-zg="${b.id}"><div><b>${b.n}</b><span>${K3_TYPEN[b.typ].n}</span></div><em>›</em></div>`).join(""); }
  const p=k3FPreis(), w=k3FWartet(), kredit=Math.max(0,p-Math.max(0,Math.round(S.money))), geld=S.money+k3KreditFrei()>=p, ok=geld&&!w&&!S.k3.auktion, d=[];
  h+=`<div class="k3aktien">${K3F_PAKETE.map((x,i)=>`<i class="${i<F.n?"du":""}" style="flex:${x.p}">${x.p}%</i>`).join("")}</div><p>${TX.k3_f_stand(k3FProzent())}</p>`;
  if(F.konter) h+=`<p style="font-size:13px">${TX.k3_f_konter_zeilen[F.konter-1]}</p>`;
  if(k3FLetztes()) d.push(TX.k3_f_letztes(k3Fmt(Math.round(k3FMax()/10000)*10000)));
  if(k3Skandal("goldhorn")) d.push(TX.k3_skandal_billig);
  if(w) d.push(TX.k3_noch_s(w)); else if(S.k3.auktion) d.push(TX.k3_erst_auktion);
  if(!geld) d.push(TX.k3_fehlt(k3Fmt(p-Math.max(0,S.money)-k3KreditFrei()))); else if(kredit>0) d.push(TX.k3_mit_kredit(k3Fmt(kredit)));
  return h+`<div class="opt ${ok?"":"off"}" ${ok?`data-paket="1"`:""}><div><b>${TX.k3_f_paket(K3F_PAKETE[F.n].p)}</b><span>${d.join(" ")}</span></div><em>${k3Fmt(p)}</em></div>`; }

// Feuerwerk über der Stadt: eine Minute nach dem Sieg, danach in jeder Nacht ein bisschen
function k3FFeuerwerk(c,t,cam,sw){ if(!k3FFertig()) return; const frisch=S.t-k3F().siegT<60, n=frisch?6:k3Licht()>0.6?2:0;
  for(let i=0;i<n;i++){ const T=2.4+i*0.23, q=t/T+i*0.37, r=Math.floor(q), p=q-r, x=cam+sw*(0.08+hsh(r,i,21)*0.84), y=90+hsh(r,i,22)*330;
    const farbe=["#E9B03A","#E0472B","#7EE2F0","#E3A087","#7CE0A6"][Math.floor(hsh(r,i,23)*5)];
    if(p<0.3){ c.globalAlpha=0.8; c.fillStyle="#FFE3A0"; const yy=K3_GY-200-(K3_GY-200-y)*(p/0.3); c.fillRect(x-1.5,yy,3,16); }
    else { const e=(p-0.3)/0.7, R=(70+hsh(r,i,24)*70)*(1-Math.pow(1-e,3)); c.globalAlpha=(1-e)*0.95; c.fillStyle=farbe;
      for(let k=0;k<22;k++){ const a=k/22*Math.PI*2, rr=k%2?R:R*0.62; c.beginPath(); c.arc(x+Math.cos(a)*rr,y+Math.sin(a)*rr+e*e*34,4*(1-e*0.6),0,7); c.fill(); } } }
  c.globalAlpha=1; }

// Testsprung kurz vor das Finale. Nur mit ?test=finale in der Adresse.
function testSprungFinale(){ if(S.k3) return; if(!S.uhr){ testSprungKapitel2(); kaufeGrundstueck(GRUNDSTUECKE[0]); }
  S.meisterFertig=true; S.exitBezahlt=true; $("overlay").innerHTML=""; k3Start(k3Budget()); const K=S.k3; K.seen={ankunft:true, tut:true, parHinweis:true};
  K3_GEB.forEach((b,i)=>{ if(b.typ!=="turm"&&(i%4||K.g[b.id].o==="goldhorn")) K.g[b.id].o="du"; }); k3P(); K.p.gew=5; S.money=K.budget*30; K.hype=80;
  paused=false; setPauseUI(); k3Fahre(K3_WW,1.5); }
