// Spielgefühl: Töne, Vibration und die kleine Plus-Zahl unter dem Geld.
// Hört nur zu und ändert nichts am Spielstand. So bleibt die Simulation davon unberührt.
/* ================= Ton ================= */
let ton=true, tonCtx=null;
try{ ton=localStorage.getItem("bb.ton")!=="aus"; }catch(e){}
// Browser geben Ton erst nach einer Berührung frei, iPhones erst beim Loslassen des Fingers
function tonFrei(){ if(!ton) return; try{ const A=window.AudioContext||window.webkitAudioContext; if(!A) return;
  if(!tonCtx) tonCtx=new A(); if(tonCtx.state!=="running") tonCtx.resume().catch(()=>{}); }catch(e){} }
// Eine Folge kurzer Töne: [Frequenz, Beginn, Dauer]
function klang(noten,form,laut){ if(!ton||!tonCtx||tonCtx.state!=="running") return; const t0=tonCtx.currentTime;
  for(const [f,ab,d] of noten){ const o=tonCtx.createOscillator(), g=tonCtx.createGain(); o.type=form; o.frequency.value=f;
    g.gain.setValueAtTime(0.0001,t0+ab); g.gain.exponentialRampToValueAtTime(laut,t0+ab+0.008); g.gain.exponentialRampToValueAtTime(0.0001,t0+ab+d);
    o.connect(g).connect(tonCtx.destination); o.start(t0+ab); o.stop(t0+ab+d+0.02); } }
const KLANG={
  stich:()=>klang([[330+(S.hand||0)*45,0,0.06]],"triangle",0.05),   // jeder Stich klingt etwas höher, beim sechsten ist das Paar da
  paar:()=>klang([[660,0,0.09],[880,0.07,0.16]],"triangle",0.07),
  kasse:()=>klang([[988,0,0.06],[1319,0.05,0.16]],"sine",0.035),
  gebaut:()=>klang([[196,0,0.09],[294,0.06,0.14]],"triangle",0.09),
  anruf:()=>klang([[520+Math.min(1,k3P().akt?k3P().akt.hitze:0)*500,0,0.07]],"triangle",0.05),   // je heißer die Aktie, desto höher
  knall:()=>klang([[180,0,0.25],[90,0.05,0.4]],"sawtooth",0.05),
  alarm:()=>klang([[440,0,0.14],[330,0.16,0.2]],"square",0.025),
  feier:()=>klang([[523,0,0.14],[659,0.12,0.14],[784,0.24,0.14],[1047,0.36,0.4]],"triangle",0.08)};
// Vibration kennt nur Android. Sie gehört zum Ton: Wer Ruhe will, will beides nicht.
function brumm(m){ if(ton&&navigator.vibrate) try{ navigator.vibrate(m); }catch(e){} }
function tonKnopf(){ const b=$("ton"); b.classList.toggle("aus",!ton); b.setAttribute("aria-label",ton?TX.x_ton_an:TX.x_ton_aus);
  b.innerHTML=`<svg width="20" height="18" viewBox="0 0 20 18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M2 6.5h3l4-3.5v12l-4-3.5H2z" fill="currentColor"/>${ton?'<path d="M12.5 6.2a4 4 0 0 1 0 5.6M15 3.7a7.5 7.5 0 0 1 0 10.6"/>':'<path d="M13 6.5l5 5M18 6.5l-5 5"/>'}</svg>`; }
function tonUm(){ ton=!ton; try{ localStorage.setItem("bb.ton",ton?"an":"aus"); }catch(e){} tonFrei(); tonKnopf(); if(ton) KLANG.paar(); }

/* ================= Rückmeldung ================= */
let geVer=null, gePlus=0, geT=0, geKlingelT=0, geAlarmT=-99;
function gefuehlStart(){ tonKnopf(); $("ton").onclick=tonUm;
  for(const ev of ["pointerup","touchend","click"]) addEventListener(ev,tonFrei,true);
  // Gekauft ist, wenn ein Tipp im Fenster das Geld kleiner macht. So klingt jeder Kauf, ohne dass jeder Knopf davon wissen muss.
  let vorher=0;
  $("sheet").addEventListener("click",()=>{ vorher=S.money; },true);
  $("sheet").addEventListener("click",()=>{ if(S.money<vorher-0.5){ KLANG.gebaut(); brumm(15); } }); }
function nachStich(){ if(S.hand===0){ KLANG.paar(); brumm(25); } else { KLANG.stich(); brumm(8); } }
// Kapitel 3 hat eigene Anlässe: Angriff, gewonnenes Haus, Anruf, Verkauf, geplatzte Blase, ein Rivale weniger
const k3Hoer=()=>{ const P=S.k3.p||{}; return {ang:S.k3.angriff?S.k3.angriff.ende:0, ere:S.k3.ereignis?S.k3.ereignis.ende:0, h:k3Meine().length, an:P.an||0, gew:P.gew||0, platz:P.platz||0, raus:Object.keys(k3Raus()).length}; };
function k3Klang(v,n){ if(n.raus>v.raus){ KLANG.feier(); brumm([30,60,30]); }
  else if(n.ang&&n.ang!==v.ang){ KLANG.alarm(); brumm([40,60,40]); }
  else if(n.platz>v.platz){ KLANG.knall(); brumm(120); }
  else if(n.gew>v.gew){ KLANG.kasse(); brumm(25); }
  else if(n.h>v.h){ KLANG.gebaut(); brumm(25); }
  else if(n.ere&&n.ere!==v.ere) KLANG.paar();
  else if(n.an>v.an){ KLANG.anruf(); brumm(8); } }
// Läuft in der Spielschleife: vergleicht mit dem letzten Bild und meldet, was neu ist
function gefuehl(dt){ if(!S) return; geT+=dt;
  const jetzt={S, earned:S.earned||0, factory:!!S.factory, etagen:S.floors.length, alarm:S.alarmT||0, k3:S.k3?k3Hoer():null};
  const v=geVer; geVer=jetzt; if(!v||v.S!==S||S.k3){ gePlus=0; if(v&&v.S===S&&v.k3&&jetzt.k3) k3Klang(v.k3,jetzt.k3); return; }   // neues Spiel, geladener Stand, Kapitel 3
  gePlus+=Math.max(0,jetzt.earned-v.earned);
  // Verkäufe sammeln: Später verkauft jede Sekunde jemand, dann soll es nicht dauernd flackern und klingeln
  if(gePlus>=1&&geT>1.1){ const st=$("plus"); st.textContent="+"+zahl(gePlus); gePlus=0; geT=0;
    st.classList.remove("an"); $("money").classList.remove("hops"); void st.offsetWidth; st.classList.add("an"); $("money").classList.add("hops");
    if(S.t-geKlingelT>(S.sold<60?1:6)||S.t<geKlingelT){ geKlingelT=S.t; KLANG.kasse(); } }
  if((jetzt.factory&&!v.factory)||jetzt.etagen>v.etagen){ KLANG.feier(); brumm([30,60,30]); }
  if(jetzt.alarm>v.alarm&&(S.t-geAlarmT>12||S.t<geAlarmT)){ geAlarmT=S.t; KLANG.alarm(); brumm([40,60,40]); } }
