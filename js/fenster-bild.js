// Bilder in den Fenstern: Maschinen, Teile und der Weg "das rein, das raus"
/* Ein Fenster soll man ansehen und verstehen, nicht lesen. Deshalb stehen hier dieselben
   Zeichnungen wie im Turm, und statt "Leder rein, Schaft raus" zwei Bilder mit Pfeil. */
const bildVorrat={};
function alsBild(schluessel,w,h,zeichne,cls){
  if(!bildVorrat[schluessel]){ const k=document.createElement("canvas"); k.width=w*3; k.height=h*3; const c=k.getContext("2d"); c.scale(3,3); zeichne(c); bildVorrat[schluessel]=k.toDataURL(); }
  return `<img class="${cls}" src="${bildVorrat[schluessel]}" alt="" width="${w}" height="${h}">`; }
const maschBild=(t,modell)=>{ const uhr=!!MACH2[t], m={t,model:modell||(uhr?"klassik":"runner"),busy:false};
  return alsBild("m"+t+m.model,58,70,c=>{ c.translate(29,66); maschine(c,m,{models:uhr?UHREN:MODELS},0); },"mb"); };
const teilBild=(k,n)=>`<i class="tb">${n>1?`<b>${n}</b>`:""}${k==="muster"
  ?`<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="#1E7F86" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${NAVBILD.forschung}</svg>`
  :alsBild("t"+k,30,24,c=>{ c.translate(15,13); c.scale(1.1,1.1); cItem(c,k,0,0); },"tb1")}</i>`;
// Was eine Maschine nimmt und was sie daraus macht
function flussVon(t,modell){ const uhr=!!MACH2[t], M=(uhr?MACH2:MACH)[t], X=uhr?UHREN:MODELS, mo=modell||(uhr?"klassik":"runner");
  if(M.gross) return "";
  const rein=M.need==="modell"?X[mo].need:M.need.fertig?{[mo]:1}:M.need, raus=M.out==="modell"?mo:M.out==="siegel"?mo+"_s":M.out||"muster";
  return `<span class="fluss">${Object.entries(rein).map(([k,n])=>teilBild(k,n)).join("")}<u>›</u>${teilBild(raus)}</span>`; }
// Welche Maschine der Fabrik als Nächstes fehlt, damit überhaupt etwas herauskommt
function fehltNoch(W){ const da=t=>W.floors.some(F=>F.slots.some(m=>m&&m.t===t));
  return (W.name==="uhren"?["giess","ofen","fein","werk","endm"]:S.factory?["cut","press","asm","equip"]:["bench"]).find(t=>!da(t)); }
