// Fashion Week, Angebot der Investorin, gesperrtes Gebiet oben in der Stadt
/* ================= Fashion Week und Exit ================= */

function fwStart(){ S.fw={state:"live",t0:S.t,got:{runner:0,court:0,hightop:0}}; $("sheet").innerHTML=""; switchView("stadt");
  once("fwgo","Fashion Week",`${TX.you_have_five_minutes}`); }
function fwStep(){ const F=S.fw; if(!F||F.state!=="live") return;
  for(const m in FW_NEED){ while(F.got[m]<FW_NEED[m]){ const k=(S.fin[m+"_s"]||0)>0?m+"_s":S.fin[m]>0?m:null; if(!k) break; S.fin[k]--; F.got[m]++; } }
  if(Object.keys(FW_NEED).every(m=>F.got[m]>=FW_NEED[m])){ F.state="won"; exitOffer(); }
  else if(S.t-F.t0>FW_TIME){ F.state="lost"; F.retry=S.t+120; S.lastExplain=-99;
    once("fwlost"+Math.round(S.t),TX.x_nicht_geschafft,`${TX.fashion_week_is_over}`); } }
function valuation(){ const mins=Math.max(10,(S.t-(S.wakeT||0))/60); const perMinRev=S.earned/Math.max(10,S.t/60);
  return Math.round((perMinRev*45 + S.floors.length*800 + S.districts.filter(d=>d.shop).length*1500)/100)*100; }
function exitOffer(){ const v=valuation(); S.offer=v; paused=true; setPauseUI();
  const conf=`<div class="confetti">${Array.from({length:40},(_,i)=>`<i style="left:${(i*29)%100}%;background:${["#E4572E","#2E6FE4","#1F9E6E","#F2B441","#7B5BC0"][i%5]};animation-delay:${(i%9)*0.1}s;animation-duration:${1.6+(i%5)*0.3}s"></i>`).join("")}</div>`;
  $("overlay").innerHTML=`<div class="over"><div class="box win">${conf}${momentBild("fwgo")}${TX.fashion_week_is_yours}${v.toLocaleString(TX.en_us)}${TX.based_on_your_revenue}${S.sold}${TX.pairs_sold}${S.floors.length}${TX.floors}${S.cleared}${TX.hideouts_cleared}${Math.round(S.t/60)}${TX.minutes_accept_not_yet}`;
  $("acc").onclick=()=>{ S.exited=true; S.exitMoney=v; S.money+=v; S.earned+=v; S.exitBezahlt=true; $("overlay").innerHTML=""; paused=false; setPauseUI();
    kapitelKarte(TX.x_kap2_kap,TX.x_kap2_titel,szKapitel2,()=>once("ch2",TX.x_neues_gebiet,`${TX.with}${v.toLocaleString(TX.en_us)}${TX.behind_you_you_can}`)); };
  $("later").onclick=()=>{ $("overlay").innerHTML=""; paused=false; setPauseUI(); };
}
function regionCard(){ const el=$("region"); if(!el||!el.dataset) return; let h;
  const zst=zoneState(); if((zst==="locked"||zst==="wait")&&!S.exited){ if(el.dataset.h!==""){ el.dataset.h=""; el.innerHTML=""; } el.onclick=null; return; }
  if(S.exited&&!S.uhr) h=`${TX.chapter_2_pick_a}`;
  else if(S.exited){
    // Der Hinweis auf den Umschalter stand hier für immer. Jetzt steht hier nur noch, was gerade dran ist.
    const M=S.mw;
    if(M&&M.phase==="bau"){ const rest=Math.ceil(MEISTER_BAUZEIT-(S.t-M.bauT));
      h=`${TX.the_masterpiece}${rest}${TX.seconds_left_the_watch}`; }
    else if(M&&M.phase==="sammeln"){ const da=Object.keys(MEISTER_TEILE).filter(k=>M.teile[k]).length;
      h=`${TX.the_masterpiece_2}${da}${TX.of_4_ingredients_workshop}${mwStufe()}${TX.of_3_tap_to}`; }
    else if(!M&&RES2().tourbillon&&werkstattKaufbar())
      h=`${TX.workshop_for_one_off_2}`;
    else if(k3AngebotOffen()) h=`${TX.k3_karte_angebot}`;
    else h="";
  }
  else if(S.fw&&S.fw.state==="live"){ const left=Math.max(0,FW_TIME-(S.t-S.fw.t0)), mm=Math.floor(left/60), ss=String(Math.floor(left%60)).padStart(2,"0");
    h=`${TX.fashion_week}${mm}:${ss}${TX.left}${Object.keys(FW_NEED).map(m=>`<div>${shoeIcon(m,18)} ${S.fw.got[m]}/${FW_NEED[m]}<i><u style="width:${Math.round(S.fw.got[m]/FW_NEED[m]*100)}%;background:${MODELS[m].c2}"></u></i></div>`).join("")}</div></div>`; }
  else if(S.fw&&S.fw.state==="won") h=`${TX.offer_from_the_investor}${S.offer.toLocaleString(TX.en_us)}${TX.tap_to_look}`;
  else if(fwOffen()&&(!S.fw||S.t>=(S.fw.retry||0))) h=`${TX.start_fashion_week_the}`;
  else if(S.fw&&S.fw.state==="lost") h=`${TX.fashion_week_next_attempt}${Math.ceil((S.fw.retry-S.t))}${TX.seconds}`;
  else { const n=TECH.filter(x=>RES()[x.k]).length;
    h=`<div class="rg"><b>${lockSvgG()}${TX.restricted_area_finish}${FW_FORSCHUNGEN}${TX.research_steps}${n}${TX.of_2}${TECH.length}${TX.then_fashion_week_opens}`; }
  if(el.dataset.h!==h){ el.dataset.h=h; el.innerHTML=h; }
  el.onclick=()=>{ if(S.exited&&!S.uhr) return grundstueckSheet();
    if(k3AngebotOffen()&&!(S.mw&&S.mw.phase!=="fertig")) return k3Angebot();
    if(S.exited&&S.uhr){ if(S.mw) return meisterSheet();
      if(RES2().tourbillon&&werkstattKaufbar()) return zeigWerkstattPlatz(); return; }
    if(S.fw&&S.fw.state==="won"&&!S.exited) exitOffer(); else if(!S.exited&&fwOffen()&&(!S.fw||(S.fw.state!=="live"&&S.t>=(S.fw.retry||0)))) fwStart(); }; }
const lockSvgG=()=>`<svg width="11" height="13" viewBox="0 0 11 13" style="vertical-align:-1px;margin-right:6px"><rect x="1" y="6" width="9" height="7" rx="1.5" fill="currentColor"/><path d="M3 6V4a2.5 2.5 0 0 1 5 0v2" stroke="currentColor" stroke-width="1.6" fill="none"/></svg>`;

function zoneState(){ if(S.exited) return "open"; if(S.fw&&S.fw.state==="live") return "live"; if(S.fw&&S.fw.state==="won") return "offer";
  if(fwOffen()&&(!S.fw||S.t>=(S.fw.retry||0))) return "ready"; if(S.fw&&S.fw.state==="lost") return "wait"; return "locked"; }
function drawZone(c,F,t){ const w=W*T, h=TOPR()*T, st=zoneState();
  if(st==="open"){ return drawOberstadt(c,F,t,w,h); }   // freigeschaltet: richtige Stadt statt Kulisse
  gesperrteStadt(c,t,w,h);
  // Absperrung
  for(let k=0;k<18;k++){ c.fillStyle=k%2?"#FBF8F2":"#B8432F"; c.fillRect(k*w/18,h-T*0.42,w/18,T*0.12); }
  c.textAlign="center";
  // Die eigene Manufaktur oben im Viertel
  if(S.uhr&&S.uhr.ort) feld(c,S.uhr.ort.x,TOPR()-.42,c=>manufaktur(c,t));
  const title = st==="open"?TX.x_kap2_bald: st==="ready"?TX.x_fw_starten: st==="live"?TX.fashion_week_running: st==="offer"?TX.x_angebot: st==="wait"?TX.x_neuer_versuch:TX.x_gesperrt;
  const sub = st==="locked"?`${TX.noch}${FW_FORSCHUNGEN-resFertig()}${TX.research_steps_to_go}${resFertig()}${TX.of_2}${FW_FORSCHUNGEN}`: st==="ready"?TX.x_hier_tippen: st==="open"?`${TX.x_startkapital}${S.exitMoney.toLocaleString(TX.en_us)}`: st==="wait"?`in ${Math.ceil(S.fw.retry-S.t)}${TX.x_sekunden}`: "";
  if(st==="ready"||st==="offer"){ c.fillStyle="rgba(242,180,65,"+(0.55+Math.sin(t*4)*0.25)+")"; c.beginPath(); c.roundRect(w/2-T*2.4,h*0.2,T*4.8,h*0.5,10); c.fill(); }
  if(st==="locked"||st==="wait") rund(c,w/2-T*1.9,h*.3+T*.42,T*3.8,T*.76,T*.2,"rgba(43,36,80,.82)");
  // Schloss
  if(st==="locked"||st==="wait"){ const lx=w/2, ly=h*0.3; c.fillStyle="#FBF8F2"; c.beginPath(); c.roundRect(lx-T*0.2,ly,T*0.4,T*0.32,4); c.fill();
    c.strokeStyle="#FBF8F2"; c.lineWidth=3; c.beginPath(); c.arc(lx,ly,T*0.13,Math.PI,0); c.stroke(); }
  c.fillStyle=(st==="ready"||st==="offer")?"#1B1A17":"#FBF8F2"; c.font=`800 ${T*0.3}px ${F}`;
  c.fillText(title,w/2,(st==="locked"||st==="wait")?h*0.3+T*0.75:h*0.42);
  if(sub){ c.font=`700 ${T*0.2}px ${F}`; c.fillText(sub,w/2,(st==="locked"||st==="wait")?h*0.3+T*1.05:h*0.42+T*0.32); }
}
function grundstueckSheet(){ reopen=grundstueckSheet;
  let h=`${TX.chapter_2_pick_a_2}`;
  for(const g of GRUNDSTUECKE){ const c=grundPreis(g), ok=S.money>=c;
    h+=`<div class="opt ${ok?"":"off"}" ${ok?`data-gr="${g.id}"`:""}><div><b>${g.n}</b><span>${g.d}</span></div><em>${c.toLocaleString(TX.en_us)}</em></div>`; }
  h+=`${TX.you_have}${Math.round(S.money).toLocaleString(TX.en_us)}${TX.whatever_is_left_over}`;
  openSheet(h,()=>document.querySelectorAll("[data-gr]").forEach(b=>b.onclick=()=>{ kaufeGrundstueck(GRUNDSTUECKE.find(g=>g.id===b.dataset.gr)); $("sheet").innerHTML=""; }));
}

// Die Oberstadt: dieselben Blöcke und Straßen wie unten, dazu deine Manufaktur
function drawOberstadt(c,F,t,w,h){ const u=TOPR()-.4, ort=S.uhr&&S.uhr.ort;
  bodenBild(c,"oben",ort?ort.x+"|"+ort.y:"",TOPR(),k=>{ k.fillStyle="#EFE6D2"; k.fillRect(0,0,W*100,TOPR()*100);
    const xs=[-.6,...ROADS_X,W+.6], frei=ort?[{x:ort.x*100-50,y:(ort.y+TOPR())*100-126,w:100,h:160}]:[];
    // Auch Boutiquen und Viertel oben brauchen ihren Platz
    S.districts.forEach(d=>{ if(d.y<0){ for(const o of [ladenOrt(d),boutiqueOrt(d)]) frei.push({x:o.x*100-42,y:(o.y+TOPR())*100-46,w:84,h:76}); frei.push({x:d.x*100-50,y:(d.y+TOPR())*100+26,w:100,h:30}); } });
    for(let i=0;i<xs.length-1;i++) stadtBlock(k,xs[i]+.4,-.2,xs[i+1]-.4,u-.36,frei,60+i*7,true);
    strassen(k,ROADS_X,[u],TOPR()*100); });
  // Deine Manufaktur
  if(ort){ feld(c,ort.x,ort.y+TOPR(),c=>manufaktur(c,t)); c.font=`800 ${T*0.16}px ${F}`; c.textAlign="center"; const b=c.measureText(TX.x_manufaktur).width+T*.2, y=(ort.y+TOPR())*T; rund(c,ort.x*T-b/2,y+T*.03,b,T*.23,T*.115,"#2B2450"); c.fillStyle="#FFE3A0"; c.fillText(TX.x_manufaktur,ort.x*T,y+T*.2); }
}
function fwSheet(){ reopen=fwSheet;
  const zeile=m=>{ const habe=(S.fin[m]||0)+(S.fin[m+"_s"]||0), will=FW_NEED[m], ok=habe>=will;
    return `<div class="opt ${ok?"":""}"><div><b>${MODELS[m].n}</b><span>${S.open[m]?(ok?TX.enough:(will-habe)+TX.still_missing):TX.not_designed_yet_costs+MODELS[m].unlock}</span></div>
      <em style="color:${ok?"var(--money)":"var(--bad)"}">${habe}${TX.of_2}${will}</em></div>`; };
  const fehlt=Object.keys(FW_NEED).filter(m=>!S.open[m]||((S.fin[m]||0)+(S.fin[m+"_s"]||0))<FW_NEED[m]);
  openSheet(`${TX.fashion_week_an_order}${Object.keys(FW_NEED).map(zeile).join("")}
    ${fehlt.length?`${TX.your_storage_isn_t}`:`${TX.your_storage_is_enough}`}${TX.start_now_five_minutes}`,
    ()=>{ const b=document.querySelector("[data-fw]"); if(b) b.onclick=()=>{ $("sheet").innerHTML=""; fwStart(); }; });
}
function zoneTap(){ const st=zoneState();
  if(S.exited&&!S.uhr) return grundstueckSheet();
  if(st==="ready") return fwSheet();
  if(st==="offer") return exitOffer();
  else if(st==="open") openSheet(`${TX.chapter_2_your_watch}${testModus()?TX.k3_test_knopf:""}`,
    ()=>{ const b=document.querySelector("[data-test3]"); if(b) b.onclick=()=>testSprungKapitel3(); });
  else if(st==="locked") openSheet(`${TX.restricted_area_behind_the}${FW_FORSCHUNGEN}${TX.research_steps_2}${resFertig()}${TX.of_them_are_done}${testModus()?`${TX.for_testing_open_chapter}`+TX.k3_test_knopf:""}`,
    ()=>{ const b=document.querySelector("[data-test]"); if(b) b.onclick=()=>{ testSprungKapitel2(); };
      const b3=document.querySelector("[data-test3]"); if(b3) b3.onclick=()=>testSprungKapitel3(); });
}
