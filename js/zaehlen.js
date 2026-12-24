// Anonyme Statistik: wie weit Spieler kommen und wie viele wiederkommen
/* ================= Zählen ================= */
/* Gezählt werden nur Namen wie "ziel-etage", ohne Kennung und ohne Spielstand. Dafür wird auf dem Gerät nichts
   gespeichert und nichts ausgelesen. Ob jemand am nächsten Tag zurück ist, geht nur mit einem gemerkten Datum,
   deshalb wird das vorher gefragt. Ohne Kürzel in ZAEHL_KONTO ist alles hier aus. */
let ZAEHL_KONTO="tinusklauser";                         // Kürzel bei goatcounter.com, also der Teil vor .goatcounter.com
const ZAEHL_KEY="bb.zaehlen";               // {w:"ja"|"nein"|"aus", ab:Tag, zuletzt:Tag}
let zaehlWahl={}; try{ zaehlWahl=JSON.parse(localStorage.getItem(ZAEHL_KEY))||{}; }catch(e){}
const zaehlSichern=()=>{ try{ localStorage.setItem(ZAEHL_KEY,JSON.stringify(zaehlWahl)); }catch(e){} };
// Nicht im Test, nicht am eigenen Rechner, nicht bei Robotern und nicht, wenn der Browser "nicht verfolgen" meldet
let zaehlOrt=!testModus()&&!/^(localhost|127\.|\[::1\])/.test(location.hostname)&&location.protocol==="https:"&&!navigator.webdriver&&navigator.doNotTrack!=="1"&&!navigator.globalPrivacyControl;
const zaehlAn=()=>!!ZAEHL_KONTO&&zaehlOrt&&zaehlWahl.w!=="aus";
const zaehlReihe=[];
function zaehle(name){ if(zaehlAn()&&zaehlReihe.length<40) zaehlReihe.push(name); }
function zaehlSende(name){ const u=`https://${ZAEHL_KONTO}.goatcounter.com/count?p=${encodeURIComponent(name)}&t=${encodeURIComponent(name)}&e=true&rnd=${Math.random().toString(36).slice(2,8)}`;
  try{ if(!(navigator.sendBeacon&&navigator.sendBeacon(u))) new Image().src=u; }catch(e){} }

// Was sich seit dem letzten Blick geändert hat. Der erste Blick merkt sich nur den Stand,
// sonst zählte jeder geladene Spielstand alles noch einmal.
const zNull=(n,l)=>String(n).padStart(l||2,"0");
function zaehlStand(){ const m=[];
  if(!S.tutDone) for(let i=1;i<=Math.min(tutI,TUT.length);i++) m.push("tutorial-"+zNull(i));
  ZIELE.forEach((z,i)=>{ if(zStand().da[z.id]) m.push(`ziel-${zNull(i+1)}-${z.id}`); });
  if(S.k3){ m.push("kapitel3"); K3_ETAPPEN.forEach((e,i)=>{ if(k3Et().da[e.id]) m.push(`k3-${zNull(i+1)}-${e.id}`); }); if(trFinale()) m.push("k3-finale-gewonnen"); }
  if(S.marke) m.push("marke-gestaltet");   // nur dass, nie der Name
  if(S.heute&&S.heute.fertig) m.push("heute-geschafft");
  return m; }
const ZAEHL_MINUTEN=[1,3,5,10,20,40,60];
let zaehlBekannt=null, zaehlSpiel=null, zaehlT=0, zaehlZeit=0, zaehlFrage=false;
function zaehlStep(dt){ zaehlT+=dt; if(zaehlT<1) return; const s=zaehlT; zaehlT=0; if(!zaehlAn()||!S) return;
  if(zaehlReihe.length) zaehlSende(zaehlReihe.shift());
  if(zaehlSpiel!==S){ zaehlSpiel=S; zaehlBekannt=new Set(zaehlStand()); }
  for(const n of zaehlStand()) if(!zaehlBekannt.has(n)){ zaehlBekannt.add(n); zaehle(n); }
  if(!paused){ const alt=zaehlZeit; zaehlZeit+=s; for(const m of ZAEHL_MINUTEN) if(alt<m*60&&zaehlZeit>=m*60) zaehle("spielzeit-"+zNull(m)+"-min"); }
  // Einmal fragen, in Ruhe nach dem Tutorial
  if(!zaehlWahl.w&&!zaehlFrage&&S.tutDone&&S.factory&&!tutOn&&!paused&&!$("overlay").innerHTML&&!$("sheet").innerHTML&&zaehlZeit>60){ zaehlFrage=true; zaehlSheet(); zaehlSetze("nein"); }   // wer das Fenster nur schließt, hat Nein gesagt und wird nicht noch mal gefragt
  }

/* ================= Wiederkommen ================= */
const zTag=()=>{ const d=new Date(); return Math.round(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/864e5); };
function zaehlRueckkehr(){ if(!zaehlAn()||zaehlWahl.w!=="ja") return; const h=zTag(); if(zaehlWahl.zuletzt===h) return;
  zaehlWahl.zuletzt=h; zaehlSichern(); const n=h-zaehlWahl.ab; if(n>0) zaehle("rueckkehr-"+(n<=7?"tag-"+n:n<=14?"woche-2":n<=30?"monat-1":"spaeter")); }
function zaehlSetze(w){ const neu=w==="ja"&&zaehlWahl.w!=="ja"; if(w==="ja") zaehlWahl=neu?{w,ab:zTag(),zuletzt:zTag()}:zaehlWahl; else zaehlWahl={w};
  zaehlSichern(); if(w==="aus") zaehlReihe.length=0; if(neu) zaehle("rueckkehr-tag-0"); }
function zaehlSheet(){ reopen=null; const w=zaehlWahl.w, zu=()=>{ $("sheet").innerHTML=""; reopen=null; };
  const wahl=(k,t,s)=>`<div class="opt ${w===k?"an":""}" data-zw="${k}"><div><b>${t}</b><span>${s}</span></div><em>${w===k?ZEICHEN.haken:""}</em></div>`;
  openSheet(`<h3 data-still="1">${TX.x_zl_titel}</h3><p>${TX.x_zl_text}</p>${wahl("ja",TX.x_zl_ja,TX.x_zl_ja_s)}${wahl("nein",TX.x_zl_nein,TX.x_zl_nein_s)}${w?wahl("aus",TX.x_zl_aus,TX.x_zl_aus_s):""}<p>${TX.x_zl_klein}</p>`,()=>
    document.querySelectorAll("[data-zw]").forEach(b=>b.onclick=()=>{ zaehlSetze(b.dataset.zw); zu(); })); }
