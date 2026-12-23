// Der rote Faden: ein nächstes Ziel, das immer oben steht, und die Kurzerklärung "So geht's"
/* ================= Ziele ================= */
// Nach dem Tutorial stand niemand mehr da, der sagt, worauf man hinspielt. Jedes Ziel hat einen Lohn und ein "Zeig mir".
// ok liest nur den Spielstand, deshalb zählt auch, was in alten Ständen schon geschafft ist.
const zFreierPlatz=()=>{ const W=S.floors; for(let f=0;f<W.length;f++){ const i=W[f].slots.findIndex(x=>!x); if(i>=0) return [f,i]; } return null; };
const zFrei=()=>S.districts.find(d=>!d.shop&&d.nest===undefined&&d.n!=="Zuhause");
const ZIELE=[
 {id:"werkstatt", lohn:50,  ok:()=>S.factory, st:()=>[S.sold,FACTORY_AT], an:()=>({view:"turm", el:()=>$("sew")||$("ziel")})},
 {id:"kette",     lohn:80,  ok:()=>hasM("cut")&&hasM("press")&&hasM("asm"), st:()=>[["cut","press","asm"].filter(hasM).length,3], an:()=>({view:"turm", tower:zFreierPlatz})},
 {id:"posten",    lohn:80,  ok:()=>S.posts.length>=1, an:()=>({view:"stadt", city:()=>({x:5.5,y:10.5})})},
 {id:"etage",     lohn:150, ok:()=>S.floors.length>=2, st:()=>[Math.min(S.money,FLOOR_COST[1]),FLOOR_COST[1]], an:()=>({view:"turm", dach:true})},
 {id:"laden",     lohn:200, ok:()=>S.districts.filter(d=>d.shop).length>=2, an:()=>({view:"stadt", city:zFrei})},
 {id:"court",     lohn:200, ok:()=>S.open.court, an:()=>({view:"turm", el:()=>$("tSchuhe"), opt:'[data-un="court"]', optT:TX.x_z_court_opt})},
 {id:"versteck",  lohn:300, ok:()=>S.cleared>=1, an:()=>({view:"stadt", city:()=>S.nests.find(n=>n.alive)})},
 {id:"etage3",    lohn:300, ok:()=>S.floors.length>=3, st:()=>[S.floors.length,3], an:()=>({view:"turm", dach:true})},
 {id:"forschung", lohn:400, ok:()=>resFertig()>=1, an:()=>({view:"turm", el:()=>$("tForsch")})},
 {id:"fuenf",     lohn:800, ok:()=>fwOffen()||!!S.fw||S.exited, st:()=>[Math.min(5,resFertig()),5], an:()=>({view:"turm", el:()=>$("tForsch")})},
 {id:"modewoche", lohn:1500,ok:()=>S.exited||!!(S.fw&&S.fw.state==="won"), an:()=>({view:"stadt", el:()=>zKarte("tStadt")})},
 {id:"manufaktur",lohn:2000,ok:()=>!!S.uhr, an:()=>({view:"stadt", zone:true})},
 {id:"uhr",       lohn:3000,ok:()=>!!S.uhr&&boutiquen().some(b=>b.verkauft>=1), an:()=>({view:"turm", el:()=>$("haeuser")})},
 {id:"meister",   lohn:0,   ok:()=>!!S.meisterFertig, an:()=>({view:"stadt", el:()=>zKarte("tForsch")})}];
// Die Karte über der Stadt ist manchmal leer (Pause nach einer verlorenen Fashion Week, Forschung fehlt noch).
const zKarte=sonst=>$("region").innerHTML?$("region"):$(sonst);
const zStand=()=>S.ziele=S.ziele||{da:{},geholt:{}};
const zDran=()=>{ const E=zStand(); return ZIELE.find(z=>E.da[z.id]&&!E.geholt[z.id]&&z.lohn)||ZIELE.find(z=>!E.da[z.id]); };
function zPruefe(){ const E=zStand(); for(const z of ZIELE) if(!E.da[z.id]&&z.ok()) E.da[z.id]=true; }
function zHolen(){ const E=zStand(), z=zDran(); if(!z||!E.da[z.id]) return false; E.geholt[z.id]=true; S.money+=z.lohn; S.earned+=z.lohn; return true; }
function zieleZeigen(){ zPruefe(); const el=$("ziel"), z=zDran(); let h="";
  if(z){ const da=!!zStand().da[z.id], st=!da&&z.st?z.st():null;
    h=`<button class="${da?"da":""}"><i>${da?"✓":"★"}</i><span><b>${TX.x_z[z.id][0]}</b></span><em>${da?`<q>${TX.k3_et_holen} </q>+${zahl(z.lohn)}`:st?`${zahl(st[0])}/${zahl(st[1])}`:"›"}</em>${st?`<s style="width:${Math.min(100,st[0]/st[1]*100)}%"></s>`:""}</button>`; }
  // Sind alle Ziele geschafft, stehen hier die Aufgaben von heute
  else if(heuteAn()&&!S.k3){ const n=S.heute.a.filter(a=>a.da).length; h=`<button data-tag="1"><i>${S.heute.fertig?"✓":"★"}</i><span><b>${TX.x_tag_titel}</b></span><em>${n}/${S.heute.a.length}</em></button>`; }
  if(el.dataset.h===h) return; el.dataset.h=h; el.innerHTML=h;
  const b=el.querySelector("button"); if(b) b.onclick=()=>{ if(b.dataset.tag) heuteSheet(); else if(b.classList.contains("da")){ if(zHolen()){ KLANG.feier(); brumm([20,40,20]); hud(); } } else zielSheet(); }; }
// Ein Ziel: was, warum, und ein Knopf, der hinführt
function zielSheet(){ const z=zDran(); if(!z) return; reopen=null; const n=ZIELE.indexOf(z), tut=tutOn&&tutI<TUT.length;
  openSheet(`<h3 data-still="1">${TX.x_z[z.id][0]}</h3><p>${TX.x_z[z.id][1]}</p>${z.lohn?`<p><b>${TX.x_z_lohn} +${zahl(z.lohn)}</b></p>`:""}
    ${tut?`<p>${TX.x_z_tut}</p>`:`<div class="opt haupt" data-zeig="1"><div><b>${TX.k3_zeig}</b></div><em>›</em></div>`}
    <div class="zweg">${ZIELE.map((x,i)=>`<i class="${i<n||zStand().da[x.id]?"an":i===n?"dran":""}"></i>`).join("")}</div><p class="zzahl">${TX.x_z_von(n+1,ZIELE.length)}</p>
    ${heuteAn()?heuteOpt():""}<div class="opt" data-gehts="1"><div><b>${TX.x_geht_titel}</b><span>${TX.x_geht_s}</span></div><em>›</em></div>`,()=>{
    document.querySelector("[data-gehts]").onclick=gehtsSheet; heuteKnopf();
    const b=document.querySelector("[data-zeig]"); if(b) b.onclick=()=>zielZeig(z); }); }
function zielZeig(z){ $("sheet").innerHTML=""; reopen=null; if(paused&&!$("overlay").innerHTML){ paused=false; setPauseUI(); }
  const a=z.an(); if(a.view==="turm"&&z.id!=="uhr"&&S.haus==="uhren") S.haus="sohle";
  if(!tutOn) tutI=TUT.length; tutOn=true; switchView(a.view);
  const ziel=a.dach?{tw:()=>({x:140,y:4,w:220,h:46})}:a;
  tutQ=[Object.assign({id:"z"+Math.round(S.t*10), info:true, t:TX.x_z[z.id][1]},ziel)]; }
// Der Kreislauf des Spiels auf einen Blick, jederzeit über Pause oder das Ziel zu finden
const GEHTS_BILD={
 nadel:`<circle cx="0" cy="0" r="15" fill="#E4572E"/><path d="M-7 7L6-6" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/><circle cx="6.5" cy="-6.5" r="2.4" fill="none" stroke="#fff" stroke-width="1.6"/><path d="M-7 7c-3-5 3-6 1-10" fill="none" stroke="#FFD9A0" stroke-width="1.6"/>`,
 wagen:`<circle cx="0" cy="0" r="15" fill="#2E6FE4"/><path d="M-9-5H2V4H-9zM2-2h4l3 3v3H2z" fill="#fff"/><circle cx="-5" cy="5.5" r="2.2" fill="#1B1A17"/><circle cx="5" cy="5.5" r="2.2" fill="#1B1A17"/>`,
 laden:`<circle cx="0" cy="0" r="15" fill="#1F9E6E"/><path d="M-8-1H8V8H-8z" fill="#fff"/><path d="M-9-7H9l1 6H-10z" fill="#F2B441"/><path d="M-2 2h4v6h-4z" fill="#1F7A55"/>`,
 turm:`<circle cx="0" cy="0" r="15" fill="#7B5BC0"/><path d="M-6-4H6V9H-6z" fill="#fff"/><path d="M-8-4L0-10 8-4z" fill="#F2B441"/><path d="M-3-1h2v3h-2zM1-1h2v3H1zM-3 4h2v3h-2zM1 4h2v3H1z" fill="#7B5BC0"/>`,
 schild:`<circle cx="0" cy="0" r="15" fill="#B8432F"/><path d="M0-9l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10v-5z" fill="#fff"/><path d="M-3 0l2.4 2.4L3.6-2" fill="none" stroke="#B8432F" stroke-width="2"/>`};
const gBild=(k,w)=>`<svg viewBox="-16 -16 32 32" width="${w||38}" height="${w||38}" style="flex:none">${GEHTS_BILD[k]}</svg>`;
function gehtsSheet(){ reopen=null; openSheet(`<h3 data-still="1">${TX.x_geht_titel}</h3>`+["wagen","nadel","laden","turm","schild"].map(k=>`<div class="gz">${gBild(k)}<div><b>${TX.x_geht[k][0]}</b><span>${TX.x_geht[k][1]}</span></div></div>`).join("")); }

/* ================= Titelbild ================= */
// Vorher begann das Spiel mit zwei Absätzen Text. Ein Bild sagt schneller, wohin die Reise geht: vom Zimmer zur Skyline.
function titelBild(){ let s="", r=7; const z=()=>(r=(r*16807)%2147483647)/2147483647;
  for(let i=0;i<34;i++) s+=`<circle cx="${(z()*400).toFixed(0)}" cy="${(z()*150).toFixed(0)}" r="${(0.6+z()).toFixed(1)}" fill="#fff" opacity="${(0.3+z()*0.6).toFixed(2)}"/>`;
  s+=`<circle cx="232" cy="58" r="46" fill="#FFE9B8" opacity=".12"/><path d="M240 34a25 25 0 1 0 14 42 29 29 0 0 1-14-42z" fill="#FFE9B8"/>`;
  const haus=(x,w,h,f,licht)=>{ s+=`<rect x="${x}" y="${300-h}" width="${w}" height="${h}" fill="${f}"/>`; for(let yy=312-h;yy<286;yy+=14) for(let xx=x+6;xx<x+w-7;xx+=11) if(z()<licht) s+=`<rect x="${xx}" y="${yy}" width="5" height="7" fill="#FFD27A" opacity="${(0.45+z()*0.5).toFixed(2)}"/>`; };
  [[0,44,92],[40,36,132],[74,48,78],[258,40,120],[296,52,176],[346,34,140],[376,30,98]].forEach(([x,w,h])=>haus(x,w,h,"#463A72",0.25));
  [[282,46,206],[330,40,150]].forEach(([x,w,h])=>haus(x,w,h,"#2B2450",0.55));
  s+=`<rect x="296" y="82" width="18" height="14" rx="2" fill="#E4572E"/><path d="M299 92c0-3 1-5 3-6l3 2 5 2v3h-11z" fill="#fff"/><path d="M305 94V72" stroke="#2B2450" stroke-width="2"/>`;
  // Das Haus mit dem offenen Kinderzimmer
  s+=`<rect x="0" y="296" width="400" height="44" fill="#211B3D"/><g transform="translate(12 0)"><rect x="196" y="116" width="18" height="40" rx="2" fill="#8F4634"/><rect x="192" y="112" width="26" height="8" rx="2" fill="#A9573F"/><g class="ra"><circle cx="207" cy="100" r="6"/><circle cx="212" cy="86" r="8"/><circle cx="206" cy="70" r="10"/></g><path d="M50 178L142 116q8-5 16 0L250 178z" fill="#C8513B"/><path d="M50 178L142 116q8-5 8-3v65z" fill="#D96A50"/><path d="M92 158q7 7 14 0t14 0 14 0 14 0 14 0 14 0 14 0 14 0M118 140q7 7 14 0t14 0 14 0 14 0" stroke="#9E3A28" stroke-width="2" fill="none" opacity=".55"/><rect x="46" y="172" width="208" height="8" rx="4" fill="#9E3A28"/><rect x="66" y="176" width="168" height="122" fill="#F3DFC0"/>
   <rect x="66" y="176" width="168" height="122" fill="url(#tl)"/><rect x="66" y="288" width="168" height="10" fill="#9A6B42"/>
   <rect x="82" y="192" width="38" height="34" rx="3" fill="#4A6FA5"/><path d="M101 192v34M82 209h38" stroke="#FBF8F2" stroke-width="3"/><rect x="82" y="192" width="38" height="34" rx="3" fill="none" stroke="#FBF8F2" stroke-width="3"/>
   <rect x="186" y="190" width="32" height="38" rx="2" fill="#E4572E"/><path d="M190 216c0-5 2-10 6-11l5 4c4 1 8 2 11 4v5h-22z" fill="#fff"/>
   <rect x="110" y="256" width="86" height="7" rx="2" fill="#8A5A35"/><path d="M116 263v25M190 263v25" stroke="#8A5A35" stroke-width="5"/>
   <g class="tk"><rect x="137" y="232" width="24" height="30" rx="9" fill="#E4572E"/><circle cx="149" cy="222" r="11" fill="#E8C4A0"/><path d="M138 221a11 11 0 0 1 22 0c-5-4-9-3-22 0z" fill="#3A2A1E"/><path d="M157 243l15 9" stroke="#E4572E" stroke-width="7" stroke-linecap="round"/></g>
   <path d="M166 256c0-6 3-13 8-14l6 4c5 2 9 3 13 6v4z" fill="#2E6FE4"/><rect x="165" y="254" width="29" height="4" rx="2" fill="#fff"/>
   <rect x="72" y="270" width="24" height="18" rx="2" fill="#C98A1B"/><rect x="72" y="270" width="24" height="6" fill="#E8B429"/><rect x="206" y="266" width="22" height="22" rx="2" fill="#2E6FE4"/><rect x="206" y="266" width="22" height="7" fill="#7FA8F2"/><path d="M66 184q21 14 42 0t42 0 42 0 42 0" stroke="#8A5A35" stroke-width="1.5" fill="none"/>${[78,97,118,139,161,182,203,222].map((x,i)=>`<circle class="tl" style="animation-delay:${i*0.3}s" cx="${x}" cy="${i%2?189:191}" r="3.4" fill="${["#FFD25A","#E4572E","#7FC8F8","#8FE0B0"][i%4]}"/>`).join("")}</g><path d="M78 298h168l40 42H46z" fill="#FFD27A" opacity=".16"/>`;
  return `<svg viewBox="0 0 400 340" preserveAspectRatio="xMidYMax slice"><defs><linearGradient id="th" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2C2452"/><stop offset=".55" stop-color="#6B4A86"/><stop offset="1" stop-color="#F08A5D"/></linearGradient><radialGradient id="tl" cx=".5" cy=".1" r=".9"><stop offset="0" stop-color="#FFE7A8" stop-opacity=".9"/><stop offset="1" stop-color="#FFE7A8" stop-opacity="0"/></radialGradient></defs><rect width="400" height="340" fill="url(#th)"/>${s}</svg>`; }
function titelHtml(){ return `<div class="titel">${titelBild()}<div class="tt"><h1>Bedroom Brand</h1><p>${TX.x_t_satz}</p>
  <div class="tw">${["nadel","laden","turm"].map((k,i)=>`${i?`<b>›</b>`:""}<div>${gBild(k,46)}<span>${TX.x_t_schritt[i]}</span></div>`).join("")}</div>
  <button id="go">${TX.x_t_los}</button><a href="${TX.x_t_sprache[1]}">${TX.x_t_sprache[0]}</a></div></div>`; }
