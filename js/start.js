// Start: neues Spiel, Eingaben verbinden, Spielschleife
/* ================= Start ================= */
newGame();
let pressing=false;
// Tipps auf die Leinwände direkt aus Finger runter und hoch, nicht über "click".
// Der Browser schickt "click" erst nach seiner Gestenerkennung, und auf dem Handy kam er oft gar
// nicht an (Doppeltipp-Zoom, leicht verrutschter Finger). Dann musste man zwei-, dreimal tippen.
function tippe(el,fn){ let d=null, erledigt=0, verworfen=0;
  el.addEventListener("pointerdown",e=>{ d=e.button>0?null:{x:e.clientX,y:e.clientY,t:performance.now(),id:e.pointerId}; });
  el.addEventListener("pointercancel",()=>d=null);
  el.addEventListener("pointerup",e=>{ const a=d; d=null; if(!a||a.id!==e.pointerId) return;
    if(Math.hypot(e.clientX-a.x,e.clientY-a.y)>16||performance.now()-a.t>900){ verworfen=performance.now(); return; }
    erledigt=performance.now(); fn(a.x,a.y); });
  // Den Klick hinterher schlucken, sonst landet er im gerade geöffneten Fenster und schließt es wieder
  el.addEventListener("touchend",e=>{ if(performance.now()-erledigt<300) e.preventDefault(); },{passive:false});
  el.addEventListener("click",e=>{ if(performance.now()-erledigt<700||performance.now()-verworfen<700) return; fn(e.clientX,e.clientY); }); }
if(typeof window!=="undefined" && typeof requestAnimationFrame!=="undefined"){
  $("tTurm").onclick=()=>switchView("turm"); $("tStadt").onclick=()=>switchView("stadt");
  $("tForsch").onclick=()=>{ if(S.uhr&&S.haus==="uhren") forschungSheet2(); else if(S.uhr) openSheet(`${TX.research_complete_sohle_has}`); else if(S.floors.length>=3) researchSheet(); else openSheet(`${TX.research_research_opens_once}`); };
  $("pause").onclick=()=>{ paused=!paused; setPauseUI(); pausenLeiste(paused); };
  $("fleet").onclick=fleetSheet; $("tSchuhe").onclick=schuheSheet; $("auftrag").onclick=dropKnopf; $("paket").onclick=paketAuf; $("fund").onclick=()=>{ fundBis=0; $("fund").classList.remove("an"); samSheet(); }; $("melder").onclick=()=>$("tip").classList.toggle("auf");
  tippe(tcv,(cx,cy)=>{ const r=tcv.getBoundingClientRect(), x=(cx-r.left)/TS+TVX, y=(cy-r.top)/TS-TVY;
    for(let k=hits.length-1;k>=0;k--){ const h=hits[k]; if(x>=h.x&&x<=h.x+h.w&&y>=h.y&&y<=h.y+h.h){ h.act(); return; } } });
  tippe(cv,(cx,cy)=>{ const r=cv.getBoundingClientRect(), y=(cy-r.top)/T-TOPR();
    if(y<0&&zoneState()!=="open"){ zoneTap(); return; }
    cityTap((cx-r.left)/T,y); });
  pcPruefen(); pcEingaben(); addEventListener("resize",()=>{ pcPruefen(); if(S.k3){ k3Groesse(); if(S.k3.ansicht==="par") k3PGroesse(); } else if(view==="stadt"||PC) size(); });
  k3Eingaben(); k3PEingaben();
  pruefeSpeicher(); gefuehlStart(); setPauseUI();
  // Ziel und Hinweise sitzen direkt unter der Kopfzeile, deren Höhe hängt an Schrift und Zifferngröße
  if(window.ResizeObserver){ const D=document.documentElement.style, ro=new ResizeObserver(()=>{ D.setProperty("--kopfhoch",$("kopf").offsetHeight+"px"); D.setProperty("--oben",obenFrei()+"px"); D.setProperty("--hudhoch",$("hud2").offsetHeight+"px"); D.setProperty("--untenhoch",$("unten").offsetHeight+"px"); });
    ["kopf","hud2","unten"].forEach(k=>ro.observe($(k))); }
  addEventListener("pointerdown",()=>{ pressing=true; if(speicherGeht===false) speicherFreigeben(); },true); const loslassen=()=>setTimeout(()=>pressing=false,120); addEventListener("pointerup",loslassen,true); addEventListener("pointercancel",loslassen,true);
  let acc=0,last=performance.now(),ui=0,saveT=0;
  // Das nächste Bild zuerst bestellen: Geht beim Zeichnen etwas schief, fehlt ein Bild und nicht das ganze Spiel
  (function loop(now){ requestAnimationFrame(loop); const dt=Math.min(0.25,(now-last)/1000); last=now;
    if(!paused){ acc+=dt; while(acc>=DT){ step(); acc-=DT; } }
    // Zeichenuhr: Spielzeit plus der angefangene Rechenschritt. Damit läuft alles weich,
    // und Vergleiche mit S.t (Treffer, Blitze) stimmen weiter.
    animT=S.t+(paused?0:acc);
    if(S.k3){ if(S.k3.ansicht==="par") drawParkett(dt); else drawK3(dt); } else { if(PC){ drawTower(dt); if(!document.body.classList.contains("ohnestadt")) zeichneStadtPC(); } else if(view==="stadt") drawCity(); else drawTower(dt); } if(!pressing){ tutUpdate(); sheetAuffrischen(dt); } ui+=dt; if(ui>0.2&&!pressing){ ui=0; if((view==="turm"||PC)&&!S.k3) renderHand(); hud(); auftragKarte(); }
    gefuehl(dt); dichteStep(dt); trStep(dt); extraStep(dt); rueckkehrStep(dt); zaehlStep(dt); markeStep(); sammlungStep(dt); saveT+=dt; if(saveT>2){ saveT=0; saveGame(); } })(last);
  addEventListener("pagehide",saveGame); document.addEventListener("visibilitychange",()=>{ if(document.hidden) saveGame(); else zaehlRueckkehr(); });
  renderTower(); hud(); intro(); zaehle(TX.x_zl_sprache); zaehlRueckkehr();
  // Mit ?test=k3 in der Adresse direkt zum Angebot für Kapitel 3
  if(testModus()&&/[?&]test=k3/.test(location.search)&&!S.k3) setTimeout(testSprungKapitel3,300);
  // Mit ?test=finale kurz vor das Finale: fast die ganze Stadt gehört dir schon
  if(testModus()&&/[?&]test=finale/.test(location.search)&&!S.k3) setTimeout(testSprungFinale,300);
}
