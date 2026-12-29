// Anzeige: Kopfzeile, Markt, Tipps, Alarm, Übersicht, Ansicht wechseln, Startfenster
const shoeIcon=(k,w)=>schuhSvg(k,Math.round((w||22)*1.25),0,"vertical-align:middle");

/* ================= Alarm ================= */
// Wer schwach verteidigt, sah die rote Karte gemessen bis zu elfmal pro Minute. Jetzt kommt sie kurz und höchstens einmal
// pro Minute, dazwischen reicht der rote Tab "Stadt". Nur wenn das Meisterstück in Gefahr ist, bleibt sie stehen.
// Wer sie stehen lässt, kennt sie schon: Die Pause verdoppelt sich bis auf vier Minuten. Ein Blick in die Stadt setzt sie zurück.
const ALARM_ZEIGT=7, ALARM_RUHE=60; let alarmAb=-1e9, alarmWeg=0, alarmHeiss=-1e9;
const alarmLaut=()=>{ if(S.mw&&(S.mw.phase==="bau"||S.mw.exp)) return true; const d=S.t-alarmAb; if(d<0||d>ALARM_RUHE*Math.pow(2,Math.min(2,alarmWeg-1))){ alarmAb=S.t; alarmWeg++; } return S.t-alarmAb<ALARM_ZEIGT; };
function alarmCheck(){ releaseDeferred(); marketHint(); fwHint(); shopHint(); intakeHint();
  if(!S||!S.awake) { $("alarm").style.display="none"; return; }
  const near=S.raiders.filter(r=>!r.flee&&dist(r,HQ)<SUPPLY_R+1.5).length;
  let hot = near>=2 || S.t-(S.alarmT||-99)<5;
  // Solange das Meisterstück in Gefahr ist, flackerte die Karte im Sekundentakt an und aus. Jetzt bleibt sie zwischen zwei Überfällen stehen.
  if(hot||S.t<alarmHeiss) alarmHeiss=S.t; else if(S.mw&&(S.mw.phase==="bau"||S.mw.exp)&&S.t-alarmHeiss<15) hot=true;
  $("tStadt").classList.toggle("alarm", hot && view!=="stadt" && !PC);
  if(!hot||view==="stadt"||PC||$("overlay").innerHTML){ $("alarm").style.display="none"; return; }
  if(!S.seen.alarm1){ S.seen.alarm1=true; paused=true; S.alarmPause=true; setPauseUI(); if(!tutOn) tutI=TUT.length; tutOn=true;
    tutQ.push({id:"alarm1", el:()=>$("tStadt"), done:()=>view==="stadt",
      t:TX.alarm_while_you_re}); return; }
  if(tutOn&&tutQ.length){ $("alarm").style.display="none"; return; }
  if(!alarmLaut()){ $("alarm").style.display="none"; return; }
  const what = near>=2 ? `${near}${TX.thieves_close_to_your}` : TX.something_is_being_raided;
  const al=$("alarm");
  if(al.dataset.what!==what){ al.dataset.what=what; al.innerHTML=`<div class="ab"><div><b>${TX.x_alarm}</b><br><span>${what}${TX.to_the_city}`; }
  al.style.display="block"; al.onclick=()=>switchView("stadt");
}

/* ================= Übersicht ================= */
// Katya hat auf den Court getippt, um herauszufinden, wie man ihn baut. Hier steht es.
// Was gerade markiert werden soll. Der Melder setzt es, die Zeichnung liest es.
// Katyas Test: Text unten wird überlesen, ein Ring am Objekt nicht.
let melderZiel=null;
// Katya hat auf die Uhr getippt, um zu sehen, in welcher Reihenfolge die Maschinen stehen müssen.
function uhrSheet(k){ reopen=()=>uhrSheet(k); const M=UHREN[k], U=S.uhr, W=uhrWerk();
  const hat=t=>W.floors.some(F=>F.slots.some(m=>m&&m.t===t));
  const zeile=masch=>{ const da=hat(masch); return `<div class="frow uz">${maschBild(masch,k)}<div><b>${MACH2[masch].n}</b>${flussVon(masch,k)}</div><div class="${da?"gut":"rot"}">${da?"✓":TX.missing_2}</div></div>`; };
  let h=`<h3>${M.n}</h3><p>${TX.x_uhr_reihe}</p>`;
  h+=["giess","ofen","fein","werk"].map(zeile).join("");
  h+=`<div class="frow uz"><div class="fbild">${teilBild("band")}</div><div><b>${TX.leather_strap}</b><span>${TX.x_band_s}</span></div><div class="${U.lager.band>0?"gut":"rot"}">${U.lager.band}</div></div>`;
  h+=zeile("endm");
  if(!U.open[k]) h+=`<div class="opt ${S.money>=M.unlock?"":"off"}" ${S.money>=M.unlock?'data-ue="1"':""}${TX.design_the}${M.n}${TX.one_off_after_that}${M.unlock}</em></div>`;
  else { const laeuft=W.floors.some(F=>F.slots.some(m=>m&&m.t==="endm"&&m.model===k));
    h+= laeuft?`<p style="color:var(--money);font-weight:700">${TX.x_endmontage}${M.n}.</p>`
             : `${TX.no_final_assembly_is}${M.n}${TX.tap_one_and_switch}`; }
  openSheet(h,()=>{ const e=document.querySelector("[data-ue]"); if(e) e.onclick=()=>{ if(S.money<M.unlock) return; S.money-=M.unlock; U.open[k]=true; uhrSheet(k); }; });
}
function modellSheet(k){ reopen=()=>modellSheet(k); const M=MODELS[k];
  const laufen=S.floors.reduce((a,F)=>a+F.slots.filter(m=>m&&m.t==="asm"&&m.model===k).length,0);
  const andere=findM(m=>m.t==="asm"&&m.model!==k);
  const braucht=Object.entries(M.need).map(([t,n])=>n+" "+(t==="schaft"?TX.upper:TX.x_sohle_teil)).join(TX.and);
  let h=`<h3>${M.n}</h3>`;
  if(!S.open[k]) h+=`${TX.not_designed_yet_designing}${M.unlock}${TX.after_that_you_can}${S.factory&&S.money>=M.unlock?"":"off"}" ${S.factory&&S.money>=M.unlock?'data-ent="1"':""}${TX.design_one_off}${M.unlock}</em></div>`;
  else { h+=`${TX.sells_for_about}${Math.round(S.districts.filter(d=>d.shop).reduce((a,d)=>a+priceIn(d,k),0)/Math.max(1,S.districts.filter(d=>d.shop).length))}${TX.needs_2}${braucht}${TX.per_pair}`;
    h+= laufen ? `<p><b>${laufen} ${laufen>1?TX.assemblies_are_building:TX.assembly_is_building}${TX.gerade}${M.n}${TX.right_now}`
              : `${TX.no_assembly_is_building}${M.n}${TX.switch_one_over_otherwise}`;
    if(andere) h+=`${TX.switch_an_assembly_to}${M.n}${TX.shows_you_which_machine}`; }
  openSheet(h,()=>{
    const e=document.querySelector("[data-ent]"); if(e) e.onclick=()=>{ if(S.money<M.unlock) return; S.money-=M.unlock; S.open[k]=true; modellSheet(k); };
    const u=document.querySelector("[data-um]"); if(u) u.onclick=()=>{ $("sheet").innerHTML="";
      guide({tower:()=>andere, opt:`[data-mo="${k}"]`, optT:`${TX.pick_2}${M.n}.`, done:()=>!!findM(m=>m.t==="asm"&&m.model===k)},
        `${TX.tap_this_assembly_and}${M.n}${TX.it_then_builds}${M.n}${TX.instead_of}${MODELS[S.floors[andere[0]].slots[andere[1]].model].n}.`); }; });
}
function overview(){
  // Rein und raus als zwei Zahlen neben dem Bild. Rot nur dort, wo mehr weggeht als kommt.
  const row=(bild,name,a,b,warn)=>`<div class="frow bilanz"><div class="fbild">${teilBild(bild)}</div><div><b>${name}</b>${warn?`<span class="rot">${warn}</span>`:""}</div><div class="rein">+${a}</div><div class="raus ${b>a?"rot":""}">−${b}</div></div>`;
  let h=`<h3>${TX.x_lager_titel}</h3><p>${TX.x_lager_s}</p>`;
  for(const k of ["leder","gummi","metall"]){ const a=perMin("in_"+k), b=perMin("use_"+k), n=TX.x_rohstoff[k];
    const trs=S.trucks.filter(t=>S.sources[t.src].k===k).length;
    const warn = b>a&&S.lager[k]<8 ? `${TX.not_enough}${n}${TX.more_trucks_to_the}${k==="leder"?TX.tannery_2:k==="gummi"?TX.rubber_plant_2:TX.metal_yard_2}.` : S.lager[k]>=S.lagerCap&&trs ? `${TX.bay_full_trucks_waiting}` : "";
    if(a||b||trs) h+=row(k,n,a,b,warn); }
  const shoes=perMin("mk_schuh"), sold=perMin("sold"), fin=Object.values(S.fin).reduce((x,y)=>x+y,0);
  h+=row("runner",TX.shoes,shoes,sold, fin>12?TX.your_shops_can_t:"");
  const made=perMin("mk_equip")*10, used=perMin("ammoUse"), out=perMin("ammoOut"), eq=S.floors.reduce((a,F)=>a+F.slots.filter(m=>m&&m.t==="equip").length,0);
  const lowPosts=S.posts.filter(p=>p.stock<5).length;
  if(made||used||out||S.posts.length) h+=row("ausr",TX.gear_3,made,used,
    used>made&&S.ammo<15 ? (S.lager.metall<3?TX.the_gear_shop_is:TX.you_use_more_than)
    : lowPosts&&S.ammo>20 ? `${TX.enough_in_storage_but}${lowPosts}${TX.posts_nearly_empty_more}` : "");
  if(S.uhr){ const geb=perMin("uhr_gebaut"), verk=perMin("uhr_verkauft"), lager=Object.values(S.uhr.fin).reduce((a,b)=>a+b,0);
    h+=row("klassik",TX.x_tab_uhren,geb,verk,
      lager>8?TX.your_boutiques_can_t:"");
    h+=row("band",TX.leather_straps,perMin("band_hoch"),perMin("band_weg"),
      S.uhr.lager.band<2?TX.without_straps_final_assembly:""); }
  h+=`${speicherGeht===false?`<p>${TX.this_browser_saves_nothing}</p>`:""}${appMoeglich()?`<div class="opt" data-app="1"><div><b>${TX.x_app_titel}</b><span>${TX.x_app_s}</span></div></div>`:""}`;
  openSheet(h,()=>{ const ap=document.querySelector("[data-app]"); if(ap) ap.onclick=appSheet; });
}

/* ================= Anzeige ================= */
// Eine Zeile nur dann neu bauen, wenn sich ihr Inhalt geändert hat. Wer den Inhalt
// zehnmal pro Sekunde ersetzt, reißt dem Finger das Ziel unter der Kuppe weg.
function setzeWennNeu(el,html){ if(!el||el.dataset.h===html) return; el.dataset.h=html; el.innerHTML=html; }
// Am Anfang zählt nur Nähen, Verkaufen und die erste Werkbank. Was erst später Sinn ergibt, kommt erst dann ins Bild.
function anfangsUI(){ const B=document.body.classList, da=S.awake||S.posts.length>0||S.ammo>0||S.floors.some(F=>F.slots.some(m=>m&&m.t==="equip"));
  B.toggle("anfang",!S.factory); B.toggle("ohneausr",!da);
  B.toggle("ohnestadt",!S.factory&&(view==="turm"||PC)&&!S.sources.some(q=>q.trucks>0)&&Math.min(S.lager.leder,S.lager.gummi)>3&&(tutOn?tutI<4:!S.tutDone)); }
// Die Leiste unten: Bild, Wort und höchstens ein Zeichen, dass dort etwas wartet
const NAVBILD={
 zimmer:`<path d="M3 11l9-7 9 7v9H3z"/><path d="M9.5 20v-6h5v6"/>`, turm:`<path d="M5 21V6l7-3 7 3v15z"/><path d="M9 9h2M13 9h2M9 13h2M13 13h2M10.5 21v-4h3v4"/>`,
 stadt:`<path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2z"/><path d="M9 4v14M15 6v14"/>`, schuhe:`<path transform="translate(-.6 1.700) scale(.101)" stroke-width="19" d="${SCHUH_UMRISS}M20 120C70 116 150 128 232 118M104 62L122 52M118 80L137 69"/>`,
 uhr:`<circle cx="12" cy="12" r="6"/><path d="M9 6.500L9.800 2h4.400l.8 4.500M9 17.500l.8 4.500h4.400l.8-4.500M12 9v3l2 1.200"/>`,
 forschung:`<path d="M9 3h6M10 3v6l-5.4 9.4A1.8 1.8 0 0 0 6.200 21h11.600a1.800 1.800 0 0 0 1.600-2.600L14 9V3"/><path d="M7.500 15h9"/>`, schloss:`<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>`,
 linie:`<path d="M3 17l5-6 4 4 8-9"/><path d="M15 6h5v5"/>`, rivalen:`<circle cx="8" cy="9" r="3.400"/><circle cx="17" cy="9.500" r="2.800"/><path d="M2 20c0-4 2.500-6 6-6s6 2 6 6M15.500 14.500c3.500-.5 6 1.500 6 5"/>`, blitz:`<path d="M13 2L5 14h6l-1 8 9-13h-7z"/>`};
function navSetzen(id,bild,wort,zeichen,balken){ setzeWennNeu($(id),`<svg viewBox="0 0 24 24">${NAVBILD[bild]}</svg><span>${wort}</span>${zeichen?`<i>${zeichen}</i>`:""}${balken===undefined?"":`<u><s style="width:${balken}%"></s></u>`}`); }
function navZeigen(){
  navSetzen("tTurm",S.factory?"turm":"zimmer",S.factory?TX.x_tab_turm:TX.x_tab_zimmer);
  navSetzen("tStadt","stadt",TX.city,S.raiders.length||"");
  navSetzen("tSchuhe",S.haus==="uhren"?"uhr":"schuhe",S.haus==="uhren"?TX.x_tab_uhren:TX.x_tab_schuhe,S.factory&&S.haus!=="uhren"&&Object.keys(MODELS).some(k=>!S.open[k]&&S.money>=MODELS[k].unlock)?"!":"");
  const auf=S.uhr?S.haus==="uhren":S.floors.length>=3, uhren=S.uhr&&S.haus==="uhren", T=uhren?resTech2():resTech();
  $("tForsch").classList.toggle("zu",!auf);
  navSetzen("tForsch",auf?"forschung":"schloss",TX.research,auf&&!T&&(uhren||!allResearched())?"!":"",auf&&T?(uhren?resPct2():resPct()):undefined); }
// Wie viel oben und unten von Leisten verdeckt ist. Danach richten sich Turm und Stadt.
const obenFrei=()=>PC?$("kopf").offsetHeight+8:$("hud2").offsetTop+$("hud2").offsetHeight+6, untenFrei=()=>PC?30:$("unten").offsetHeight+($("hand").innerHTML?14:26);
const WAGENBILD=`<svg viewBox="0 0 34 22" width="34" height="22"><rect x="1" y="3" width="19" height="13" rx="2" fill="#FFFDF8" stroke="#1E1D1B" stroke-width="1.6"/><path d="M20 7h6l5 5v4H20z" fill="#E0472B" stroke="#1E1D1B" stroke-width="1.6"/><circle cx="8" cy="17.500" r="3" fill="#1E1D1B"/><circle cx="25" cy="17.500" r="3" fill="#1E1D1B"/></svg>`;
function hud(){
  $("kopf").classList.toggle("lang",zahl(S.money).length+zahl(S.sold).length>11);   // Millionen: kleinere Ziffern, sonst schiebt sich die Kopfzeile aus dem Bild
  if(S.k3) return k3Hud();
  anfangsUI(); zieleZeigen();
  $("money").innerHTML=zahl(S.money); $("money").style.color=S.money<0?"var(--bad)":"";
  $("ammo").innerHTML=S.ammo+`<small>/${S.ammoCap}</small>`;
  { const st=S.trucks.map(truckState), steht=st.filter(x=>x==="voll"||x==="leer").length;
    setzeWennNeu($("fleet"),`${WAGENBILD}<em>${TX.x_fuhrpark}</em><b>${fleetUsed()}/${S.fleet}</b>${steht?`<i>${steht}</i>`:""}`); $("fleet").setAttribute("aria-label",TX.x_fuhrpark); }
  { const hs=haeuser(), el=$("haeuser");
    const html = hs.length<2 ? "" : hs.map(h=>{ const n=hausSorgen(h);
      return `<button data-haus="${h.id}" class="${h.id===aktivesHaus().id?"on":""}">${h.n}${n?`<i>${n}</i>`:""}</button>`; }).join("");
    if(el.dataset.h!==html){ el.dataset.h=html; el.innerHTML=html;
      document.querySelectorAll("#haeuser [data-haus]").forEach(b=>b.onclick=()=>{ S.haus=b.dataset.haus; reopen=null; $("sheet").innerHTML=""; hud(); }); } }
  alarmCheck(); regionCard();
  navZeigen();
  if(aktivesWerk().name==="uhren"){ const U=S.uhr, B=U.boutique;
    setzeWennNeu($("market"),Object.entries(UHREN).map(([k,M])=>{
      if(!U.open[k]) return `<div class="m" data-uk="${k}"><b>${M.n}</b><div class="p">${M.p0}${TX.not_designed_yet_button}${S.money>=M.unlock?"":"disabled"} data-uh="${k}${TX.design}${M.unlock}</button></div>`;
      const lager=(U.fin[k]||0)+(U.fin[k+"_s"]||0);
      return `<div class="m" data-uk="${k}"><b>${M.n}</b><div class="p">${uhrPreis(k)}</div><div class="h">${Math.round(uhrPreis(k)/M.p0*100)}${TX.in_the_boutique}${perMin("uhr_"+k)}${TX.per_minute}${lager?", "+lager+TX.in_storage:""}</div></div>`; }).join(""));
    document.querySelectorAll("[data-uh]").forEach(b=>b.onclick=e=>{ e.stopPropagation(); const k=b.dataset.uh; if(S.money<UHREN[k].unlock) return; S.money-=UHREN[k].unlock; U.open[k]=true; uhrSheet(k); });
    document.querySelectorAll("#market [data-uk]").forEach(el=>el.onclick=()=>uhrSheet(el.dataset.uk));
    const mU=stockung(), tU=mU?tipKurz(mU.t,!!mU.go):"";
    if($("tip").dataset.h!==tU){ $("tip").dataset.h=tU; $("tip").innerHTML=tU; const gb=$("tipGo"); if(gb&&mU) gb.onclick=e=>{ e.stopPropagation(); $("tip").classList.remove("auf"); mU.go(); }; }
    melderKnopf(!!mU,tU); alarmCheck(); regionCard(); return; }
  setzeWennNeu($("market"),Object.entries(MODELS).map(([k,M])=>{
    if(!S.open[k]) return `<div class="m" data-mk="${k}"><b>${shoeIcon(k)}${M.n}</b><div class="p">${M.p0}${TX.fresh_market_button}${S.factory&&S.money>=M.unlock?"":"disabled"} data-un="${k}${TX.design}${M.unlock}</button></div>`;
    const shops=S.districts.filter(d=>d.shop), avg=Math.round(shops.reduce((a,d)=>a+priceIn(d,k),0)/shops.length);
    const nf=S.fakes.filter(f=>f.m===k).length;
    return `<div class="m" data-mk="${k}"><b>${shoeIcon(k)}${M.n}</b><div class="p">${avg}</div><div class="h">${Math.round(avg/M.p0*100)+"% in "+shops.length+" "+(shops.length>1?TX.shops:TX.shop)}</div><div class="h">${perMin("sold_"+k)}${TX.per_minute}${S.fin[k]+(S.fin[k+"_s"]||0)>8?", "+(S.fin[k]+(S.fin[k+"_s"]||0))+TX.waiting_2:""}</div>${nf?`<div class="h" style="color:var(--bad);font-weight:700">${nf}${TX.counterfeit_stall}${nf>1?TX.s:""}</div>`:""}</div></div>`; }).join(""));
  document.querySelectorAll("[data-un]").forEach(b=>b.onclick=e=>{ e.stopPropagation(); const k=b.dataset.un; if(S.money<MODELS[k].unlock) return;
    S.money-=MODELS[k].unlock; S.open[k]=true; modellSheet(k); });
  document.querySelectorAll("#market [data-mk]").forEach(el=>el.onclick=()=>modellSheet(el.dataset.mk));
  const melder=tutOn&&tutI<TUT.length?null:stockung();   // im Tutorial zeigt schon der Ring, was fehlt. Zwei rote Rufe zugleich verwirren
  // Allgemeine Ratschläge standen hier früher dauernd. Jetzt meldet sich die Zeile nur, wenn etwas klemmt oder man gerade umstellt.
  const tipHtml = melder ? melder.t+` <button id="tipGo">${TX.x_zeig_wo}</button>` : moving ? `${TX.where_to_tap_another}`
    : S.raiders.length && !S.floors.some(F=>F.slots.some(m=>m&&m.t==="equip")) ? `${TX.gangs_are_on_the}` : S.posts.some(p=>p.dry)&&S.ammo<=0 ? `${TX.your_guards_are_out}` : "";
  // Nur neu aufbauen, wenn sich der Text ändert, sonst verschluckt die Zeile Tipps auf den Knopf
  melderZiel = melder && melder.zeig ? melder.zeig : null;
  $("fleet").classList.toggle("zeig", !!(melderZiel&&melderZiel.art==="fuhrpark"));
  document.querySelectorAll("#haeuser [data-haus]").forEach(b=>b.classList.toggle("zeig", !!(melderZiel&&melderZiel.art==="haus"&&melderZiel.id===b.dataset.haus)));
  const tipKurzHtml=tipHtml&&tipKurz(tipHtml.replace(/ <button id="tipGo">[^<]*<\/button>/,""), !!melder);
  if($("tip").dataset.h!==tipKurzHtml){ $("tip").dataset.h=tipKurzHtml; $("tip").innerHTML=tipKurzHtml;
    $("tip").classList.toggle("knopf", !!melder);
    const g=$("tipGo"); if(g&&melder) g.onclick=e=>{ e.stopPropagation(); $("tip").classList.remove("auf"); melder.go(); }; }
  melderKnopf(!!tipHtml&&!moving,tipKurzHtml); $("tip").classList.toggle("fest",!!moving);
}
// Klemmt etwas, erscheint oben ein rotes Ausrufezeichen. Der Text dazu klappt erst auf, wenn man ihn will.
function melderKnopf(an,text){ const b=$("melder"); b.classList.toggle("an",an); const art=text.replace(/\d+/g,""); if(an&&b.dataset.t!==art){ b.dataset.t=art; b.classList.remove("neu"); void b.offsetWidth; b.classList.add("neu"); } if(!an){ b.dataset.t=""; $("tip").classList.remove("auf"); } }
/* ================= Schuhe ================= */
// Preise, neue Modelle und Ruf haben ein eigenes Fenster. Vorher lagen sie immer unter dem Turm.
function schuheSheet(){ reopen=null; openSheet(`<h3>${aktivesWerk().name==="uhren"?TX.x_tab_uhren:TX.x_tab_schuhe}</h3><p>${aktivesWerk().name==="uhren"?TX.x_uhren_s:TX.x_schuhe_s}</p>${S.factory&&aktivesWerk().name!=="uhren"?(dropOffen()?dropOpt():"")+markeOpt()+teilenOpt():""}<div class="mk" id="market"></div>${S.factory&&extraDa("karton")?samOpt():""}${aufOffen()&&aktivesWerk().name!=="uhren"?rufZeile():""}`,()=>{ hud(); const m=document.querySelector("[data-studio]"); if(m) m.onclick=studioAuf; const t=document.querySelector("[data-teilen]"); if(t) t.onclick=teilenAuf; const sa=document.querySelector("[data-sammlung]"); if(sa) sa.onclick=samSheet; const dr=document.querySelector("[data-dropauf]"); if(dr) dr.onclick=dropSheet; }); }
// Der Melder zeigt nur den ersten Satz. Wer mehr wissen will, tippt darauf.
// Katyas Test: Lange Meldungen werden überlesen, kurze nicht.
function tipKurz(html,mitKnopf){
  // Der Punkt steht oft noch im fetten Teil, vor dem schließenden b-Tag.
  // Ohne das im Blick blieb der ganze Text der erste Satz, und der Melder war lang statt kurz.
  const teile=html.split(/(?<=\.(?:<\/b>)?)\s+/);
  const ersterSatz=teile.shift()||html, rest=teile.join(" ");
  return `<span class="kurz">${ersterSatz}</span>${rest?`<span class="rest">${rest}</span>`:""}`
    +(mitKnopf?`<div class="knopfzeile"><button id="tipGo">${TX.x_zeig_wo}</button></div>`:"");
}
// Was oben für eine eigene Reihe noch fehlt: Zuschnitt, Presse, Montage, in Laufrichtung hintereinander
function reiheFehlt(){ for(let f=1;f<S.floors.length;f++){ const F=S.floors[f], d=dirOf(f);
    for(const [k,t] of ["cut","press","asm"].entries()){ if(F.slots.some(m=>m&&m.t===t)) continue;
      for(let i=entryOf(f)+k*d;i>=0&&i<L;i+=d) if(!F.slots[i]) return {f,i,t}; } }
  return null; }
// Der Melder: sucht die erste Ursache, die gerade bremst, und liefert Text und Ziel für "Zeig mir wo"
function stockung(){
  if(aktivesWerk().name==="uhren") return stockungUhren();
  const rohNamen={leder:TX.leather,gummi:TX.rubber,metall:TX.metal}, quelle=k=>S.sources.find(s=>s.k===k&&s.left>0);
  const braucht={bench:["leder","gummi"],cut:["leder"],press:["gummi"],equip:["metall","gummi"]};
  // Wartet eine Maschine gerade auf diesen Rohstoff?
  const wartet=k=>S.floors.some(F=>F.slots.some(m=>m&&!m.busy&&!m.out&&(braucht[m.t]||[]).includes(k)&&!(m.buf[k]>0)));
  // 1. Das Konto blutet: mehr laufende Kosten als Verkäufe
  if(S.money<40&&S.trucks.length){ const kosten=Math.round((fleetUsed()-S.trucks.filter(t=>t.wait).length*2/3)*truckUpkeep*60), ein=perMin("sold")*Math.round(MODELS.runner.p0*0.6);
    if(kosten>ein) return {t:`${TX.you_re_paying_out}${kosten}${TX.per_minute_and_you}${ein}${TX.pull_a_truck_or}`,
      go:()=>{ switchView("stadt"); guideEl(()=>$("fleet"),TX.this_is_where_you_2); }}; }
  // 1b. Die Forschung steht oder kriecht, weil kaum jemand das Modell baut, dessen Muster fehlt
  // Steht weit vorn: Ohne sie geht es nie zur Fashion Week, und irgendein Lagerfach ist fast immer voll.
  { const T=resTech(), e=T?resEta():null, block=T&&findM(m=>m.t==="lab")&&resBlock();
    if(block) return {t:block.msg, go:()=>{ switchView("turm"); block.go(); }};
    if(T&&findM(m=>m.t==="lab")&&e!==null&&e!==-1&&e>240){
      const f=resFehlt(T,S.resProg,MODELS)[0];
      const stelle=f&&findM(m=>m.t==="asm"&&m.model!==f.m);
      if(f&&stelle&&S.open[f.m]){ const jetzt=MODELS[S.floors[stelle[0]].slots[stelle[1]].model].n;
        const wie = e===Infinity ? `${TX.not_a_single_one}` : `${TX.so_few_reach_your}${Math.ceil(e/60)}${TX.minutes}`;
        return {t:`<b>${T.n}${TX.still_needs}${f.r} ${f.n}.</b> ${wie}${TX.switch_an_assembly_from}${jetzt}${TX.to}${f.n}${TX.um}`,
          go:()=>{ switchView("turm"); guide({tower:()=>stelle, opt:`[data-mo="${f.m}"]`, optT:`${TX.pick_2}${f.n}.`, done:()=>!!findM(m=>m.t==="asm"&&m.model===f.m)},
            `${TX.this_assembly_builds}${jetzt}${TX.switch_it_to}${f.n}${TX.then_your_lab_gets}`); }}; } } }
  // 1. Nachschub reicht nicht: Lager leer und jemand wartet darauf
  for(const k of ["leder","gummi","metall"]){ const rein=perMin("in_"+k), raus=perMin("use_"+k);
    if(S.lager[k]<2 && wartet(k) && quelle(k))
      return {t:`${TX.not_enough_2}${rohNamen[k]}${TX.your_machines_are_waiting}${rein}${TX.arrive_per_minute}${raus}${TX.are_used_build_a}`,
        zeig:{art:"stadt", ziel:quelle(k), text:TX.get+rohNamen[k]},
        go:()=>{ switchView("stadt"); guideCity(quelle(k), `${TX.this_is_where_you_3}${rohNamen[k]}${TX.tap_the_source_and}`); }}; }
  // 2. Fuhrpark ist voll, deshalb kommt nichts nach
  if(fleetUsed()>=S.fleet && ["leder","gummi","metall"].some(k=>S.lager[k]<2&&wartet(k)))
    return {t:`${TX.your_fleet_is_full}`, go:()=>{ switchView("stadt"); guideEl(()=>$("fleet"),TX.this_is_where_you_4); }};
  // 2b. Warenannahme zu langsam: Im Lager liegt genug, und oben warten die Maschinen. Kommt vor "Lager voll",
  // sonst riet das Spiel, Wagen abzuziehen, während drei Reihen auf Leder warteten.
  if(lagerSum()>20){ const hungrig=["leder","gummi","metall"].some(k=>S.lager[k]>5&&wartet(k)), langsam=S.intakes.find(fi=>((S.intakeLvl||{})[fi]||0)<2);
    if(hungrig&&langsam!==undefined)
      return {t:`${TX.your_goods_intake_can}`,
        zeig:{art:"annahme", f:langsam},
        go:()=>{ switchView("turm"); const n=((S.intakeLvl||{})[langsam]||0)+1;
          guide(S.money>=[0,350,900][n]?{tw:()=>doorRect(langsam), opt:"[data-up]", optT:TX.upgrade, done:()=>((S.intakeLvl||{})[langsam]||0)>=n}:{tw:()=>doorRect(langsam)},TX.that_s_the_goods); }};
    // Alle ausgebaut: Weiter oben passt noch eine hin, dann muss nicht alles durch den Aufzug
    const neu=hungrig&&!S.uhr?S.floors.findIndex((F,f)=>!S.intakes.includes(f)&&F.slots.some(m=>m&&braucht[m.t])&&S.money>=(INTAKE_COST[f]||4000)):-1;
    if(neu>0) return {t:TX.x_annahme_oben,
      zeig:{art:"annahme", f:neu},
      go:()=>{ switchView("turm"); guide({tw:()=>doorRect(neu), opt:'[data-go="1"]', optT:TX.x_annahme_ein+".", done:()=>S.intakes.includes(neu)},TX.x_annahme_oben_hier); }}; }
  // 3a. Lager voll, eine Etage oben steht halb leer und das Geld reicht: die zweite Reihe bauen. Vorher hieß es nur "zieh Wagen ab",
  // und wer den Hinweisen folgte, saß eine Stunde auf leeren Etagen und Tausenden Geld.
  { const n=reiheFehlt(); if(n&&S.money>=MACH[n.t].cost*RUHEGELD&&["leder","gummi"].some(fachVoll)) return {t:TX.x_reihe(MACH[n.t].n),
      zeig:{art:"platz", f:n.f, i:n.i},
      go:()=>{ switchView("turm"); guide({tower:()=>[n.f,n.i], opt:`[data-b="${n.t}"]`, optT:TX.x_reihe_nimm(MACH[n.t].n), done:()=>!!(S.floors[n.f].slots[n.i])},TX.x_reihe_hier(MACH[n.t].n)); }}; }
  // 3. Lagerfach voll, Transporter stehen
  // Metall nicht: Das braucht nur der Ausrüster, sein Fach ist fast immer voll, und die Meldung verdeckte alles Wichtigere
  for(const k of ["leder","gummi"]) if(fachVoll(k)&&S.trucks.some(t=>t.wait&&S.sources[t.src].k===k))
    return {t:`${TX.the}${rohNamen[k]}${TX.bay_is_full_its}${rohNamen[k]}${TX.or_pull_one_from}`,
      zeig:{art:"fuhrpark"},
      go:()=>{ switchView("stadt"); guideEl(()=>$("fleet"),TX.in_the_fleet_you); }};
  // 3b. Der Aufzug staut: Kabine voll und darunter wartet Ware
  { const W3=aktivesWerk();
    const f=W3.lifts.findIndex((l,i)=>l.q.length>=2&&(l.jam||0)>20&&l.lvl<2);
    if(f>=0) return {t:`${TX.your_lift_can_t}`,
      zeig:{art:"aufzug", f},
      go:()=>{ switchView("turm"); guide({tw:()=>liftRect(f)},TX.that_is_the_lift); }}; }
  // 4b. Zu viele Maschinen auf einer Etage: Das Band schafft nur etwa ein Teil pro Takt
  { const W2=aktivesWerk();
    for(let f=0;f<W2.floors.length;f++){ const F=W2.floors[f];
      const stehen=F.slots.filter(m=>m&&(m.blockT||0)>40).length;
      if(stehen>=2&&F.slots.filter(Boolean).length>=5)
        return {t:`${TX.too_many_machines_on}${stehen}${TX.spots_at_the_front}${W2.name==="sohle"&&S.uhr?TX.in_sohle_you_can:TX.build_one_machine_less}`,
          zeig:{art:"platz", f, i:F.slots.findIndex(m=>m&&(m.blockT||0)>40)},
          go:()=>{ switchView("turm"); const i=F.slots.findIndex(m=>m&&(m.blockT||0)>40); guide({tower:()=>[f,i]},TX.this_machine_can_t); }}; } }
  // 4c. Eine Bande sitzt neben einem deiner Läden. Der verkauft nichts, und das sieht man sonst nirgends.
  { const d=S.districts.find(x=>x.shop&&x.nest!==undefined&&S.nests[x.nest]&&S.nests[x.nest].alive);
    if(d) return {t:`${TX.your_shop_in}${viertelName(d.n)}${TX.is_shut_a_gang}`,
      zeig:{art:"stadt", ziel:S.nests[d.nest], text:TX.hideout_2},
      go:()=>{ switchView("stadt"); guideCity(S.nests[d.nest],`${TX.this_hideout_keeps_your}${viertelName(d.n)}${TX.shut_a_raid_clears}`); }}; }
  // 5. Schuhe stapeln sich, ein Laden fehlt
  { const fin=Object.values(S.fin).reduce((a,b)=>a+b,0), her=perMin("mk_schuh"), verk=perMin("sold");
    const frei=S.districts.find(d=>!d.shop&&d.nest===undefined&&d.n!=="Zuhause");
    if(fin>15&&her>verk+5&&frei)
      return {t:`${TX.your_shops_can_t_2}${her}${TX.shoes_made_per_minute}${verk}${TX.sold_one_more_shop}`,
        zeig:{art:"stadt", ziel:frei, text:TX.open_a_shop},
        go:()=>{ switchView("stadt"); guideCity(frei,`${TX.you_can_open_a}`); }}; }
  // 5c. Nur Werkbänke: Damit gibt es nie Court oder Hightop, also auch keine Fashion Week
  { const benches=S.floors.reduce((a,F)=>a+F.slots.filter(m=>m&&m.t==="bench").length,0);
    const asm=S.floors.some(F=>F.slots.some(m=>m&&m.t==="asm"));
    if(S.factory&&benches>=3&&!asm)
      return {t:`${TX.your_workbenches_only_build}`,
        zeig:{art:"platz", f:0, i:S.floors[0].slots.findIndex(m=>!m)},
        go:()=>{ switchView("turm"); const frei=firstEmptyAfterAsm()||[0,S.floors[0].slots.findIndex(m=>!m)];
          guide({tower:()=>frei, opt:'[data-b="asm"]', optT:TX.take_the_assembly, done:()=>S.floors.some(F=>F.slots.some(m=>m&&m.t==="asm"))},
            TX.an_assembly_fits_here); }}; }
  // 5b2. Fälscher drücken den Preis, und niemand versiegelt
  { const buden=S.fakes.length, siegel=S.floors.some(F=>F.slots.some(m=>m&&m.t==="seal"));
    if(buden>=5&&!siegel)
      return {t:`<b>${buden}${TX.counterfeit_stalls_are_pushing}`,
        zeig:{art:"platz", f:(firstEmptyAfterAsm()||[0,0])[0], i:(firstEmptyAfterAsm()||[0,0])[1]},
        go:()=>{ switchView("turm"); guide({tower:firstEmptyAfterAsm, opt:'[data-b="seal"]', optT:TX.take_the_sealing_machine,
          done:()=>S.floors.some(F=>F.slots.some(m=>m&&m.t==="seal"))},
          TX.a_sealing_machine_fits); }}; }
  // 7. Alles läuft und Geld liegt herum: auf das zeigen, was es noch besser macht
  { const lab=findM(m=>m.t==="lab"&&(m.lvl||0)<MACH.lab.t.length-1), nl=lab&&(S.floors[lab[0]].slots[lab[1]].lvl||0)+1;
    if(lab&&!allResearched()&&S.money>=MACH.lab.up[nl]*RUHEGELD)
      return {t:TX.x_melder_labor, zeig:{art:"platz", f:lab[0], i:lab[1]},
        go:()=>{ switchView("turm"); guide({tower:()=>lab, opt:"[data-tr]", optT:TX.upgrade, done:()=>(((S.floors[lab[0]]||{slots:[]}).slots[lab[1]]||{}).lvl||0)>=nl},TX.x_melder_labor_hier); }};
    const po=S.posts.find(p=>!p.away&&(p.lvl||0)<2&&S.money>=POST_STUFEN[(p.lvl||0)+1].c*RUHEGELD);
    if(po) return {t:TX.x_melder_posten, zeig:{art:"stadt", ziel:po, text:TX.x_post_kurz},
      go:()=>{ switchView("stadt"); guideCity(po,TX.x_melder_posten_hier); }}; }
  return null;
}
const RUHEGELD=2;   // erst empfehlen, wenn doppelt so viel da ist, wie der Ausbau kostet
// Der Melder für die Manufaktur: sagt, welches Glied der Kette fehlt
// Die Uhrenkette von links nach rechts. Platz 3 bleibt für eine zweite Feinmechanik frei, Platz 6 fürs Atelier.
const UHR_PLATZ={giess:0,ofen:1,fein:2,werk:4,endm:5};
const uhrFehlt=()=>Object.keys(UHR_PLATZ).find(t=>!findMW(S.uhr,m=>m.t===t));
const uhrSchritt=t=>({view:"turm", tower:()=>{ const F=S.uhr.floors; if(!F[0].slots[UHR_PLATZ[t]]) return [0,UHR_PLATZ[t]]; for(let f=0;f<F.length;f++){ const i=F[f].slots.findIndex(x=>!x); if(i>=0) return [f,i]; } return null; },
  opt:`[data-b="${t}"]`, optT:TX.x_reihe_nimm(MACH2[t].n), preis:()=>MACH2[t].cost, ziel:MACH2[t].n});
// Ein Wagen mehr zu dieser Quelle. Ist der Fuhrpark voll, zuerst den Fuhrpark vergrößern.
const wagenSchritt=q=>{ const n=q.trucks, f=S.fleet, voll=fleetUsed()>=S.fleet;
  return {view:"stadt", city:()=>q, opt:voll?'[data-fl="1"]':'[data-go="weg"]', optT:voll?TX.x_u_fuhrpark:TX.x_u_wagen, done:()=>q.trucks>n||S.fleet>f}; };
function stockungUhren(){ const W=aktivesWerk(), U=S.uhr;
  const hat=t=>W.floors.some(F=>F.slots.some(m=>m&&m.t===t));
  const namen={metall:TX.metal,sand:TX.x_sand,band:TX.leather_straps,gehaeuse:TX.cases,glas:TX.x_glas,zahnrad:TX.gears,uhrwerk:TX.x_uhrwerke};
  const quelle=k=>S.sources.find(s=>s.k===k&&s.left>0);
  // Kette von vorn, in Laufrichtung. Jede Maschine bekommt ihren Platz und das Fenster zeigt gleich die richtige.
  // Vorher kam die Endmontage zuerst dran, und alles landete auf dem ersten freien Platz.
  { const texte={giess:[TX.the_foundry_is_missing,TX.the_foundry_fits_here],ofen:[TX.the_glass_furnace_is,TX.the_glass_furnace_fits],fein:[TX.the_precision_shop_is,TX.the_precision_shop_fits],
      werk:[TX.the_movement_assembly_is,TX.the_movement_assembly_fits],endm:[TX.no_watch_without_final,TX.place_a_final_assembly]}, t=uhrFehlt();
    if(t) return {t:texte[t][0], go:()=>{ switchView("turm"); guide(Object.assign(uhrSchritt(t),{done:()=>hat(t)}),texte[t][1]); }}; }
  // Rohstoffe. Metall fährt anfangs nur zu Sohle: erst die Route umstellen, dann mehr Wagen
  for(const k of ["metall","sand"]) if(U.lager[k]<2 && quelle(k)){
    const nah=S.sources.filter(s=>s.k===k&&s.left>0).sort((a,b)=>(zielVon(b)==="uhren")-(zielVon(a)==="uhren")||dist(a,U.ort)-dist(b,U.ort))[0], falsch=zielVon(nah)!=="uhren";
    return {t:`${TX.not_enough_2}${namen[k]}.</b> ${falsch?TX.your_metal_route_delivers:TX.your_machines_are_waiting_2}`,
      go:()=>{ guide(falsch?{view:"stadt", city:()=>nah, opt:'[data-zl="uhren"]', optT:TX.x_u_umstellen, done:()=>zielVon(nah)==="uhren"}:wagenSchritt(nah),
        `${TX.von_hier_kommt}${namen[k]}${TX.comes_from_here_tap}${k==="metall"?TX.and_set_which_house:TX.and_build_a_route}.`); switchView("stadt"); }}; }
  if(U.lager.band<2){ const anteil=Math.round((S.bandAnteil||0)*100), mehr=Math.min(100,anteil+25);
    return {t:`${TX.no_leather_straps}${anteil?TX.the_delivery_van_is:TX.the_straps_come_from}${TX.without_straps_final_assembly_2}`,
      zeig:{art:"haus", id:"sohle"},
      go:()=>{ S.haus="sohle"; switchView("turm"); const c=findM(m=>m.t==="cut"); if(c) guide(anteil<50?{tower:()=>c, opt:`[data-band="${mehr}"]`, optT:TX.x_u_band(mehr), done:()=>(S.bandAnteil||0)*100>=mehr}:{tower:()=>c},TX.tap_a_cutter_and); }};
  }
  // Fertige Uhren, aber keine Boutique: Verkauft wird nur dort
  if(!boutiquen().length&&Object.values(U.fin).some(n=>n>0)){ const d=S.districts.filter(x=>x.nest===undefined).sort((a,b)=>dist(a,U.ort)-dist(b,U.ort))[0];
    if(d) return {t:TX.x_u_boutique, go:()=>{ guide({view:"stadt", city:()=>d, opt:'[data-bt="1"]', optT:TX.x_u_boutique_opt, preis:boutiquePreis, ziel:TX.x_ziel_boutique, done:()=>boutiquen().length>0},TX.x_u_boutique_hier); switchView("stadt"); }}; }
  // Zwischenteile
  const fehlt=["zahnrad","gehaeuse","glas","uhrwerk"].find(k=>W.floors.some(F=>F.slots.some(m=>m&&!m.busy&&!m.out&&(bedarfVon(W,m)||{})[k]&&!(m.buf[k]>0))));
  if(fehlt) return {t:`${TX.es_fehlen}${namen[fehlt]}${TX.are_missing}${fehlt==="zahnrad"?TX.a_movement_assembly_needs:TX.place_one_more_machine}`, go:null};
  // Forschung der Manufaktur: ohne Atelier geht nichts, und das Atelier braucht das richtige Modell
  { const T=resTech2();
    if(T&&!hat("atelier")) return {t:`<b>${T.n}${TX.isn_t_moving_for}`,
      go:()=>guide({tower:()=>[0,W.floors[0].slots.findIndex(x=>!x)]},TX.a_studio_fits_here)};
    if(T){ const f=resFehlt(T,U.resProg,UHREN)[0];
      if(f&&!U.open[f.m]) return {t:`<b>${T.n}${TX.needs_3}${f.r} ${f.n}${TX.that_model_isn_t}`, go:null};
      if(f&&!W.floors.some(F=>F.slots.some(m=>m&&m.t==="endm"&&m.model===f.m)))
        return {t:`<b>${T.n}${TX.still_needs}${f.r} ${f.n}${TX.your_final_assembly_is}`,
          go:()=>guide({tower:()=>findMW(W,m=>m.t==="endm"), opt:`[data-mo="${f.m}"]`, optT:`${TX.pick_2}${f.n}.`},`${TX.switch_this_final_assembly}${f.n}${TX.then_the_studio_gets}`)}; } }
  const lager=Object.values(U.fin).reduce((a,b)=>a+b,0);
  if(lager>8) return {t:`<b>${lager}${TX.watches_are_waiting_in}`, go:null};
  return null;
}
function guideCity(ziel,text){ $("sheet").innerHTML=""; if(!tutOn) tutI=TUT.length; tutOn=true;
  tutQ.push({id:"s"+Math.round(S.t*10), view:"stadt", city:()=>ziel, info:true, t:text}); }
function guideEl(el,text){ $("sheet").innerHTML=""; if(!tutOn) tutI=TUT.length; tutOn=true;
  tutQ.push({id:"s"+Math.round(S.t*10), view:"stadt", el, info:true, t:text}); }
function switchView(v){ view=v; if(v==="stadt") alarmWeg=0; if(v==="stadt"&&S&&S.alarmPause){ S.alarmPause=false; paused=false; setPauseUI(); } $("tTurm").classList.toggle("on",v==="turm"); $("tStadt").classList.toggle("on",v==="stadt");
  ansichtZeigen(); $("tip").classList.remove("auf");
  if(v==="stadt"){ hud(); size(); window.scrollTo(0,1e6); } else window.scrollTo(0,0); }   // die eigene Ecke der Stadt liegt unten
// Zeichen statt Wort: So passt der Tonknopf auch auf schmale Handys
function setPauseUI(){ $("pause").innerHTML=paused?`<svg width="14" height="16" viewBox="0 0 14 16"><path d="M1 1l12 7-12 7z" fill="currentColor"/></svg>`:`<svg width="14" height="16" viewBox="0 0 14 16"><path d="M1 1h4v14H1zM9 1h4v14H9z" fill="currentColor"/></svg>`;
  $("pause").setAttribute("aria-label",paused?TX.continue_2:"Pause"); $("pause").classList.toggle("on",paused); document.body.classList.toggle("paused",paused); if(!paused) pausenLeiste(false); }
function intro(){ paused=true;
  // Wer wiederkommt, spielt weiter. Kein Fenster mit "Neues Spiel" direkt daneben, das kostet sonst eine ganze Partie.
  if(hasSave()&&loadGame()){ $("overlay").innerHTML=""; paused=false; setPauseUI();
    if(S.k3){ k3Modus(true); if(!S.k3.seen.ankunft) k3Ankunft(); } return; }
  $("overlay").innerHTML=titelHtml();
  $("go").onclick=()=>{ zaehle("los"); $("overlay").innerHTML=""; paused=false; setPauseUI(); tutOn=true; tutI=0; }; }
