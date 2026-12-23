// Turm zeichnen (Canvas) und Symbole
/* ================= Zeichnen: Turm ================= */
function shoe(x,y,col,sc,high){ sc=sc||1;
  const body=high?`<path d="M-12 3c0-6 1-14 4-16h6l1 7c3 1 7 2 10 4 2 1 3 2 3 3v2h-24z" fill="${col}"/>`:`<path d="M-12 3c0-4 2-9 6-10l5 3c3 1 7 2 10 4 2 1 3 2 3 3v1h-24z" fill="${col}"/>`;
  return `<g transform="translate(${x},${y}) scale(${sc})">${body}<path d="M-12 4h24v3h-24z" fill="#F4F1EA" stroke="#1B1A17" stroke-width=".6"/></g>`; }
// Leder als Fell mit vier Zipfeln, Gummi als Reifen, Metall als Barren: auch klein zu unterscheiden
const FELL="M-8 -6q3 2 5.500 .5h5q2.500 1.500 5.500 -.5q1.500 2 -.5 4v4q2 2 .5 4q-3 -2 -5.500 -.5h-5q-2.500 -1.500 -5.500 .5q-1.500 -2 .5 -4v-4q-2 -2 -.5 -4z", FELLP=new Path2D(FELL);
function itemSvg(k,x,y){
  if(k==="leder") return `<path transform="translate(${x},${y})" d="${FELL}" fill="#A5673B"/><path transform="translate(${x},${y})" d="M-5 -2.500q5 -2 10 0" fill="none" stroke="#D49A66" stroke-width="1.400" stroke-linecap="round"/>`;
  if(k==="gummi") return `<ellipse cx="${x}" cy="${y+1}" rx="9" ry="6" fill="#2B2B2F"/><ellipse cx="${x}" cy="${y-1}" rx="9" ry="5.500" fill="#4A4A52"/><ellipse cx="${x}" cy="${y-1}" rx="3.800" ry="2.200" fill="#1B1A17"/>`;
  if(k==="metall") return `<rect x="${x-7}" y="${y-4}" width="14" height="8" fill="var(--metall)"/>`;
  if(k==="sand") return `<path d="M${x-8} ${y+4}l8-9 8 9z" fill="#D8C08A"/>`;
  if(k==="band") return `<rect x="${x-9}" y="${y-3}" width="18" height="6" rx="2" fill="#8A5A35"/><path d="M${x} ${y-3}v6" stroke="#5E3C20" stroke-width="2"/>`;
  if(k==="schaft") return `<path d="M${x-8} ${y+4}c0-4 2-8 5-9l4 3c3 1 5 2 7 3v3z" fill="var(--schaft)"/>`;
  if(k==="sohle") return `<rect x="${x-10}" y="${y-2}" width="20" height="5" rx="2" fill="var(--sohle)" stroke="#1B1A17" stroke-width=".6"/>`;
  if(k.endsWith("_s")) return shoe(x,y,MODELS[k.slice(0,-2)].col,0.8,k==="hightop_s")+`<circle cx="${x+8}" cy="${y-8}" r="4.2" fill="#E8B429" stroke="#1B1A17" stroke-width=".7"/>`;
  if(k==="ausr") return `<circle cx="${x}" cy="${y}" r="6" fill="none" stroke="var(--ausr)" stroke-width="2.4"/><path d="M${x-6} ${y}h12M${x} ${y-6}v12" stroke="var(--ausr)" stroke-width="1.4"/>`;
  return shoe(x,y,MODELS[k].col,0.8,k==="hightop"); }
const ICON={bench:`<rect x="-9" y="-2" width="18" height="4" rx="1"/><path d="M-7 2v7M7 2v7"/><circle cx="0" cy="-7" r="3"/>`,
  cut:`<path d="M-7 -6l14 12M-7 6l14-12"/><circle cx="-8" cy="-7" r="3"/><circle cx="-8" cy="7" r="3"/>`,
  press:`<rect x="-8" y="-9" width="16" height="6" rx="1"/><path d="M0 -3v5"/><rect x="-9" y="3" width="18" height="5" rx="1"/>`,
  asm:`<circle cx="0" cy="0" r="7"/><path d="M0 -7v-3M0 7v3M-7 0h-3M7 0h3"/><circle cx="0" cy="0" r="2.4"/>`,
  lab:`<path d="M-3 -9h6M-2 -9v6l-6 11h16l-6-11v-6"/><path d="M-5 4h10"/>`,
  seal:`<circle cx="0" cy="-1" r="6.5"/><path d="M-3 -1l2 2 4-4"/><path d="M-4 5l-2 5 3-1 1 3 2-5M4 5l2 5-3-1-1 3-2-5"/>`,
  giess:`<path d="M-8 -6h16l-3 6h-10z"/><path d="M-3 0v6M3 0v6"/><path d="M-6 6h12v4h-12z"/>`,
  ofen:`<circle cx="0" cy="1" r="7"/><path d="M-4 -6l2 3M4 -6l-2 3M0 -8v3"/>`,
  fein:`<circle cx="0" cy="0" r="4.5"/><path d="M0 -4.5v-3M0 4.5v3M-4.5 0h-3M4.5 0h3M-3.2 -3.2l-2-2M3.2 3.2l2 2M3.2 -3.2l2-2M-3.2 3.2l-2 2"/>`,
  werk:`<circle cx="-3" cy="0" r="4"/><circle cx="4" cy="3" r="3"/><path d="M-3 -6v-2M4 7v2"/>`,
  endm:`<circle cx="0" cy="0" r="7"/><path d="M0 0v-4M0 0l3 2"/><path d="M-3 -8h6M-3 8h6"/>`,
  atelier:`<path d="M-7 8V-2l7-6 7 6v10"/><path d="M-7 8h14"/><circle cx="0" cy="2" r="2.6"/><path d="M-3 -3h6"/>`,
  zert:`<circle cx="0" cy="-1" r="6"/><path d="M-2.5 -1l2 2 3.5-3.5"/><path d="M-3 5l-2 5 3-1 1 3 2-5M3 5l2 5-3-1-1 3-2-5"/>`,
  werkstatt:`<path d="M-10 9h20"/><path d="M-9 3a9 9 0 0 1 18 0"/><circle cx="0" cy="4" r="3.6"/><path d="M0 4v-3"/>`,
  equip:`<circle cx="0" cy="0" r="8"/><path d="M-7 -4h14M-7 0h14M-7 4h14M-4 -7v14M0 -8v16M4 -7v14" stroke-width="1.2"/>`};
const machIcon=k=>{ const col=MACH2[k]?"#7B5BC0":k==="equip"?"#C98A1B":k==="seal"?"#B8860B":k==="lab"?"#7B5BC0":k==="bench"?"#2E6FE4":"#1B1A17";
  return `<svg viewBox="-12 -12 24 24" width="30" height="30" style="flex:none;background:var(--card);border:1px solid var(--line);border-radius:8px;padding:3px"><g stroke="${col}" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round">${ICON[k]}</g></svg>`; };

// Markierung um eine klemmende Stelle. Sie pulsiert, damit man sie auch beim Bauen sieht.
// Ein Stück Ware gleitet in genau einem Turmtakt von Platz zu Platz. Vorher zog es mit einer
// Feder nach: erst stand es kurz, dann rutschte es. Das war das Ruckeln, das man gesehen hat.
function gleite(it,tx,ty,dt){
  if(it.dx===undefined||Math.abs(it.dy-ty)>20){ it.dx=tx; it.dy=ty; it.zx=tx; it.zt=TURM_TAKT; }
  if(it.zx!==tx){ it.vx=it.dx; it.zx=tx; it.zt=0; }
  it.zt=Math.min(TURM_TAKT,(it.zt||0)+dt);
  it.dx = it.vx===undefined ? tx : it.vx+(tx-it.vx)*(it.zt/TURM_TAKT);
  it.dy=ty;
}
function melderRing(c,r){ if(!r) return; const p=1+Math.sin(animT*4)*0.06, w=r.w*p, h=r.h*p, x=r.x-(w-r.w)/2, y=r.y-(h-r.h)/2;
  c.save(); c.strokeStyle="#D6452E"; c.lineWidth=3.5; c.setLineDash([9,6]); c.lineDashOffset=-animT*14;
  c.beginPath(); c.roundRect(x-4,y-4,w+8,h+8,10); c.stroke();
  c.setLineDash([]); c.strokeStyle="rgba(214,69,46,.25)"; c.lineWidth=9; c.stroke(); c.restore(); }
/* ---------- Turm auf Leinwand ---------- */
const tcv=$("tc"), tctx=tcv&&tcv.getContext?tcv.getContext("2d"):null; let TS=1, TVX=0, TVY=0, TVH=800, TVW=null, TDPR=1, hits=[], lastDraw=0;
const FH=132, SLW=60, X0=40, VW=500, ROOF=70, BAND_Y=94, DURCH_Y=BAND_Y+20;   // Höhe der Etage, Arbeitsband und Durchgangsband ab Oberkante
function towerH(){ const W=aktivesWerk(), n=W.floors.length, nextH=S.factory&&etagenPreis(n)!==undefined?60:0; return ROOF+nextH+n*FH+kellerH()+6; }
// Die Leinwand füllt das ganze Bild. Das Haus steht über der unteren Leiste, darüber ist Himmel. Wird es höher als der Platz, scrollt die Seite.
function sizeTower(){ const w=tcv.clientWidth||360, u=untenFrei(); TDPR=Math.min(2,window.devicePixelRatio||1); TS=w/TVW;
  const hoch=towerH()*TS, h=Math.round(Math.max(innerHeight,obenFrei()+hoch+u)); TVH=h/TS; TVY=(h-u-hoch)/TS;
  if(Math.abs(tcv.height-h*TDPR)>2||tcv.width!==Math.round(w*TDPR)){ tcv.style.height=h+"px"; tcv.width=Math.round(w*TDPR); tcv.height=Math.round(h*TDPR); } }
const SHOE_LOW=new (typeof Path2D!=="undefined"?Path2D:Object)("M-12 3c0-4 2-9 6-10l5 3c3 1 7 2 10 4 2 1 3 2 3 3v1h-24z");
const SHOE_HIGH=new (typeof Path2D!=="undefined"?Path2D:Object)("M-12 3c0-6 1-14 4-16h6l1 7c3 1 7 2 10 4 2 1 3 2 3 3v2h-24z");
const SCHAFT=new (typeof Path2D!=="undefined"?Path2D:Object)("M-8 4c0-4 2-8 5-9l4 3c3 1 5 2 7 3v3z");
function cShoe(c,x,y,col,sc,high){ c.save(); c.translate(x,y); c.scale(sc,sc); c.fillStyle=col; c.fill(high?SHOE_HIGH:SHOE_LOW);
  c.fillStyle="#F4F1EA"; c.fillRect(-12,4,24,3); c.strokeStyle="#1B1A17"; c.lineWidth=.6; c.strokeRect(-12,4,24,3); c.restore(); }
function cItem(c,k,x,y){
  if(k==="leder"){ c.save(); c.translate(x,y); c.fillStyle="#A5673B"; c.fill(FELLP); c.strokeStyle="#D49A66"; c.lineWidth=1.4; c.beginPath(); c.moveTo(-5,-2.5); c.quadraticCurveTo(0,-4.5,5,-2.5); c.stroke(); c.restore(); return; }
  if(k==="gummi"){ for(const [f,rx,ry,dy] of [["#2B2B2F",9,6,1],["#4A4A52",9,5.5,-1],["#1B1A17",3.8,2.2,-1]]){ c.fillStyle=f; c.beginPath(); c.ellipse(x,y+dy,rx,ry,0,0,7); c.fill(); } return; }
  if(k==="metall"){ c.fillStyle="#6C7A89"; c.beginPath(); c.moveTo(x-9,y+5); c.lineTo(x-6,y-1); c.lineTo(x+6,y-1); c.lineTo(x+9,y+5); c.fill(); c.fillStyle="#A9B7C6"; c.beginPath(); c.moveTo(x-6,y-1); c.lineTo(x-4,y-5); c.lineTo(x+4,y-5); c.lineTo(x+6,y-1); c.fill(); return; }
  if(k==="schaft"){ c.save(); c.translate(x,y); c.fillStyle="#C9824A"; c.fill(SCHAFT); c.restore(); return; }
  if(k==="sohle"){ c.fillStyle="#EDEDED"; c.beginPath(); c.roundRect(x-10,y-2,20,5,2); c.fill(); c.strokeStyle="#1B1A17"; c.lineWidth=.6; c.stroke(); return; }
  if(k==="ausr"){ c.strokeStyle="#C98A1B"; c.lineWidth=2.2; c.beginPath(); c.arc(x,y,6,0,7); c.stroke(); c.lineWidth=1.2; c.beginPath(); c.moveTo(x-6,y); c.lineTo(x+6,y); c.moveTo(x,y-6); c.lineTo(x,y+6); c.stroke(); return; }
  // Kapitel 2
  if(k==="sand"){ c.fillStyle="#D8C08A"; c.beginPath(); c.moveTo(x-8,y+4); c.lineTo(x,y-5); c.lineTo(x+8,y+4); c.closePath(); c.fill(); return; }
  if(k==="band"){ c.fillStyle="#8A5A35"; c.beginPath(); c.roundRect(x-9,y-3,18,6,2); c.fill(); c.fillStyle="#6B4526"; c.fillRect(x-2,y-3,2,6); return; }
  if(k==="gehaeuse"){ c.strokeStyle="#6C7A89"; c.lineWidth=3; c.beginPath(); c.arc(x,y,6,0,7); c.stroke(); return; }
  if(k==="glas"){ c.fillStyle="rgba(157,183,196,.75)"; c.beginPath(); c.arc(x,y,6,0,7); c.fill(); c.strokeStyle="#FBF8F2"; c.lineWidth=1; c.beginPath(); c.arc(x-2,y-2,3,3.4,5.2); c.stroke(); return; }
  if(k==="zahnrad"){ c.fillStyle="#C98A1B"; c.beginPath(); c.arc(x,y,4,0,7); c.fill(); c.strokeStyle="#C98A1B"; c.lineWidth=1.6;
    for(let q=0;q<6;q++){ const a=q*Math.PI/3; c.beginPath(); c.moveTo(x+Math.cos(a)*4,y+Math.sin(a)*4); c.lineTo(x+Math.cos(a)*7,y+Math.sin(a)*7); c.stroke(); } return; }
  if(k==="uhrwerk"){ c.fillStyle="#B08A3A"; c.beginPath(); c.arc(x-2,y,4.5,0,7); c.fill(); c.fillStyle="#C98A1B"; c.beginPath(); c.arc(x+3,y+2,3,0,7); c.fill(); return; }
  if(UHREN[k]||UHREN[k.replace(/_s$/,"")]){ const u=k.replace(/_s$/,"");
    c.fillStyle="#8A5A35"; c.fillRect(x-2.5,y-9,5,18);
    c.fillStyle=UHREN[u].c2; c.beginPath(); c.arc(x,y,6.5,0,7); c.fill();
    c.fillStyle="#FBF8F2"; c.beginPath(); c.arc(x,y,4.5,0,7); c.fill();
    c.strokeStyle="#1B1A17"; c.lineWidth=1; c.beginPath(); c.moveTo(x,y); c.lineTo(x,y-3); c.moveTo(x,y); c.lineTo(x+2.5,y+1); c.stroke();
    if(k.endsWith("_s")){ c.fillStyle="#E8B429"; c.beginPath(); c.arc(x+7,y-7,3.6,0,7); c.fill(); } return; }
  const sealed=k.endsWith("_s"), m=sealed?k.slice(0,-2):k;
  cShoe(c,x,y,MODELS[m].c2,0.8,m==="hightop");
  if(sealed){ c.fillStyle="#E8B429"; c.beginPath(); c.arc(x+8,y-8,4.2,0,7); c.fill(); c.strokeStyle="#1B1A17"; c.lineWidth=.7; c.stroke(); }
}
function cIcon(c,t,x,y,col,busy){
  c.save(); c.translate(x,y); c.strokeStyle=col; c.fillStyle=col; c.lineWidth=2; c.lineCap="round"; c.lineJoin="round";
  const rot=busy?animT*4:0;
  if(t==="cut"){ c.rotate(busy?Math.sin(animT*10)*0.25:0); c.beginPath(); c.moveTo(-7,-6); c.lineTo(7,6); c.moveTo(-7,6); c.lineTo(7,-6); c.stroke();
    c.beginPath(); c.arc(-8,-7,3,0,7); c.arc(-8,7,3,0,7); c.stroke(); }
  else if(t==="press"){ const d=busy?Math.abs(Math.sin(animT*6))*4:0; c.strokeRect(-8,-10+d,16,6); c.beginPath(); c.moveTo(0,-4+d); c.lineTo(0,2); c.stroke(); c.strokeRect(-9,3,18,5); }
  else if(t==="equip"){ c.beginPath(); c.arc(0,0,8,0,7); c.stroke(); c.lineWidth=1.3;
    for(let k=-1;k<=1;k++){ c.beginPath(); c.moveTo(-7,k*4); c.lineTo(7,k*4); c.moveTo(k*4,-7); c.lineTo(k*4,7); c.stroke(); }
    if(busy){ c.rotate(Math.sin(animT*6)*0.2); } }
  else if(t==="asm"){ c.rotate(rot); c.beginPath(); c.arc(0,0,7,0,7); c.stroke();
    for(let k=0;k<6;k++){ c.save(); c.rotate(k*Math.PI/3); c.fillRect(-1.5,-10,3,3.5); c.restore(); } c.beginPath(); c.arc(0,0,2.4,0,7); c.fill(); }
  else if(t==="lab"){ c.beginPath(); c.moveTo(-3,-9); c.lineTo(3,-9); c.moveTo(-2,-9); c.lineTo(-2,-3); c.lineTo(-8,8); c.lineTo(8,8); c.lineTo(2,-3); c.lineTo(2,-9); c.stroke();
    if(busy){ c.beginPath(); c.arc(-2+Math.sin(animT*6)*2,3-((animT*3)%1)*6,1.6,0,7); c.fill(); } }
  // Kapitel 2
  else if(t==="giess"){ c.beginPath(); c.moveTo(-8,-6); c.lineTo(8,-6); c.lineTo(5,0); c.lineTo(-5,0); c.closePath(); c.stroke();
    const g=busy?Math.abs(Math.sin(animT*4))*3:0; c.beginPath(); c.moveTo(0,0); c.lineTo(0,4+g); c.stroke();
    c.strokeRect(-6,5+g,12,5); }
  else if(t==="ofen"){ c.beginPath(); c.arc(0,1,7,0,7); c.stroke();
    if(busy){ c.fillStyle="#E4572E"; c.beginPath(); c.arc(0,1,3+Math.sin(animT*8)*1.2,0,7); c.fill(); c.fillStyle=col; }
    c.beginPath(); c.moveTo(-4,-7); c.lineTo(-2,-4); c.moveTo(4,-7); c.lineTo(2,-4); c.stroke(); }
  else if(t==="fein"){ c.rotate(busy?animT*2:0); c.beginPath(); c.arc(0,0,4.5,0,7); c.stroke();
    for(let q=0;q<8;q++){ const a=q*Math.PI/4; c.beginPath(); c.moveTo(Math.cos(a)*4.5,Math.sin(a)*4.5); c.lineTo(Math.cos(a)*7.5,Math.sin(a)*7.5); c.stroke(); } }
  else if(t==="werk"){ c.save(); c.rotate(busy?animT*2:0); c.beginPath(); c.arc(-3,-1,4,0,7); c.stroke(); c.restore();
    c.save(); c.rotate(busy?-animT*3:0); c.beginPath(); c.arc(4,3,3,0,7); c.stroke(); c.restore();
    c.beginPath(); c.arc(-3,-1,1.2,0,7); c.fill(); }
  else if(t==="endm"){ c.beginPath(); c.arc(0,0,7,0,7); c.stroke();
    c.beginPath(); c.moveTo(0,0); c.lineTo(0,-4); c.moveTo(0,0); c.lineTo(3,2); c.stroke();
    c.save(); c.rotate(busy?animT*3:0); c.beginPath(); c.arc(0,0,1.5,0,7); c.fill(); c.restore();
    c.beginPath(); c.moveTo(-3,-9); c.lineTo(3,-9); c.moveTo(-3,9); c.lineTo(3,9); c.stroke(); }
  else if(t==="atelier"){ c.beginPath(); c.moveTo(-7,8); c.lineTo(-7,-2); c.lineTo(0,-8); c.lineTo(7,-2); c.lineTo(7,8); c.stroke();
    c.beginPath(); c.moveTo(-7,8); c.lineTo(7,8); c.stroke();
    c.beginPath(); c.arc(0,2,2.6,0,7); c.stroke();
    if(busy){ c.save(); c.rotate(animT*2); c.beginPath(); c.moveTo(0,2); c.lineTo(0,-0.4); c.stroke(); c.restore(); } }
  else if(t==="zert"){ c.beginPath(); c.arc(0,-2,5.5,0,7); c.stroke();
    c.beginPath(); c.moveTo(-2.5,-2); c.lineTo(-0.5,0); c.lineTo(3,-4); c.stroke();
    c.beginPath(); c.moveTo(-3,4); c.lineTo(-5,10); c.lineTo(-2,9); c.lineTo(-1,12); c.lineTo(1,6); c.moveTo(3,4); c.lineTo(5,10); c.lineTo(2,9); c.lineTo(1,12); c.stroke(); }
  else if(t==="seal"){ c.beginPath(); c.arc(0,-1,6.5,0,7); c.stroke(); c.beginPath(); c.moveTo(-3,-1); c.lineTo(-1,1); c.lineTo(3,-3); c.stroke();
    c.beginPath(); c.moveTo(-4,5); c.lineTo(-6,10); c.lineTo(-3,9); c.lineTo(-2,12); c.lineTo(0,7); c.moveTo(4,5); c.lineTo(6,10); c.lineTo(3,9); c.lineTo(2,12); c.lineTo(0,7); c.stroke(); }
  else if(t==="werkstatt"){ c.beginPath(); c.moveTo(-10,9); c.lineTo(10,9); c.stroke();
    c.beginPath(); c.arc(0,3,9,Math.PI,0); c.stroke();
    c.beginPath(); c.arc(0,4,3.6,0,7); c.stroke();
    c.save(); c.rotate(busy?animT*2:0.6); c.beginPath(); c.moveTo(0,4); c.lineTo(0,1.2); c.stroke(); c.restore(); }
  c.restore();
}
// Solange es nur das Kinderzimmer gibt, füllt es das Bild: fünf der sieben Plätze, dafür größer.
// Mit der Werkstatt fährt die Kamera zurück und man sieht, dass das Haus Platz zum Wachsen hat.
function zimmerZoom(dt){ const W=aktivesWerk(), sl=W.floors[0].slots, nah=!S.factory&&W.floors.length===1&&!sl[0]&&!sl[6], ziel=nah?300:VW;
  if(TVW===null) TVW=ziel; else if(!$("overlay").innerHTML){ const v=VW-300; TVW=ziel>TVW?Math.min(ziel,TVW+dt*v/1.1):ziel; }
  TVX=(VW-TVW)/2; }
// Einrichtung des Kinderzimmers. Alles hinter und unter dem Nähtisch, damit die Plätze frei bleiben.
function drawZimmer(c,Y){
  // Fenster mit Himmel und Vorhang
  c.fillStyle="#A9D3EA"; c.fillRect(110,Y+24,42,38); c.fillStyle="#fff"; c.beginPath(); c.ellipse(110+((animT*3)%60),Y+36,8,4,0,0,7); c.save(); c.rect(110,Y+24,42,38); c.restore(); c.fill();
  c.fillStyle="#EBDCC6"; c.fillRect(152,Y+24,14,38); c.fillStyle="#9BBF7A"; c.fillRect(110,Y+54,42,8);
  c.strokeStyle="#FBF8F2"; c.lineWidth=3; c.strokeRect(110,Y+24,42,38); c.beginPath(); c.moveTo(131,Y+24); c.lineTo(131,Y+62); c.stroke();
  c.fillStyle="#2E6FE4"; c.beginPath(); c.moveTo(104,Y+20); c.lineTo(116,Y+20); c.quadraticCurveTo(114,Y+44,105,Y+66); c.closePath(); c.fill(); c.beginPath(); c.moveTo(158,Y+20); c.lineTo(146,Y+20); c.quadraticCurveTo(148,Y+44,157,Y+66); c.closePath(); c.fill();
  c.strokeStyle="#8A5A35"; c.lineWidth=2.5; c.beginPath(); c.moveTo(102,Y+20); c.lineTo(160,Y+20); c.stroke();
  // Poster und Regal
  c.save(); c.translate(196,Y+42); c.rotate(-.05); c.fillStyle="#E4572E"; c.fillRect(-14,-18,28,36); c.fillStyle="#F2B441"; c.beginPath(); c.arc(0,-4,9,0,7); c.fill(); cShoe(c,0,-2,"#FBF8F2",.72,true); c.fillStyle="#FBF8F2"; c.fillRect(-9,10,18,3); c.restore();
  c.fillStyle="#8A5A35"; c.fillRect(342,Y+50,54,4); [["#2E6FE4",15],["#F2B441",20],["#1F9E6E",17],["#E46FA0",13]].forEach(([f,h],i)=>{ c.fillStyle=f; c.fillRect(346+i*6,Y+50-h,5,h); }); cShoe(c,384,Y+43,"#2E6FE4",.6,false);
  // Lichterkette
  c.strokeStyle="rgba(60,45,30,.45)"; c.lineWidth=1; c.beginPath(); c.moveTo(100,Y+8); for(let k=0;k<5;k++) c.quadraticCurveTo(130+k*60,Y+18,160+k*60,Y+8); c.stroke();
  for(let k=0;k<15;k++){ const p=(k%3+1)/4, x=100+Math.floor(k/3)*60+p*60, y=Y+8+4*p*(1-p)*5+2; c.fillStyle=["#F2B441","#E4572E","#7CE0A6"][k%3]; c.globalAlpha=.55+.45*Math.sin(animT*2+k*1.7); c.beginPath(); c.arc(x,y,2,0,7); c.fill(); } c.globalAlpha=1;
  // Boden, Teppich, Kisten und die Katze unter dem Tisch
  c.fillStyle="#C99A68"; c.fillRect(24,Y+114,452,12); c.fillStyle="rgba(0,0,0,.08)"; for(let x=60;x<470;x+=34) c.fillRect(x,Y+114,1.5,12);
  c.fillStyle="#E46FA0"; c.beginPath(); c.ellipse(250,Y+120,64,5,0,0,7); c.fill(); c.fillStyle="rgba(255,255,255,.35)"; c.beginPath(); c.ellipse(250,Y+120,46,3,0,0,7); c.fill();
  for(const [x,f] of [[344,"#2E6FE4"],[368,"#1F9E6E"]]){ c.fillStyle=f; c.fillRect(x,Y+106,21,14); c.fillStyle="rgba(255,255,255,.45)"; c.fillRect(x,Y+106,21,4); }
  { const a=1+Math.sin(animT*1.6)*.05; c.fillStyle="#3A3833"; c.beginPath(); c.ellipse(156,Y+116,13,6*a,0,0,7); c.fill(); c.beginPath(); c.arc(167,Y+113,5,0,7); c.fill(); c.beginPath(); c.moveTo(163,Y+110); c.lineTo(164,Y+105); c.lineTo(167,Y+109); c.lineTo(170,Y+105); c.lineTo(171,Y+110); c.fill();
    c.strokeStyle="#3A3833"; c.lineWidth=3; c.lineCap="round"; c.beginPath(); c.moveTo(144,Y+118); c.quadraticCurveTo(136,Y+118,139,Y+111+Math.sin(animT*1.3)*2); c.stroke(); } }
// Du selbst am Nähtisch. Jeder Stich bewegt den Arm.
let stichT=-9;
function drawDu(c,x,y){ const d=Math.max(0,1-(animT-stichT)*6), arm=d*7;
  c.fillStyle="#E4572E"; c.beginPath(); c.roundRect(x-8,y-6,16,22,6); c.fill(); c.fillStyle="#E8C4A0"; c.beginPath(); c.arc(x,y-13+d,7,0,7); c.fill();
  c.fillStyle="#3A2A1E"; c.beginPath(); c.arc(x,y-15+d,7.2,Math.PI,0); c.fill(); c.fillRect(x-7.2,y-16+d,3,5);
  c.strokeStyle="#E4572E"; c.lineWidth=4.5; c.lineCap="round"; c.beginPath(); c.moveTo(x+5,y); c.lineTo(x+16,y+8-arm); c.stroke(); c.strokeStyle="#6C7A89"; c.lineWidth=1.4; c.beginPath(); c.moveTo(x+17,y+4-arm); c.lineTo(x+17,y+13-arm); c.stroke(); }
function drawTower(dt){
  if(!tctx) return; const W=aktivesWerk(); zimmerZoom(dt); sizeTower();
  const c=tctx, n=W.floors.length, nextH=S.factory&&etagenPreis(n)!==undefined?60:0, H2=towerH(), ob=-TVY, unt=TVH-TVY, grund=H2-6;
  c.setTransform(TDPR*TS,0,0,TDPR*TS,-TVX*TDPR*TS,TVY*TDPR*TS); hits=[];
  const floorTop=f=>ROOF+nextH+(n-1-f)*FH;
  draussen(c,ob,unt,grund,grund-ROOF-nextH);
  // Haus: erst der Schatten, dann Mauer und Dach
  c.fillStyle="rgba(40,30,60,.14)"; c.fillRect(494,ROOF+nextH+10,14,grund-ROOF-nextH-10);
  c.fillStyle="#A64B36"; c.fillRect(10,ROOF+nextH-2,480,grund-ROOF-nextH+2); c.fillStyle="#8C3827"; c.fillRect(478,ROOF+nextH-2,12,grund-ROOF-nextH+2);
  dach(c,ROOF+nextH,aktivesHaus().n.toUpperCase(),S.factory&&W.floors.some(F=>F.slots.some(m=>m&&m.busy)));
  // Schild über dem Dach: die nächste Etage. Es füllt sich, während man darauf spart.
  if(nextH){ const cost=etagenPreis(n), can=S.money>=cost, y=can?8+Math.sin(animT*3)*2:8, txt=TX.x_etage_neu(n+1,zahl(cost)); c.font=`800 15px ${SCHRIFT}`; const w=Math.max(170,c.measureText(txt).width+44), x=250-w/2;
    linie(c,"#8C3827",3,220,y+30,220,66); linie(c,"#8C3827",3,280,y+30,280,66); rund(c,x,y+3,w,36,18,"rgba(60,30,10,.25)"); rund(c,x,y,w,36,18,can?"#E4572E":"#FFFDF8");
    if(!can){ c.save(); c.beginPath(); c.roundRect(x,y,w,36,18); c.clip(); c.fillStyle="#FBD9A0"; c.fillRect(x,y,w*Math.max(0,S.money/cost),36); c.restore(); }
    c.fillStyle=can?"#fff":"#5A4A38"; c.textAlign="center"; c.fillText(txt,250,y+23.5); hits.push({x:140,y:-6,w:220,h:56,act:()=>buildFloor()}); }
  for(let f=0;f<n;f++){
    const Y=floorTop(f), F=W.floors[f], d=dirOf(f), laneY=Y+BAND_Y, kid=f===0&&!S.factory;
    if(kid){ const wall=c.createLinearGradient(0,Y,0,Y+FH); wall.addColorStop(0,"#F6E6CC"); wall.addColorStop(1,"#EBD5B4"); c.fillStyle=wall; c.fillRect(22,Y+4,456,FH-4); c.fillStyle="rgba(228,87,46,.06)"; for(let k=0;k<12;k++) c.fillRect(24+k*38,Y+4,19,FH-10); drawZimmer(c,Y); }
    else raum(c,f,Y);
    // Geschossdecke
    c.fillStyle="#8C3827"; c.fillRect(10,Y+FH-5,480,6); c.fillStyle="#D98B6B"; c.fillRect(22,Y+FH-7,456,3);
    const off=((animT*24*d)%14+14)%14;
    if(kid){ c.fillStyle="#7A4E2C"; for(const bx of [112,250,388]) c.fillRect(bx-3,laneY+4,6,24); rund(c,X0-2,laneY-5,SLW*L+4,13,4,"#A8713F"); c.fillStyle="#C48A54"; c.fillRect(X0,laneY-5,SLW*L,5); }
    // Maschinen stehen hinter dem Band
    for(let i=0;i<L;i++){ const x=X0+i*SLW, mx=x+SLW/2, m=F.slots[i];
      if(!m){ if(kid&&i===2) drawDu(c,x+22,laneY-22); else plusPlatz(c,mx,laneY-(kid?20:32)); }
      else { const need=bedarfVon(W,m), miss=Object.keys(need).find(k=>(m.buf[k]||0)<need[k]);
        m._state=m.busy?"run":(m.blockT>2)?"block":m.full?"full":miss?"wait":"run"; m._miss=miss;
        const pr=m.busy?Math.min(1,(m.p+taktPhase())/speedOf(W,m)):0;
        c.save(); c.translate(mx,laneY-5); maschine(c,m,W,pr); c.restore();
        for(let k=0;k<(m.lvl||0);k++){ kreis(c,x+13+k*9,laneY-12,4,"#8F5E08"); kreis(c,x+13+k*9,laneY-12.8,3.6,"#FFD25A"); }
        if(m.prio){ c.fillStyle="#E4572E"; c.font=`800 14px ${SCHRIFT}`; c.textAlign="center"; c.fillText("★",x+SLW-11,laneY-60); }
        if(m.t==="werkstatt"){ const Mw=S.mw, txt=!Mw?TX.x_auftrag_wartet:Mw.phase==="bau"?Math.ceil(MEISTER_BAUZEIT-(S.t-Mw.bauT))+" S":Mw.phase==="fertig"?TX.x_fertig_gross:Object.keys(Mw.teile).length+TX.of_4_2;
          c.font=`800 9px ${SCHRIFT}`; const w=c.measureText(txt).width+10; rund(c,mx-w/2,laneY-80,w,14,7,Mw&&Mw.phase==="bau"?"#C8412A":"#5C4B82"); c.fillStyle="#fff"; c.textAlign="center"; c.fillText(txt,mx,laneY-69.5); }
        if(m.out) cItem(c,m.out.k,x+SLW-14,laneY-68); }
      if(moving&&moving.f===f&&moving.i===i){ c.strokeStyle="#1F7A55"; c.lineWidth=3; c.beginPath(); c.roundRect(x+2,laneY-76,SLW-4,72,10); c.stroke(); }
      hits.push({x,y:laneY-76,w:SLW,h:84,act:()=>openSlot(f,i)}); }
    if(!kid) band(c,laneY,off);
    F.lane.forEach((it,i)=>{ if(!it) return; gleite(it,X0+i*SLW+SLW/2,laneY-4,dt); cItem(c,it.k,it.dx,it.dy); });
    // Durchgangsband ab der zweiten Etage: schmaler, Ware kleiner. Beschriftet nur, solange etwas durchfährt.
    if(f>0){ const py=Y+DURCH_Y; band(c,py,off,true);
      (F.pass||[]).forEach((it,i)=>{ if(!it) return; gleite(it,X0+i*SLW+SLW/2,py-3,dt); c.save(); c.translate(it.dx,py-3); c.scale(.62,.62); cItem(c,it.k,0,0); c.restore(); }); }
    // Blasen zuletzt, damit sie über allem liegen
    for(let i=0;i<L;i++){ const m=F.slots[i]; if(!m) continue; const x=X0+i*SLW, mx=x+SLW/2;
      const ohneSchuh=m.t==="seal"&&S.t-(m.last||m.born||0)>15&&!W.floors.some(F2=>F2.slots.some(a=>a&&a!==m&&a.t==="seal"&&S.t-(a.last||-99)<10))&&W.floors.some(F2=>F2.slots.some(a=>a&&a.t==="asm"&&S.t-(a.last||-99)<10));
      const st=m._state==="wait"&&m.t==="seal"?(ohneSchuh?"wait":"run"):m._state; if(st==="run"){ m._seit=undefined; } else { if(m._seit===undefined||m._seit>animT) m._seit=animT; if(st!=="wait"||ohneSchuh||animT-m._seit>4) blase(c,mx,laneY-78,st,!m._miss||m._miss==="fertig"?Object.keys(W.models)[0]:m._miss); }
      if(melderZiel&&melderZiel.art==="platz"&&melderZiel.f===f&&melderZiel.i===i) melderRing(c,{x:x+3,y:laneY-72,w:SLW-6,h:72}); }
    // Warenannahme dieser Etage: ein Rolltor in der Außenwand
    { const side=d===1?10:478, has=W.intakes.includes(f), dy=laneY-74;
      if(has){ rund(c,side,dy,12,34,2,"#1F7A55"); c.fillStyle="rgba(255,255,255,.35)"; for(let k=0;k<5;k++) c.fillRect(side+2,dy+5+k*6,8,1.6); kreis(c,side+6,dy-5,3.4,"#7CE0A6"); }
      else if(S.factory&&f>0){ c.setLineDash([3,3]); c.strokeStyle="rgba(255,255,255,.6)"; c.lineWidth=1.4; c.strokeRect(side+1,dy,10,34); c.setLineDash([]); }
      hits.push({x:side-18,y:dy-16,w:50,h:70,act:()=>openIntake(f)}); }
    if(!kid) rutsche(c,d===1?X0+SLW*L:X0,d===1?1:-1,laneY+2,F.ausgang&&S.t-F.ausgang<0.6,F.ausgangK);
  }
  // Aufzüge
  for(let f=0;f<n-1;f++){ const d=dirOf(f), sx=d===1?468:18, Yt=floorTop(f+1)+BAND_Y-20, Yb=floorTop(f)+(f>0?DURCH_Y+8:BAND_Y+14), Lf=W.lifts[f];
    rund(c,sx-1,Yt,16,Yb-Yt,4,"#4B5265"); rund(c,sx+1.5,Yt+3,11,Yb-Yt-6,3,"#6B7489"); linie(c,"rgba(255,255,255,.35)",1,sx+7,Yt+4,sx+7,Yb-4);
    const pr=Lf.q.length?Math.min(1,(Lf.c+taktPhase())/LIFT_SPEED[Lf.lvl]):0, cy=Yb-18-(Yb-Yt-22)*pr;
    rund(c,sx-2,cy,18,16,4,Lf.q.length>=2?"#D6452E":"#FFD25A");
    if(Lf.q.length){ c.fillStyle=Lf.q.length>=2?"#fff":"#2B2622"; c.font=`800 11px ${SCHRIFT}`; c.textAlign="center"; c.fillText(Lf.q.length,sx+7,cy+12); }
    // Weiche oben am Aufzug: zwei Abzweige, der zuletzt benutzte leuchtet
    { const up=W.floors[f+1], w=up.weiche, ly=floorTop(f+1)+BAND_Y, py=floorTop(f+1)+DURCH_Y, ax=d===1?sx-2:sx+16, bx=d===1?sx-12:sx+26;
      const frisch=w&&S.t-w.t<1.2;
      if(frisch) for(const [spur,yy] of [["oben",ly],["unten",py]]) if(w.band===spur){ c.strokeStyle="#F2B441"; c.lineWidth=3; c.lineCap="round"; c.beginPath(); c.moveTo(ax,ly+6); c.quadraticCurveTo(bx,ly+6,bx,yy); c.stroke(); } }
    hits.push({x:sx-18,y:Yt,w:50,h:Yb-Yt,act:()=>openLift(f)}); }
  if(S.factory){ const Y=floorTop(0)+FH; keller(c,W,Y); hits.push({x:22,y:Y,w:456,h:KELLER,act:overview}); }
  // Zum Schluss der Ring auf die klemmende Stelle, damit er über allem liegt
  if(melderZiel){
    if(melderZiel.art==="aufzug") melderRing(c,liftRect(melderZiel.f));
    else if(melderZiel.art==="annahme") melderRing(c,doorRect(melderZiel.f)); }
}
let paarT=-9;
function renderHand(){
  const canSew=S.lager.leder>0&&S.lager.gummi>0;
  if(S.factory){ $("hand").innerHTML=""; return; }
  // Der Schuh füllt sich mit jedem Stich, so sieht man ohne Text, was der Knopf tut
  const n=S.hand, neu=animT-paarT<0.7, d="M-12 3c0-4 2-9 6-10l5 3c3 1 7 2 10 4 2 1 3 2 3 3v1h-24z";
  $("hand").innerHTML=`<div class="hand naeh"><div class="oben"><svg viewBox="-15 -11 30 21" class="${neu?"hopp":""}"><clipPath id="hc"><rect x="-13" y="-12" width="${neu?26:n/6*26}" height="24"/></clipPath>
      <path d="${d}" fill="#E9DFCC" stroke="#B9AD97" stroke-width=".8" stroke-dasharray="2 1.6"/><rect x="-12" y="4" width="24" height="3" rx="1" fill="#E9DFCC"/>
      <g clip-path="url(#hc)"><path d="${d}" fill="#E4572E"/><rect x="-12" y="4" width="24" height="3" rx="1" fill="#fff" stroke="#1B1A17" stroke-width=".5"/><path d="M-9 1.6h19" stroke="#FFD9A0" stroke-width=".9" stroke-dasharray="1.6 1.4"/></g></svg>
    <div><div class="vorrat">${["leder","gummi"].map(k=>`<i class="${S.lager[k]?"":"leer"}"><svg viewBox="-11 -9 22 18">${itemSvg(k,0,0)}</svg>${S.lager[k]}</i>`).join("")}</div><div class="stiche">${[0,1,2,3,4,5].map(k=>`<i class="${neu||k<n?"an":""}"></i>`).join("")}</div><span>${canSew||n?TX.x_naeh_text:TX.out_of_material_build}</span></div></div>
    <button id="sew" ${canSew?"":"disabled style='opacity:.4'"}>${TX.x_naehen}</button></div>`;
  if($("sew")) $("sew").onclick=()=>{ const vor=S.hand; sew(); stichT=animT; if(vor===5&&S.hand===0) paarT=animT; nachStich(); renderHand(); hud(); $("sew").classList.add("stich"); };
}
function renderTower(){ renderHand(); }
