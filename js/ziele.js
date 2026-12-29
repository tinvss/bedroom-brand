// Der rote Faden: ein nächstes Ziel, das immer oben steht, und die Kurzerklärung "So geht's"
/* ================= Ziele ================= */
// Nach dem Tutorial stand niemand mehr da, der sagt, worauf man hinspielt. Jedes Ziel hat einen Lohn und ein "Zeig mir".
// ok liest nur den Spielstand, deshalb zählt auch, was in alten Ständen schon geschafft ist.
const zFreierPlatz=()=>{ const W=S.floors; for(let f=0;f<W.length;f++){ const i=W[f].slots.findIndex(x=>!x); if(i>=0) return [f,i]; } return null; };
const zFrei=()=>S.districts.find(d=>!d.shop&&d.nest===undefined&&d.n!=="Zuhause");
const zHuette=()=>S.nests.filter(n=>n.alive).sort((a,b)=>a.hp-b.hp)[0];
// Mit zu wenig Wachleuten ginge die erste Razzia sicher verloren. Dann kommt vorher noch ein Posten.
const zRazzia=()=>{ const los={view:"stadt", city:zHuette, opt:'[data-go="1"]', optT:TX.x_z_razzia_opt, preis:()=>200+S.razzias*100, ziel:TX.x_ziel_razzia, fertig:()=>S.squads.length>0};
  return razziaReicht(zHuette())?los:[{view:"stadt", t:TX.x_z_verstaerken, city:()=>erstesFeld(), opt:'[data-go="posten"]', optT:TX.build_a_guard_post, preis:postCost, ziel:TX.x_ziel_posten, fertig:()=>razziaReicht(zHuette())},los]; };
// Ohne Labor führt der Weg erst zu einem freien Platz. Läuft schon eine Forschung, reicht der Blick auf den Reiter.
const zForschen=()=>{ const wahl={view:"turm", el:()=>$("tForsch")}; if(S.curRes&&hasM("lab")) return Object.assign(wahl,{t:TX.x_z_forsch_lauf}); Object.assign(wahl,{opt:"[data-rs]", optT:TX.x_z_forsch_opt, t:TX.x_z_forsch_wahl, fertig:()=>!!S.curRes});
  return hasM("lab")?wahl:[{view:"turm", tower:()=>firstEmptyAfterAsm()||zFreierPlatz(), opt:'[data-b="lab"]', optT:TX.x_z_labor_opt, preis:()=>MACH.lab.cost, ziel:TX.x_ziel_labor, fertig:()=>hasM("lab")},wahl]; };
// Ein Modell bis aufs Band bringen: entwerfen, dann eine Montage darauf umstellen. Am liebsten eine, deren Modell doppelt läuft,
// sonst erst eine neue bauen. So geht dabei nie ein anderes Modell verloren.
const montagen=()=>S.floors.flatMap((F,f)=>F.slots.map((m,i)=>m&&m.t==="asm"?{f,i,k:m.model}:null).filter(Boolean));
const montageDoppelt=k=>{ const A=montagen(), d=A.find(a=>a.k!==k&&A.filter(b=>b.k===a.k).length>1); return d?[d.f,d.i]:null; };
const zModell=k=>{ const n=MODELS[k].n, d=montageDoppelt(k), zahl=montagen().length, W=[];
  if(!S.open[k]) W.push({view:"turm", el:()=>$("tSchuhe"), t:TX.x_z_entwurf(n), opt:`[data-un="${k}"]`, optT:TX.x_z_entwurf_opt(n), preis:()=>MODELS[k].unlock, ziel:TX.x_ziel_entwurf(n), fertig:()=>!!S.open[k]});
  if(!montagen().some(a=>a.k===k)){ if(!d) W.push({view:"turm", t:TX.x_z_montage(n), tower:()=>firstEmptyAfterAsm()||zFreierPlatz(), opt:'[data-b="asm"]', optT:TX.take_the_assembly, preis:()=>MACH.asm.cost, ziel:TX.x_ziel_montage, fertig:()=>montagen().length>zahl});
    W.push({view:"turm", t:TX.x_z_umstellen(n), tower:()=>d||montageDoppelt(k), opt:`[data-mo="${k}"]`, optT:TX.pick_2+n+".", fertig:()=>montagen().some(a=>a.k===k)}); }
  return W; };
// Die erste Uhr: ins neue Haus wechseln, dann Maschine für Maschine
const zUhr=()=>{ const t=uhrFehlt(), haus={view:"turm", el:()=>document.querySelector('[data-haus="uhren"]')||$("haeuser"), fertig:()=>S.haus==="uhren"};
  return !t?{view:"turm", el:()=>$("haeuser")}:[haus,Object.assign(uhrSchritt(t),{t:TX.x_reihe_hier(MACH2[t].n), fertig:()=>uhrFehlt()!==t})]; };
// Zur Fashion Week gehören alle drei Modelle. Erst wenn jedes vom Band läuft, geht es zum Start.
const zMode=()=>{ const fehlt=Object.keys(FW_NEED).find(k=>!S.open[k]||!montagen().some(a=>a.k===k)); return fehlt?zModell(fehlt):{view:"stadt", el:()=>zKarte("tStadt")}; };
const ZIELE=[
 {id:"werkstatt", lohn:50,  ok:()=>S.factory, st:()=>[S.sold,FACTORY_AT], an:()=>({view:"turm", el:()=>$("sew")||$("ziel")})},
 {id:"kette",     lohn:80,  ok:()=>hasM("cut")&&hasM("press")&&hasM("asm"), st:()=>[["cut","press","asm"].filter(hasM).length,3], an:()=>({view:"turm", tower:zFreierPlatz})},
 {id:"posten",    lohn:80,  ok:()=>S.posts.length>=1, an:()=>({view:"stadt", city:()=>erstesFeld(), opt:'[data-go="posten"]', optT:TX.build_a_guard_post, preis:postCost, ziel:TX.x_ziel_posten})},
 {id:"etage",     lohn:150, ok:()=>S.floors.length>=2, st:()=>[Math.min(S.money,FLOOR_COST[1]),FLOOR_COST[1]], an:()=>({view:"turm", dach:true, preis:()=>FLOOR_COST[S.floors.length]||0, ziel:TX.x_ziel_etage})},
 {id:"laden",     lohn:200, ok:()=>S.districts.filter(d=>d.shop).length>=2, an:()=>({view:"stadt", city:zFrei, opt:'[data-go="1"]', optT:TX.x_z_laden_opt, preis:ladenPreis, ziel:TX.x_ziel_laden})},
 {id:"court",     lohn:200, ok:()=>S.open.court, an:()=>({view:"turm", el:()=>$("tSchuhe"), opt:'[data-un="court"]', optT:TX.x_z_court_opt, preis:()=>MODELS.court.unlock, ziel:TX.x_ziel_court})},
 {id:"versteck",  lohn:300, ok:()=>S.cleared>=1, an:zRazzia},
 {id:"etage3",    lohn:300, ok:()=>S.floors.length>=3, st:()=>[S.floors.length,3], an:()=>({view:"turm", dach:true, preis:()=>FLOOR_COST[S.floors.length]||0, ziel:TX.x_ziel_etage})},
 {id:"forschung", lohn:400, ok:()=>resFertig()>=1, an:zForschen},
 {id:"fuenf",     lohn:800, ok:()=>fwOffen()||!!S.fw||S.exited, st:()=>[Math.min(5,resFertig()),5], an:zForschen},
 {id:"modewoche", lohn:1500,ok:()=>S.exited||!!(S.fw&&S.fw.state==="won"), an:zMode},
 {id:"manufaktur",lohn:2000,ok:()=>!!S.uhr, an:()=>S.exited&&$("region").innerHTML?{view:"stadt", el:()=>$("region"), opt:"[data-gr]", optT:TX.x_z_grund_opt, fertig:()=>!!S.uhr}:{view:"stadt", zone:true}},
 {id:"uhr",       lohn:3000,ok:()=>!!S.uhr&&boutiquen().some(b=>b.verkauft>=1), an:zUhr},
 {id:"meister",   lohn:0,   ok:()=>!!S.meisterFertig, an:()=>({view:"stadt", el:()=>zKarte("tForsch")})}];
// Die Karte über der Stadt ist manchmal leer (Pause nach einer verlorenen Fashion Week, Forschung fehlt noch).
const zKarte=sonst=>$("region").innerHTML?$("region"):$(sonst);
const zStand=()=>S.ziele=S.ziele||{da:{},geholt:{}};
const zDran=()=>{ const E=zStand(); return ZIELE.find(z=>E.da[z.id]&&!E.geholt[z.id]&&z.lohn)||ZIELE.find(z=>!E.da[z.id]); };
function zPruefe(){ const E=zStand(); for(const z of ZIELE) if(!E.da[z.id]&&z.ok()) E.da[z.id]=true; }
function zHolen(){ const E=zStand(), z=zDran(); if(!z||!E.da[z.id]) return false; E.geholt[z.id]=true; S.money+=z.lohn; S.earned+=z.lohn; return true; }
function zieleZeigen(){ zPruefe(); const el=$("ziel"), z=zDran(); let h="";
  if(z){ const da=!!zStand().da[z.id], st=!da&&z.st?z.st():null;
    h=`<button class="${da?"da":""}"><i>${da?ZEICHEN.haken:ZEICHEN.ziel}</i><span><b>${TX.x_z[z.id][0]}</b></span><em>${da?`<q>${TX.k3_et_holen} </q>+${zahl(z.lohn)}`:st?`${zahl(st[0])}/${zahl(st[1])}`:"›"}</em>${st?`<s style="width:${Math.min(100,st[0]/st[1]*100)}%"></s>`:""}</button>`; }
  // Sind alle Ziele geschafft, stehen hier die Aufgaben von heute
  else if(heuteAn()&&!S.k3){ const n=S.heute.a.filter(a=>a.da).length; h=`<button data-tag="1"><i>${S.heute.fertig?ZEICHEN.haken:ZEICHEN.ziel}</i><span><b>${TX.x_tag_titel}</b></span><em>${n}/${S.heute.a.length}</em></button>`; }
  if(el.dataset.h===h) return; el.dataset.h=h; el.innerHTML=h;
  const b=el.querySelector("button"); if(b) b.onclick=()=>{ if(b.dataset.tag) heuteSheet(); else if(b.classList.contains("da")){ if(zHolen()){ KLANG.feier(); brumm([20,40,20]); hud(); } } else zielSheet(); }; }
// Ein Ziel: was, warum, und ein Knopf, der hinführt
function zielSheet(){ const z=zDran(); if(!z) return; reopen=null; if(tutOn&&!tutQ.length&&TUT[tutI]&&TUT[tutI].last) tutI=TUT.length;   // der letzte Schritt sagt: tipp hier drauf
  const n=ZIELE.indexOf(z), tut=tutOn&&tutI<TUT.length;
  openSheet(`<h3 data-still="1">${TX.x_z[z.id][0]}</h3><p>${TX.x_z[z.id][1]}</p>${z.lohn?`<p><b>${TX.x_z_lohn} +${zahl(z.lohn)}</b></p>`:""}
    ${tut?`<p>${TX.x_z_tut}</p>`:`<div class="opt haupt" data-zeig="1"><div><b>${TX.k3_zeig}</b></div><em>›</em></div>`}
    <div class="zweg">${ZIELE.map((x,i)=>`<i class="${i<n||zStand().da[x.id]?"an":i===n?"dran":""}"></i>`).join("")}</div><p class="zzahl">${TX.x_z_von(n+1,ZIELE.length)}</p>
    ${heuteAn()?heuteOpt():""}<div class="opt" data-gehts="1"><div><b>${TX.x_geht_titel}</b><span>${TX.x_geht_s}</span></div><em>›</em></div>`,()=>{
    document.querySelector("[data-gehts]").onclick=gehtsSheet; heuteKnopf();
    const b=document.querySelector("[data-zeig]"); if(b) b.onclick=()=>zielZeig(z); }); }
function zielZeig(z){ $("sheet").innerHTML=""; reopen=null; if(paused&&!$("overlay").innerHTML){ paused=false; setPauseUI(); }
  // Steht die Uhrenkette, weiß der Melder am besten, was der ersten Uhr noch fehlt
  if(z.id==="uhr"&&!uhrFehlt()){ S.haus="uhren"; const s=stockungUhren(); if(s&&s.go){ s.go(); return; } }
  // Wie im Tutorial: bis zum richtigen Knopf, und wer noch sparen muss, sieht das statt eines Rings
  const wege=[].concat(z.an()); if(wege[0].view==="turm"&&z.id!=="uhr"&&S.haus==="uhren") S.haus="sohle";
  if(!tutOn) tutI=TUT.length; tutOn=true; switchView(wege[0].view);
  tutQ=wege.map((a,i)=>Object.assign({id:"z"+Math.round(S.t*10)+i, info:true, t:TX.x_z[z.id][1]},a.dach?{...a,tw:()=>({x:140,y:4,w:220,h:46})}:a,{done:()=>!!zStand().da[z.id]||!!(a.fertig&&a.fertig())})); }   // geschafft heißt weg, auch ohne "Weiter"
// Der Kreislauf des Spiels auf einen Blick, jederzeit über Pause oder das Ziel zu finden
const GEHTS_BILD={
 nadel:`<circle cx="0" cy="0" r="15" fill="#E0472B"/><path d="M-7 7L6-6" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/><circle cx="6.5" cy="-6.5" r="2.4" fill="none" stroke="#fff" stroke-width="1.6"/><path d="M-7 7c-3-5 3-6 1-10" fill="none" stroke="#FFD9A0" stroke-width="1.6"/>`,
 wagen:`<circle cx="0" cy="0" r="15" fill="#2A55B5"/><path d="M-9-5H2V4H-9zM2-2h4l3 3v3H2z" fill="#fff"/><circle cx="-5" cy="5.5" r="2.2" fill="#1E1D1B"/><circle cx="5" cy="5.5" r="2.2" fill="#1E1D1B"/>`,
 laden:`<circle cx="0" cy="0" r="15" fill="#1F6B4F"/><path d="M-8-1H8V8H-8z" fill="#fff"/><path d="M-9-7H9l1 6H-10z" fill="#E9B03A"/><path d="M-2 2h4v6h-4z" fill="#1F7A55"/>`,
 turm:`<circle cx="0" cy="0" r="15" fill="#1E7F86"/><path d="M-6-4H6V9H-6z" fill="#fff"/><path d="M-8-4L0-10 8-4z" fill="#E9B03A"/><path d="M-3-1h2v3h-2zM1-1h2v3H1zM-3 4h2v3h-2zM1 4h2v3H1z" fill="#1E7F86"/>`,
 schild:`<circle cx="0" cy="0" r="15" fill="#B8432F"/><path d="M0-9l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10v-5z" fill="#fff"/><path d="M-3 0l2.4 2.4L3.6-2" fill="none" stroke="#B8432F" stroke-width="2"/>`};
const gBild=(k,w)=>`<svg viewBox="-16 -16 32 32" width="${w||38}" height="${w||38}" style="flex:none">${GEHTS_BILD[k]}</svg>`;
function gehtsSheet(){ reopen=null; openSheet(`<h3 data-still="1">${TX.x_geht_titel}</h3>`+["wagen","nadel","laden","turm","schild"].map(k=>`<div class="gz">${gBild(k)}<div><b>${TX.x_geht[k][0]}</b><span>${TX.x_geht[k][1]}</span></div></div>`).join("")+tutNeuOpt(), tutNeuKnopf); }

/* ================= Titelbild ================= */
// Der erste Eindruck ist das Produkt selbst: ein Runner auf seinem Karton, mit Etikett wie im Laden.
function titelBild(M,m){ m=m||"runner"; const B=m==="runner"?M:schuhToene[m]||{}; const strich=[3,1,2,1,1,3,1,2,2,1,3,1,1,2,1,3,2,1]; let x=0, code=""; strich.forEach((b,i)=>{ if(i%2===0) code+=`<rect x="${x}" width="${b}" height="20"/>`; x+=b+.6; });
  // Im Studio steht der eigene Name auf dem Karton. Ist der Schuh blau oder grün, wird der Karton rot.
  const K=M&&["#2A55B5","#1F6B4F","#58B8AE"].includes(B.f)?["#D9482F","#A93419","#E5593F","#BF3D22"]:["#2A55B5","#1D3D86","#2F5EC6","#2449A0"], name=M?(M.name.trim()||"Sohle").toUpperCase():"";
  const vorn=M?`<text y="16" font-size="${Math.min(24,128/(name.length*.86)).toFixed(1)}">${name}</text>`:`<text>BEDROOM</text><text y="19">BRAND</text>`;
  return `<svg viewBox="0 -18 400 318" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
  <path d="M52 172H348V300H52z" fill="${K[0]}"/><path d="M52 172H348V186H52z" fill="${K[1]}"/><path d="M42 142H358V174H42z" fill="${K[2]}"/><path d="M42 168H358V174H42z" fill="${K[3]}"/>
  <g transform="translate(212 204)"><rect width="118" height="74" fill="#FBF8F1"/><text x="9" y="19" font-size="${m==="hightop"?11.4:13}" font-weight="800" style="font-stretch:118%" fill="#1E1D1B">${MODELS[m].n.toUpperCase()}</text><text x="9" y="32" font-size="8.500" font-weight="600" fill="#655F54">No. 00${1+Object.keys(MODELS).indexOf(m)}</text><g transform="translate(9 45)" fill="#1E1D1B">${code}</g><rect x="84" y="9" width="25" height="25" fill="#E0472B"/><text x="96.500" y="26.500" text-anchor="middle" font-size="14" font-weight="800" fill="#fff">42</text>${M?`<g transform="translate(96.500 53)">${logoG(11,"#1E1D1B")}</g>`:`<g transform="translate(72 40) scale(.17)" color="#1E1D1B"><path fill="currentColor" d="${SCHUH_UMRISS}"/></g>`}</g>
  <g transform="translate(72 236)" fill="#F4EDE0" font-weight="800" style="font-stretch:125%" font-size="18" letter-spacing="-.7">${vorn}</g>
  <g transform="${m==="hightop"?"translate(51 -25) scale(1.15)":"translate(20 -57) scale(1.36)"}"><path d="M30 148H224L214 151H40z" fill="${K[1]}"/>${schuhG(m,0,true)}</g></svg>`; }
function titelHtml(){ return `<div class="titel"><h1>Bedroom<br>Brand</h1>${titelBild()}<div class="tt"><div class="ti"><p>${TX.x_t_satz}</p>
  <ol>${TX.x_t_schritt.map(s=>`<li>${s}</li>`).join("")}</ol>
  <button id="go">${TX.x_t_los}</button><a href="${TX.x_t_sprache[1]}">${TX.x_t_sprache[0]}</a></div></div></div>`; }
