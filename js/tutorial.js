// Tutorial, Hinweise zur richtigen Zeit, Erklärfenster
function once(key,title,html,sofort){ if(S.seen[key]) return; if(tutOn&&key==="empty") return;
  // Expedition und Zusammenbau startet man selbst, und beide sind nach wenigen Minuten vorbei: Die Erklärung kommt sofort oder gar nicht
  const urgent = sofort||key==="exp"||key==="mwbau"||key==="fac"||key==="raid"||key==="fwgo"||key==="ch2"||key.startsWith("fwlost");
  const tooSoon = !urgent && S.t-(S.lastExplain??-99)<45;
  if(!urgent && ((tutOn&&tutI<TUT.length) || tooSoon || S.k3&&k3Karte())){ S.defer=S.defer||[]; if(!S.defer.some(d=>d.key===key)) S.defer.push({key,title,html}); return; }
  S.lastExplain=S.t;
  if(key==="fac"){ html=`<div class="confetti">${Array.from({length:28},(_,i)=>`<i style="left:${(i*37)%100}%;background:${["#E0472B","#2A55B5","#1F6B4F","#E9B03A","#1E7F86"][i%5]};animation-delay:${(i%7)*0.12}s;animation-duration:${1.6+(i%5)*0.25}s"></i>`).join("")}</div>`+html; } S.seen[key]=true; paused=true; setPauseUI();
  $("overlay").innerHTML=`<div class="over"><div class="box">${momentBild(key)}<h2>${title}</h2>${html}${TX.continue}`;
  $("ok").onclick=()=>{ $("overlay").innerHTML=""; paused=false; setPauseUI(); }; }

/* ================= Tutorial ================= */
let tutKnapp=false, tutOn=false, tutI=0, tutScrolled=-1, tutQ=[], tutSheetScrolled=null;
const hasM=t=>S.floors.some(F=>F.slots.some(m=>m&&m.t===t));
const emptySlot=pref=>{ const F=S.floors[0]; if(!F.slots[pref]) return [0,pref]; const i=F.slots.findIndex(x=>!x); return i<0?null:[0,i]; };
const TUT=[
 {t:TX.tap_sew_six_stitches, view:"turm", el:()=>$("sew"), done:()=>S.sold+S.fin.runner>=1},
 {t:TX.your_shop_at_home, view:"turm", el:()=>$("sew"), done:()=>S.money>=100||hasM("bench"), prog:()=>Math.round(S.money)+TX.of_100},
 {t:TX.tap_an_empty_spot, optT:TX.take_the_workbench_with, view:"turm", tower:()=>emptySlot(3), opt:'[data-b="bench"]', preis:()=>MACH.bench.cost, ziel:TX.x_ziel_bench, done:()=>hasM("bench")},
 {t:TX.he_is_still_slow, optT:TX.train_him_he_sews, view:"turm",
   tower:()=>findM(m=>m.t==="bench"), opt:"[data-tr]", done:()=>{ const b=findM(m=>m.t==="bench"); return !b||(S.floors[b[0]].slots[b[1]].lvl||0)>=1; }, preis:()=>MACH.bench.up[1], ziel:TX.x_ziel_lernen},
 {t:TX.tap_the_tannery_that, optT:TX.build_a_route_a, view:"stadt", city:()=>S.sources[0], opt:'[data-go="weg"]', preis:()=>routeCost(S.sources[0]), ziel:TX.x_ziel_leder, done:()=>S.sources[0].trucks>0},
 {t:TX.now_the_rubber_plant, optT:TX.build_a_route_here, view:"stadt", city:()=>S.sources[1], opt:'[data-go="weg"]', preis:()=>routeCost(S.sources[1]), ziel:TX.x_ziel_gummi, done:()=>S.sources[1].trucks>0},
 {t:TX.up_there_is_your, view:"stadt", el:()=>$("fleet"), info:true},
 {t:TX.at_15_pairs_sold, view:"turm", el:()=>$("ziel"), frei:true, done:()=>S.factory, prog:()=>S.sold+TX.of_15},
 {t:TX.the_workshop_is_open, optT:TX.take_a_cutter_it, view:"turm", tower:()=>emptySlot(0), opt:'[data-b="cut"]', preis:()=>MACH.cut.cost, ziel:MACH.cut.n, done:()=>hasM("cut")},
 {t:TX.a_press_next_to, optT:TX.the_press_turns_rubber, view:"turm", tower:()=>emptySlot(1), opt:'[data-b="press"]', preis:()=>MACH.press.cost, ziel:MACH.press.n, done:()=>hasM("press")},
 {t:TX.goods_travel_to_the, optT:TX.take_assembly_it_builds, view:"turm", tower:()=>emptySlot(2), opt:'[data-b="asm"]', preis:()=>MACH.asm.cost, ziel:MACH.asm.n, done:()=>hasM("asm")},
 {t:TX.gangs_are_coming_soon, optT:TX.the_gear_shop_turns, view:"turm", tower:()=>emptySlot(6), opt:'[data-b="equip"]', preis:()=>MACH.equip.cost, ziel:MACH.equip.n, done:()=>hasM("equip")},
 {t:TX.the_gear_shop_needs, optT:TX.build_route, view:"stadt", city:()=>S.sources[4], opt:'[data-go="weg"]', preis:()=>routeCost(S.sources[4]), ziel:TX.x_ziel_metall, done:()=>S.sources[4].trucks>0},
 {t:TX.the_green_circle_is, optT:TX.build_a_guard_post, view:"stadt", city:()=>erstesFeld(), opt:'[data-go="posten"]', preis:postCost, ziel:TX.x_ziel_posten, done:()=>S.posts.length>0},
 {t:TX.from_here_it_s, el:()=>$("ziel"), info:true, last:true}
];
// Fünfzehn Schritte am Stück schrecken ab. Vier kurze Abschnitte mit Punkten zeigen, dass es gleich weitergeht.
const TUT_TEILE=[4,4,3,4];
function tutKopf(){ let i=tutI, k=0; while(k<TUT_TEILE.length-1&&i>=TUT_TEILE[k]) i-=TUT_TEILE[k++];
  return `${TX.x_tut_teile[k]} <span class="pkt">${Array.from({length:TUT_TEILE[k]},(_,q)=>`<i class="${q<i?"an":q===i?"dran":""}"></i>`).join("")}</span>`; }
function rectOf(st){
  if(st.el){ const e=st.el(); if(!e) return null; const r=e.getBoundingClientRect(); return {x:r.left,y:r.top,w:r.width,h:r.height}; }
  if(st.tower){ const t=st.tower(); if(!t) return null; const r=tcv.getBoundingClientRect(), n=aktivesWerk().floors.length, nextH=S.factory&&etagenPreis(n)!==undefined?60:0;
    const Y=ROOF+nextH+(n-1-t[0])*FH, laneY=Y+BAND_Y; return {x:r.left+(X0+t[1]*SLW-TVX)*TS, y:r.top+(laneY-88+TVY)*TS, w:SLW*TS, h:96*TS}; }
  if(st.tw){ const q=st.tw(); if(!q) return null; const r=tcv.getBoundingClientRect(); return {x:r.left+(q.x-TVX)*TS, y:r.top+(q.y+TVY)*TS, w:q.w*TS, h:q.h*TS}; }
  if(st.k3){ const b=k3Geb(st.k3()); if(!b||!S.k3) return null; const r=k3cv.getBoundingClientRect(), sw=k3Sicht();
    // Zu Beginn des Schritts fährt die Kamera hin, falls nötig. Danach darf man frei wischen.
    if(!st.gefahren&&!k3Fahrt&&!k3Zug){ st.gefahren=true; if(b.x<S.k3.cam||b.x+b.w>S.k3.cam+sw) k3Fahre(b.x+b.w/2-sw/2,0.8); }
    const x0=Math.max(r.left,r.left+(b.x-S.k3.cam)*K3S), x1=Math.min(r.right,r.left+(b.x+b.w-S.k3.cam)*K3S), y0=r.top+(K3_GY-b.h-62+K3TY)*K3S;
    return {x:x0, y:y0, w:Math.max(20,x1-x0), h:(b.h+62)*K3S}; }
  if(st.zone){ const r=cv.getBoundingClientRect(); return {x:r.left+4, y:r.top+4, w:W*T-8, h:TOPR()*T-8}; }
  if(st.city){ const p=st.city(), r=cv.getBoundingClientRect(), rad=0.62; return {x:r.left+(p.x-rad)*T, y:r.top+(p.y+TOPR()-rad)*T, w:2*rad*T, h:2*rad*T}; }
  return null;
}
// Der Hinweis springt beim nächsten Schritt oft genau unter den Finger. Wer die Werkbank doppelt antippte, traf mit
// dem zweiten Tipp "Tutorial beenden" und stand ohne Einführung da. Deshalb zählen Tipps auf einen frischen Hinweis
// nicht, und das Ende braucht einen zweiten, späteren Tipp.
let tutNeu=0, tutEndeAb=0; const TUT_RUHE=600, TUT_FRAGE=5000;
const tutZuFrueh=()=>performance.now()-tutNeu<TUT_RUHE, tutFragt=()=>tutEndeAb>0&&performance.now()-tutEndeAb<TUT_FRAGE;
const tutObenAn=()=>$("tutBox").classList.contains("oben")&&$("tutBox").style.display==="block";   // dann ist der Platz für Meldungen belegt
function tutBeenden(){ if(tutZuFrueh()) return;
  if(!tutFragt()){ tutEndeAb=performance.now(); tutUpdate(); return; }
  tutEndeAb=0; tutOn=false; tutQ=[]; S.tutDone=true; if(S.tapPause||S.alarmPause){ S.tapPause=false; S.alarmPause=false; paused=false; setPauseUI(); } tutUpdate(); }
let tutFensterZu="";
function tutUpdate(){
  const ring=$("tutRing"), box=$("tutBox");
  if(!tutOn||$("overlay").innerHTML||$("pausenleiste").classList.contains("an")||document.querySelector("#sheet [data-still]")){   // Trophäen und neues Spiel: da redet das Tutorial nicht hinein
    ring.style.display="none"; box.style.display="none"; document.documentElement.style.removeProperty("--fensterhoch"); return; }
  while(tutQ.length&&tutQ[0].done&&tutQ[0].done()) tutQ.shift();
  let st=tutQ[0];
  if(!st){ st=TUT[tutI]; while(st&&st.done&&st.done()){ tutI++; st=TUT[tutI]; } }
  if(!st){ if(tutI>=TUT.length&&!S.tutDone){ S.tutDone=true; S.lastExplain=S.t; } tutOn=false; ring.style.display="none"; box.style.display="none"; document.documentElement.style.removeProperty("--fensterhoch"); return; }
  const fromQ=st===tutQ[0], stepKey=fromQ?"q"+st.id:tutI;
  let text=st.t, r=null, hell=!!st.frei, prog=st.prog?st.prog():"";
  // Hält das Spiel für einen Dieb an, geht das Fenster von eben zu. Sonst verdeckte es den Dieb oder den Reiter zur Stadt, und alles stand.
  // Nur einmal je Schritt, danach darf man wieder jedes Fenster öffnen.
  if((S.tapPause||S.alarmPause)&&fromQ&&!st.opt&&tutFensterZu!==stepKey){ tutFensterZu=stepKey; $("sheet").innerHTML=""; reopen=null; }
  const sheetOpen=!!$("sheet").innerHTML;
  // Reicht das Geld noch nicht, zeigt der Ring nicht auf das Ziel. Vorher lief man in ein Fenster, in dem alles grau war,
  // machte es wieder zu und stand vor demselben Ring. Jetzt steht da, worauf man spart und was man solange tun kann.
  // Ein paar Münzen Luft, sonst kippt der Hinweis beim nächsten Lohn gleich wieder zurück.
  const knapp=st.preis&&!paused&&S.money<st.preis()+(tutKnapp?5:0); tutKnapp=knapp;
  if(knapp) prog=Math.max(0,Math.round(S.money))+TX.of+st.preis()+TX.in_cash;
  if(knapp&&!sheetOpen){ hell=true; const naehen=(view==="turm"||PC)&&$("sew")&&!$("sew").disabled;
    text=st.ziel+TX.x_kostet+st.preis()+". "+(naehen?TX.x_solange_naehen:TX.x_solange_warten);
    if(naehen){ const b=$("sew").getBoundingClientRect(); r={x:b.left,y:b.top,w:b.width,h:b.height}; } }
  else if(!PC&&st.view&&view!==st.view&&!sheetOpen){ const tab=st.view==="stadt"?$("tStadt"):$("tTurm"); const b=tab.getBoundingClientRect();
    r={x:b.left,y:b.top,w:b.width,h:b.height};
    text=(st.view==="stadt"?TX.switch_to_the_city:TX.switch_to_the_tower)+st.t; }
  else if(sheetOpen){ const o=st.opt&&document.querySelector(st.opt);
    if(o){ const hoch=stepKey+"|"+document.documentElement.style.getPropertyValue("--fensterhoch");   // schrumpft das Fenster für den Hinweis, muss es noch mal scrollen
      if(tutSheetScrolled!==hoch){ tutSheetScrolled=hoch; o.scrollIntoView({block:"nearest"}); }
      const b=o.getBoundingClientRect(); r={x:b.left,y:b.top,w:b.width,h:b.height}; text=st.optT||st.t; }
    else if(st.opt){ const off=[...document.querySelectorAll("#sheet .opt.off")].find(e=>{ const b=e.querySelector("b"), n=b&&b.textContent.toLowerCase(); return !!n&&!!st.optT&&st.optT.toLowerCase().includes(n); });
      const locked=off&&off.textContent.includes(TX.x_erst_ab);
      const c=$("cl"); if(c){ const b=c.getBoundingClientRect(); r={x:b.left,y:b.top,w:b.width,h:b.height}; }
      text=locked?TX.that_s_still_locked:knapp?TX.you_don_t_have_3:TX.x_anderes_fenster; }
    else r=null; }
  else { r=rectOf(st);
    if(r&&tutScrolled!==stepKey&&!st.el&&(r.y<obenFrei()||r.y>innerHeight-190)){ tutScrolled=stepKey; (PC?$("turmView"):window).scrollBy({top:r.y-innerHeight*0.3,behavior:"smooth"}); } }
  ring.classList.toggle("hell",hell);   // beim Warten nicht abdunkeln, man soll dem Betrieb zusehen können
  if(r){ ring.style.display="block"; ring.style.left=(r.x+window.scrollX-6)+"px"; ring.style.top=(r.y+window.scrollY-6)+"px"; ring.style.width=(r.w+12)+"px"; ring.style.height=(r.h+12)+"px"; }
  else ring.style.display="none";
  const satz=stepKey+"|"+text, key=satz+"|"+prog+"|"+tutFragt();
  if(box.dataset.satz!==satz){ box.dataset.satz=satz; tutNeu=performance.now(); tutEndeAb=0; }
  if(box.dataset.key!==key){ box.dataset.key=key;
    box.innerHTML=`<div class="st">${fromQ?(S.k3?"NOVA HARBOR":String(st.id)[0]==="z"?TX.x_z_titel.toUpperCase():TX.what_just_happened):tutKopf()}</div>${text}${prog?`<div style="color:#E9B03A;font-weight:800;margin-top:4px">${prog}</div>`:""}${TX.end_tutorial}${st.info?`<button id="tutNext">${st.last?TX.x_los:TX.continue_2}</button>`:""}</div>`;
    $("tutEnd").onclick=tutBeenden; if(tutFragt()){ $("tutEnd").textContent=TX.x_tut_sicher; tutNeu=performance.now(); }
    if($("tutNext")) $("tutNext").onclick=()=>{ if(tutZuFrueh()) return; if(fromQ){ const q=tutQ.shift(); if(q&&q.onNext) q.onNext(); } else tutI++; box.dataset.key=box.dataset.satz=""; tutUpdate(); }; }
  box.classList.toggle("ohneende",fromQ&&String(st.id)[0]==="z");   // ein Hinweis zum Ziel ist kein Tutorial, das man beenden müsste
  box.style.display="block";
  if(PC){ tutBoxPC(box,r); return; } box.style.left=box.style.right="";
  // Unter die Kopfzeile, damit das Geld sichtbar bleibt. Das Fenster macht darunter Platz, sonst verdeckt der Hinweis die Überschrift.
  document.documentElement.style.setProperty("--fensterhoch", sheetOpen ? (innerHeight-$("kopf").offsetHeight-box.offsetHeight-14)+"px" : "85vh");
  if(sheetOpen){ box.style.top=($("kopf").getBoundingClientRect().bottom+4)+"px"; box.style.bottom="auto"; return; }
  // Beim Nähen und beim Warten über die ganze Karte, damit man den Schuh wachsen sieht und liest, was fehlt
  const h=$("hand").innerHTML&&view==="turm"?$("hand").getBoundingClientRect():null, karte=h&&h.height>0&&(!r||r.y>h.top);
  const hoch=box.offsetHeight, below = !karte&&(!r || r.y+r.h+hoch+22 < innerHeight || r.y<hoch+22);
  // Ohne Ring wartet man auf Geld. Unten läge der Hinweis genau über der Werkstatt, der man dabei zusieht.
  box.classList.toggle("oben",!r&&!karte);
  // Nie über den unteren Rand hinaus, sonst ist auf kleinen Handys der Knopf weg
  box.style.top = below ? Math.min(r?r.y+r.h+14:obenFrei()+8, innerHeight-hoch-8)+"px" : "auto";
  box.style.bottom = below ? "auto" : (innerHeight-(karte?h.top:r.y)+14)+"px";
}

const towerTop=f=>{ const n=aktivesWerk().floors.length, nextH=S.factory&&etagenPreis(n)!==undefined?60:0; return ROOF+nextH+(n-1-f)*FH; };
function liftRect(f){ if(!aktivesWerk().lifts[f]) return null; const sx=dirOf(f)===1?468:18, Yt=towerTop(f+1)+BAND_Y-20, Yb=towerTop(f)+(f>0?DURCH_Y+8:BAND_Y+14); return {x:sx-8,y:Yt,w:30,h:Yb-Yt}; }
function bandRect(f){ if(!aktivesWerk().floors[f]) return null; const laneY=towerTop(f)+BAND_Y; return {x:X0-6,y:laneY-12,w:SLW*L+12,h:(DURCH_Y-BAND_Y)+24}; }
function doorRect(f){ if(!aktivesWerk().floors[f]) return null; const side=dirOf(f)===1?18:472, laneY=towerTop(f)+BAND_Y; return {x:side-10,y:laneY-80,w:30,h:40}; }
function hint(key,steps,force){ if(S.seen[key]) return; if(!S.tutDone&&tutOn&&tutI<TUT.length&&!force) return; if(!force&&(S.t-(S.lastExplain??-99)<25||$("overlay").innerHTML)) return; S.lastExplain=S.t; S.seen[key]=true; if(!tutOn) tutI=TUT.length; tutOn=true; switchView(steps[0].view||"turm"); tutQ.push(...steps); }
// Öffnet ein Tipp hier wirklich das Fenster für einen neuen Posten? Gleiche Abstände wie in cityTap, etwas Luft dazu.
// Gemessen zeigte die Hilfe nach dem ersten Überfall in 66 von 71 Fällen auf eine Bude oder das eigene Viertel, und man lief im Kreis.
const feldFrei=c=>{ const weg=(L,r)=>!L||L.every(q=>dist(q,c)>r);
  return c.x>0&&c.x<W&&c.y>0&&c.y<H&&dist(c,HQ)>0.95&&!(S.uhr&&S.uhr.ort&&dist(c,S.uhr.ort)<=0.95)&&weg(S.sources,.9)&&weg(S.fakes,.5)&&weg(S.nests.filter(n=>n.alive),.85)&&weg(S.squads,.65)
    &&weg(S.districts,1)&&weg(S.districts.map(ladenOrt),.55)&&weg(S.districts.map(boutiqueOrt),.55)&&weg(S.decoys,.8)&&weg(S.posts,.8)&&!(S.uhr&&S.uhr.repliken&&!weg(S.uhr.repliken,.5)); };
// Das freie Feld im grünen Kreis, das am nächsten an diesen Punkten liegt. Wer auf der Straße steht, ist auch erlaubt.
function freiesFeld(punkte){ let best=null, bw=1e9; for(let x=.5;x<W;x++) for(let y=.5;y<H;y++){ const c={x,y}; if(dist(c,HQ)>SUPPLY_R||!feldFrei(c)) continue;
    const w=Math.min(...punkte.map(q=>dist(q,c)))+dist(c,HQ)*.05; if(w<bw){ bw=w; best=c; } } return best; }
// Ein Vorschlag, der stehen bleibt, solange er frei ist
const feldVorschlag=punkte=>{ let f=null; return ()=>f&&feldFrei(f)?f:(f=freiesFeld(punkte())||f||{x:5.5,y:10.5}); };
const erstesFeld=feldVorschlag(()=>[{x:5.5,y:10.5}]);
function robGuide(p,src){
  const nPosts=S.posts.length, name=src.k==="leder"?TX.leather:src.k==="gummi"?TX.rubber:TX.metal;
  // Vorschlag: ein freies Feld an dieser Route, möglichst im grünen Kreis
  const spot=feldVorschlag(()=>{ const path=pathOf(src); return Array.from({length:21},(_,k)=>pointAt(path,pathLen(path)*k/20)); });
  paused=true; setPauseUI(); if(!tutOn) tutI=TUT.length; tutOn=true; switchView("stadt");
  tutQ.push({id:1, view:"stadt", city:()=>p, info:true, t:`${TX.raid_your}${name}${TX.truck_was_robbed_the}${name}${TX.will_run_short_in}${name}${TX.will_stand_still}`, onNext:()=>{ paused=false; setPauseUI(); }},
    {id:2, view:"stadt", city:spot, opt:'[data-go="posten"]', t:TX.this_is_how_you, optT:TX.build_a_guard_post_2, preis:postCost, ziel:TX.x_ziel_posten, done:()=>S.posts.length>nPosts},
    {id:3, view:"stadt", city:()=>S.posts[S.posts.length-1]||spot(), info:true, t:TX.the_yellow_bar_on});
}

function shopHint(){ if(S.seen.shopHint||!S.tutDone) return; const fin=Object.values(S.fin).reduce((a,b)=>a+b,0);
  const freeD=S.districts.find(d=>!d.shop&&d.nest===undefined&&d.n!=="Zuhause");
  if(fin>=12&&freeD) hint("shopHint",[{id:"sh1", view:"stadt", city:()=>freeD, info:true,
    t:`${TX.you_re_making_more}${viertelName(freeD.n)}${TX.sells_on_top_of}`}]); }
function intakeHint(){ if(!S.tutDone||S.seen.intakeUp||S.floors.length<3||((S.intakeLvl||{})[0]||0)>0) return;
  hint("intakeUp",[{id:"iu1", view:"turm", tw:()=>doorRect(0), info:true,
    t:TX.this_is_your_goods}]); }
function fwHint(){ if(S.seen.fwHint||!fwOffen()||S.fw) return;
  hint("fwHint",[{id:"fw1", view:"stadt", zone:true, info:true, t:TX.five_research_steps_done}],true); }
function marketHint(){ if(S.seen.mktHint||!S.factory||!S.tutDone) return; const home=S.districts[0];
  if(priceIn(home,"runner")<MODELS.runner.p0*0.8) hint("mktHint",[{id:"mk1", view:"turm", el:()=>$("tSchuhe"), info:true,
    t:TX.look_at_the_runner}]); }

function guide(target,text){ $("sheet").innerHTML=""; if(!tutOn) tutI=TUT.length; tutOn=true; switchView("turm");
  tutQ.push(Object.assign({id:"g"+Math.round(S.t*10), info:!target.done, t:text, view:"turm"},target)); }

// Eine aufgeschobene Erklärung kann sich erledigt haben, bis sie dran ist. Gemessen kam "Alles da, starte den Zusammenbau",
// als die Uhr schon in Arbeit war, und "Der Wagen ist weg", als der nächste schon fuhr.
const UEBERHOLT={mw:()=>mwStufe()>=3, mwbereit:()=>!S.mw||S.mw.phase!=="sammeln"||!alleDa(), expweg:()=>!S.mw||!!S.mw.exp||!!S.mw.teile.stein,
  k3weg:()=>!!k3F().offen, k3still:()=>k3Meine().length>=4||k3P().gew>0, k3aufsicht:()=>k3A().v<10};
function releaseDeferred(){ if(S&&S.defer&&S.defer.length) S.defer=S.defer.filter(d=>!(S.k3&&!d.key.startsWith("k3")||UEBERHOLT[d.key]&&UEBERHOLT[d.key]()));
  if(S&&S.k3&&k3Karte()) return;   // solange unten eine Karte mit Uhr liegt, kein Fenster darüber
  if(!S||!S.defer||!S.defer.length||$("overlay").innerHTML||(tutOn&&(tutQ.length||tutI<TUT.length))) return;
  if(S.t-(S.lastExplain??-99)<45) return; const d=S.defer.shift(); once(d.key,d.title,d.html); }
