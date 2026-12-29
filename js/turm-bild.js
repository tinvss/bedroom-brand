// Bilder für den Turm: Straße und Himmel, Dach, Räume, Maschinen, Lager im Keller
/* ================= Turm: Bilder ================= */
// Vorher standen im Turm weiße Karten mit Symbolen. Jetzt sieht man Maschinen arbeiten, und was klemmt, meldet sich mit einer Blase.
const SCHRIFT="Archivo, system-ui, sans-serif";
const KELLER=66, kellerH=()=>S.factory?KELLER:0;   // Höhe des Lagers unter dem Erdgeschoss
const rund=(c,x,y,w,h,r,f)=>{ c.fillStyle=f; c.beginPath(); c.roundRect(x,y,w,h,r); c.fill(); };
const kreis=(c,x,y,r,f)=>{ c.fillStyle=f; c.beginPath(); c.arc(x,y,r,0,7); c.fill(); };
const cStern=(c,x,y,r)=>{ c.beginPath(); for(let k=0;k<10;k++){ const a=k*Math.PI/5-Math.PI/2, q=k%2?r*.45:r; c.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q); } c.closePath(); c.fill(); };
const linie=(c,f,w,...p)=>{ c.strokeStyle=f; c.lineWidth=w; c.lineCap="round"; c.lineJoin="round"; c.beginPath(); c.moveTo(p[0],p[1]); for(let k=2;k<p.length;k+=2) c.lineTo(p[k],p[k+1]); c.stroke(); };

/* ---------- Draußen ---------- */
const FERNE=(()=>{ let r=11; const z=()=>(r=(r*16807)%2147483647)/2147483647, a=[]; for(const [n,h0,h1] of [[17,60,190],[14,40,110]]){ const R=[]; let x=-20; for(let i=0;i<n;i++){ const w=26+z()*22; R.push([x,w,h0+z()*(h1-h0),z()]); x+=w+z()*8; } a.push(R); } return a; })();
let L0=-20, LB=540;   // die Welt reicht links und rechts über das Haus hinaus
const wegBaum=(c,x,boden,s)=>{ c.fillStyle="#7A5230"; c.fillRect(x-2,boden-30*s,4,30*s); kreis(c,x,boden-42*s,17*s,"#5E9A4C"); kreis(c,x-5*s,boden-48*s,10*s,"#7DB765"); };
function draussen(c,ob,unt,boden,haus){
  const g=c.createLinearGradient(0,ob,0,boden); g.addColorStop(0,"#4FA8E8"); g.addColorStop(.5,"#A9DBF5"); g.addColorStop(1,"#FFEBC9"); c.fillStyle=g; c.fillRect(L0,ob,LB,unt-ob);
  const sy=ob+Math.min(190,(boden-ob)*.32); kreis(c,432,sy,20,"#FFE79A");
  c.fillStyle="rgba(255,255,255,.85)"; for(const [x0,dy,s,v] of [[60,-46,1.2,5],[330,-14,.8,3],[210,38,.9,4]]){ const x=(x0+animT*v)%(LB+160)-80+L0; for(const [dx,y,r] of [[-15,3,10],[0,-3,14],[16,3,9]]){ c.beginPath(); c.ellipse(x+dx*s,sy+dy+y*s,r*1.3*s,r*.75*s,0,0,7); c.fill(); } }
  if(boden-haus-ob>230) luftschiff(c,ob,boden-haus);
  // Zwei Reihen Häuser in der Ferne. Dorthin will man. Am PC ist neben dem Turm viel zu sehen, da bleiben sie verschieden hoch.
  FERNE.forEach((R,q)=>{ const E=R[R.length-1], P=E[0]+E[1]+28; for(let o=-Math.ceil((-20-L0)/P)*P;o<L0+LB;o+=P) for(const [x1,w,h1,z] of R){ const x=x1+o; if(x>L0+LB||x+w<L0) continue; const h=Math.min(PC?(boden-ob)*h1*(q?.0054:.0046):boden-ob-150,h1*(q?1:1.5)+Math.max(0,haus-(q?50:40))); c.fillStyle=q?"#86A9DC":"#A9C6EC"; c.fillRect(x,boden-h,w,h); if(z>.6) c.fillRect(x+w*.35,boden-h-9,w*.3,9); if(q){ c.fillStyle="rgba(255,255,255,.13)"; for(let yy=boden-h+8;yy<boden-10;yy+=13) for(let xx=x+5;xx<x+w-5;xx+=9) c.fillRect(xx,yy,4,6); } } });
  wegBaum(c,-2,boden,1.1); wegBaum(c,499,boden,1.25);
  for(let x=-120,k=0;x>L0-20;x-=96,k++) wegBaum(c,x,boden,1+k%3*.16); for(let x=600,k=1;x<L0+LB+20;x+=96,k++) wegBaum(c,x,boden,1+k%3*.16);
  // Gehweg und Straße, ab und zu fährt der eigene Wagen vorbei
  c.fillStyle="#E4DBC8"; c.fillRect(L0,boden,LB,13); c.fillStyle="#C7BCA6"; c.fillRect(L0,boden+13,LB,4); c.fillStyle="#565B63"; c.fillRect(L0,boden+17,LB,Math.max(0,unt-boden-17));
  c.fillStyle="rgba(255,255,255,.55)"; for(let x=L0+6;x<L0+LB;x+=46) c.fillRect(x,boden+42,24,3);
  if(S.factory){ const x=(animT*38)%(LB+560)-40+L0; if(x<L0+LB+60) wagen(c,x,boden+34); } }
// Ist über dem Dach viel Himmel, zieht dort ein Luftschiff mit deinem Schuh vorbei
function luftschiff(c,ob,dach){ const x=((animT*9)%(LB+300))-130+L0, y=ob+Math.min(215,(dach-ob)*.5)+Math.sin(animT*.7)*4;
  c.fillStyle="#D9482F"; c.beginPath(); c.moveTo(x-44,y-4); c.lineTo(x-74,y-22); c.lineTo(x-66,y); c.lineTo(x-74,y+22); c.closePath(); c.fill(); rund(c,x-16,y+22,34,13,[2,2,7,7],"#1E1D1B"); for(let k=0;k<3;k++) kreis(c,x-7+k*9,y+28,2.4,"#FFE3A0");
  c.save(); c.beginPath(); c.ellipse(x,y,62,26,0,0,7); c.fillStyle="#FFFDF8"; c.fill(); c.clip(); const e=eigeneMarke(), f=e?S.marke.f:"#E0472B", d=e?3:0; c.fillStyle="rgba(30,27,22,.08)"; c.fillRect(x-70,y+6-d,140,24); c.fillStyle=f; c.fillRect(x-70,y+13-d,140,17);
  // Mit eigener Marke steht der Name auf dem Bauch
  if(e){ c.fillStyle=hell(f)>.6?"#1E1D1B":"#fff"; c.font=`800 9.5px ${SCHRIFT}`; c.textAlign="center"; c.fillText(markeName().toUpperCase(),x,y+19,84); } c.restore(); cShoe(c,x+2,y-1-d*1.6,"#E0472B",1.7,false); }
function wagen(c,x,y){ c.fillStyle="rgba(0,0,0,.2)"; c.beginPath(); c.ellipse(x,y+2,31,4,0,0,7); c.fill(); rund(c,x-30,y-27,40,26,4,"#FFFDF8"); rund(c,x+8,y-20,21,19,[4,8,4,3],"#E0472B"); rund(c,x+14,y-17,11,8,2,"#BFE0EE");
  cShoe(c,x-10,y-14,"#E0472B",.7,false); for(const q of [-18,17]){ kreis(c,x+q,y-1,5.5,"#1E1D1B"); kreis(c,x+q,y-1,2.2,"#CFC3AB"); } }

/* ---------- Haus ---------- */
function dach(c,y,name,arbeitet){
  // Schornstein, der raucht, wenn unten gearbeitet wird
  rund(c,384,y-52,24,46,2,"#8F4634"); rund(c,380,y-56,32,8,2,"#A9573F");
  if(arbeitet) for(let k=0;k<3;k++){ const p=(animT*.35+k/3)%1; c.globalAlpha=.5*(1-p); kreis(c,397+Math.sin(p*5+k)*6+p*12,y-60-p*42,5+p*9,"#fff"); } c.globalAlpha=1;
  const D=dachFarbe(); c.fillStyle=D.f; c.beginPath(); c.moveTo(4,y); c.lineTo(222,y-60); c.quadraticCurveTo(250,y-67,278,y-60); c.lineTo(496,y); c.closePath(); c.fill();
  c.save(); c.clip(); c.fillStyle="rgba(30,27,22,.13)"; for(let r=1;r<6;r++) c.fillRect(0,y-66+r*11,VW,1.6); c.fillRect(250,y-70,250,72); c.restore();
  if(D.sterne) for(let k=0;k<16;k++){ const x=70+(k*83)%360, h=60-Math.abs(x-250)*.24; c.globalAlpha=.5+.5*Math.sin(animT*2+k*1.7); kreis(c,x,y-8-(k*37%100)/100*(h-14),1.7,"#FFE79A"); } c.globalAlpha=1;
  rund(c,0,y-4,VW,9,4,D.d);
  c.font=`800 15px ${SCHRIFT}`; const lg=eigeneMarke()&&aktivesHaus().id==="sohle"?22:0, w=Math.max(118,c.measureText(name).width+40+lg); rund(c,250-w/2,y-40,w,27,3,"#FBF8F1"); c.fillStyle="#1E1D1B"; c.textAlign="center"; c.fillText(name,250+lg/2,y-21); if(lg){ const x=250-c.measureText(name).width/2-6; rund(c,x-9,y-35.5,18,18,3,S.marke.f); cLogo(c,x,y-26.5,6,S.marke.a); } }
const WAND=[["#FBEBD0","#F0D9B4"],["#D3ECE0","#B7DAC9"],["#FCE0D2","#F2C8B4"],["#D6E8F7","#BAD4EA"],["#F9EBBE","#E8D397"]];
function raum(c,f,Y){ const [a,b]=WAND[f%WAND.length]; c.fillStyle=a; c.fillRect(22,Y+4,456,FH-4); c.fillStyle="rgba(30,27,22,.07)"; c.fillRect(22,Y+4,456,5);
  c.fillStyle=b; c.fillRect(22,Y+BAND_Y-14,456,FH-BAND_Y+14); c.fillStyle="rgba(255,255,255,.45)"; c.fillRect(22,Y+BAND_Y-15,456,1.5);
  for(const lx of [130,250,370]){ c.fillStyle="#1E1D1B"; c.fillRect(lx-.8,Y+4,1.6,6); c.fillStyle="#E0472B"; c.beginPath(); c.moveTo(lx-10,Y+15); c.quadraticCurveTo(lx,Y+4,lx+10,Y+15); c.fill(); rund(c,lx-6,Y+15,12,2.4,1,"#F6DFA0"); } }
function band(c,y,off,klein){ const h=klein?8:13, o=klein?-4:-5;
  if(!klein) for(let x=X0+18;x<X0+SLW*L;x+=96){ c.fillStyle="#8A93A3"; c.fillRect(x-2,y+6,4,14); }
  rund(c,X0-4,y+o,SLW*L+8,h,h/2,klein?"#5A6172":"#3A4152"); c.fillStyle=klein?"#757D90":"#565F73"; for(let k=-1;k<SLW*L/28+1;k++){ const x=X0+k*28+off; if(x>X0&&x<X0+SLW*L-4) c.fillRect(x,y+o+1.5,3,h-3); }   // wenige Streifen: Das Band soll laufen, aber nicht flimmern
  if(!klein){ c.fillStyle="rgba(255,255,255,.22)"; c.fillRect(X0,y+o,SLW*L,2); } }
function rutsche(c,x,ri,y,frisch,was){ c.fillStyle="#8A93A3"; c.beginPath(); c.moveTo(x,y-11); c.quadraticCurveTo(x+ri*18,y-9,x+ri*19,y+20); c.lineTo(x+ri*7,y+20); c.quadraticCurveTo(x+ri*7,y+4,x,y+3); c.fill(); c.strokeStyle="rgba(255,255,255,.45)"; c.lineWidth=1.5; c.beginPath(); c.moveTo(x,y-10); c.quadraticCurveTo(x+ri*17,y-8,x+ri*18,y+18); c.stroke();
  if(frisch){ c.save(); c.translate(x+ri*12,y+3); c.scale(.7,.7); cItem(c,was||"runner",0,0); c.restore(); } }
// Das Lager liegt im Keller: So sieht man den Vorrat, statt ihn in einer Zeile zu lesen
function keller(c,W,Y){ c.fillStyle="#6A4634"; c.fillRect(22,Y,456,KELLER-4); c.fillStyle="#7C543F"; for(let r=0;r<4;r++) for(let x=22+(r%2)*17;x<470;x+=34) c.fillRect(x,Y+3+r*15,Math.min(31,478-x),12);
  const roh=Object.keys(W.lager), fin=Object.entries(W.fin).filter(([,v])=>v>0), n=roh.length+1, b=440/n;
  for(let i=0;i<n;i++){ const x=30+i*b, k=roh[i], v=k?W.lager[k]:fin.reduce((a,[,q])=>a+q,0), voll=k&&v>=W.lagerCap, wieviel=k?Math.ceil(v/W.lagerCap*8):Math.min(8,v);
    rund(c,x,Y+5,b-8,KELLER-14,2,"#E9D6B4"); c.fillStyle="rgba(120,75,35,.16)"; c.fillRect(x,Y+5,b-8,5); rund(c,x,Y+KELLER-15,b-8,5,2,"#A8713F"); rund(c,x+3,Y+31,b-14,2.5,1,"#C99A68");
    for(let q=0;q<wieviel;q++) { c.save(); c.translate(x+14+(q%4)*((b-34)/4+2),Y+(q<4?43:24)); cItem(c,k||fin[q%fin.length][0],0,0); c.restore(); }
    // Zahl als Schild, rot bei vollem und gelb bei leerem Fach
    c.font=`800 13px ${SCHRIFT}`; const t=String(v), w=c.measureText(t).width+12; rund(c,x+b-12-w,Y+9,w,17,3,voll?"#C93A22":k&&v===0?"#E9B03A":"#FFF6E4"); c.fillStyle=voll?"#fff":"#1E1D1B"; c.textAlign="center"; c.fillText(t,x+b-12-w/2,Y+22); } }

/* ---------- Maschinen ---------- */
// Alle stehen mit dem Fuß bei 0/0 hinter dem Band, etwa 50 breit und 62 hoch. p ist der Fortschritt von 0 bis 1.
// Jede Maschinenart hat ihren eigenen Lack, so findet man sie auch in einem vollen Turm wieder
const MFARBE={cut:["#2FA39A","#1F7C75"],press:["#4F7BD6","#3459AE"],seal:["#E9B63A","#BF8D1C"],equip:["#E08A3C","#B3651F"],lab:["#2B8C93","#176369"],
  giess:["#C8553A","#96391F"],ofen:["#4E8FB5","#356B8C"],fein:["#C79A3B","#96702A"],werk:["#3F8F7A","#2B6B5A"],atelier:["#2B8C93","#176369"],zert:["#E9B63A","#BF8D1C"]};
const dunkler=(h,f)=>{ const n=parseInt(h.slice(1),16); return `rgb(${[16,8,0].map(s=>Math.round(((n>>s)&255)*f)).join()})`; };
function kasten(c,x,y,w,h,f,d,r){ rund(c,x,y,w,h,r||3,f); c.save(); c.clip(); c.fillStyle=d; c.fillRect(x+w*.78,y,w*.22,h); c.fillRect(x,y+h-4,w,4); c.fillStyle="rgba(255,255,255,.18)"; c.fillRect(x,y,w,2); c.restore(); }
function maschine(c,m,W,p){ const t=animT, an=m.busy, w=an?Math.sin(t*30)*.35:0;
  c.fillStyle="rgba(40,25,10,.16)"; c.beginPath(); c.ellipse(2,1,27,4,0,0,7); c.fill();
  if(m.t==="bench") return werkbank(c,an);
  const [f,d]=MFARBE[m.t]||((m.t==="asm"||m.t==="endm")&&W.models[m.model]?[W.models[m.model].c2,dunkler(W.models[m.model].c2,.74)]:["#4C6381","#364C69"]);
  c.save(); c.translate(w,0);
  if(m.t==="cut"){ // Ein Messer fährt auf das Leder
    const s=an?Math.abs(Math.sin(t*5))*13:0; kasten(c,-24,-25,48,25,f,d); rund(c,-21,-60,5,36,2,"#A9B2C1"); rund(c,16,-60,5,36,2,"#A9B2C1"); kasten(c,-24,-64,48,9,f,d,4);
    c.fillStyle="#E8EDF4"; c.beginPath(); c.moveTo(-14,-55+s); c.lineTo(14,-55+s); c.lineTo(14,-44+s); c.lineTo(-14,-38+s); c.fill(); c.fillStyle="#7C8798"; c.fillRect(-14,-55+s,28,4); rund(c,-19,-29,38,5,2,"#A5673B"); kreis(c,-13,-12,3,"#FFE79A"); }
  else if(m.t==="press"){ const s=an?Math.pow(Math.abs(Math.sin(t*4)),3)*15:0; rund(c,-20,-52,6,42,2,"#A9B2C1"); rund(c,14,-52,6,42,2,"#A9B2C1"); kasten(c,-24,-64,48,17,f,d); rund(c,-4,-48,8,14+s,1,"#CBD3DF"); rund(c,-15,-37+s,30,8,2,"#7C8798");
    kasten(c,-24,-15,48,15,f,d); rund(c,-13,-19,26,5,2,s>9?"#FF9A5A":"#3A3A3A"); kreis(c,-15,-56,3,an?"#FFE79A":"rgba(255,255,255,.4)"); }
  else if(m.t==="asm"||m.t==="endm"){ // Greifarm über einem Fenster, in dem das Paar wächst
    const a=an?Math.sin(t*3.4):-.5, x1=-6+a*5, y1=-54, x2=x1+13+a*7, y2=-45+Math.abs(a)*4; kasten(c,-24,-37,48,37,f,d); rund(c,-19,-31,33,21,5,"#FFF6E4");
    c.save(); c.beginPath(); c.rect(-19,-31,33*Math.max(.02,an?p:1),21); c.clip(); c.globalAlpha=an?1:.35; if(m.t==="asm") cSchuh(c,m.model,-3,-20,1); else cItem(c,m.model,-3,-20); c.restore();
    rund(c,-13,-43,14,7,2,"#7C8798"); linie(c,"#A9B2C1",5,-6,-43,x1,y1,x2,y2); kreis(c,x1,y1,3.6,"#E9B03A"); linie(c,"#5A6172",2.4,x2-4,y2+7,x2-3,y2,x2+3,y2,x2+4,y2+7); }
  else if(m.t==="seal"||m.t==="zert"){ const s=an?Math.abs(Math.sin(t*4))*9:0; kasten(c,-24,-22,48,22,f,d); rund(c,-22,-62,7,42,3,"#A9B2C1"); kasten(c,-22,-64,40,10,f,d,4); rund(c,-1,-55+s,6,12,1,"#CBD3DF"); rund(c,-8,-44+s,20,8,3,"#C93A22"); kreis(c,2,-25,8,"#FFF6E4"); linie(c,"#1F7A55",2.4,-2,-25,1,-22,6,-28); }
  else if(m.t==="equip"){ kasten(c,-24,-30,48,30,f,d); c.save(); c.translate(0,-42); c.rotate(an?t*1.6:0); kreis(c,0,0,18,"#FFF6E4"); c.strokeStyle="#8F4E16"; c.lineWidth=1.6; c.beginPath(); for(let k=-2;k<=2;k++){ const q=Math.sqrt(324-k*k*49); c.moveTo(-q,k*7); c.lineTo(q,k*7); c.moveTo(k*7,-q); c.lineTo(k*7,q); } c.stroke(); c.strokeStyle="#B3651F"; c.lineWidth=3.5; c.beginPath(); c.arc(0,0,17,0,7); c.stroke(); c.restore();
    c.fillStyle="#FFF6E4"; c.beginPath(); c.moveTo(0,-20); c.lineTo(8,-17); c.lineTo(8,-11); c.quadraticCurveTo(7,-6,0,-3); c.quadraticCurveTo(-7,-6,-8,-11); c.lineTo(-8,-17); c.fill(); }
  else if(m.t==="lab"){ kasten(c,-24,-20,48,20,f,d); rund(c,-22,-49,20,24,3,"#30435B"); c.strokeStyle="#7CE0A6"; c.lineWidth=1.8; c.beginPath(); for(let k=0;k<=7;k++) c.lineTo(-20+k*2.3,-37+Math.sin(k*1.5+(an?t*7:0))*5); c.stroke(); rund(c,-14,-25,4,5,1,"#7C8798");
    c.fillStyle="rgba(255,255,255,.75)"; c.beginPath(); c.moveTo(7,-52); c.lineTo(15,-52); c.lineTo(15,-42); c.lineTo(23,-22); c.lineTo(-1,-22); c.lineTo(7,-42); c.fill(); c.fillStyle="#E1987E"; c.beginPath(); c.moveTo(4,-33); c.lineTo(18,-33); c.lineTo(22,-23); c.lineTo(0,-23); c.fill(); if(an) for(let k=0;k<3;k++){ const q=(t*.9+k/3)%1; c.globalAlpha=1-q; kreis(c,11+Math.sin(k*3+t*3)*3,-34-q*22,2,"#E1987E"); } c.globalAlpha=1; }
  // Kapitel 2: jede Maschine zeigt, was in ihr passiert
  else if(m.t==="giess"){ // Ein Tiegel kippt glühendes Metall in die Form
    const k=an?.25+Math.max(0,Math.sin(t*2))*.75:0; rund(c,-22,-62,5,46,2,"#A9B2C1"); rund(c,-22,-62,34,5,2,"#A9B2C1"); c.save(); c.translate(2,-46); c.rotate(k*.8); c.fillStyle="#4A4A52"; c.beginPath(); c.moveTo(-12,-9); c.lineTo(12,-9); c.lineTo(8,8); c.lineTo(-8,8); c.fill(); rund(c,-11,-11,22,5,2,"#FF9A3D"); c.restore();
    if(k>.5) rund(c,11,-42,3.5,22,1,"#FFB84D"); kasten(c,-24,-20,48,20,f,d); rund(c,2,-24,18,7,2,"#3A3A3A"); rund(c,5,-23,12,3,1,an?"#FF9A3D":"#6B6F7B"); }
  else if(m.t==="ofen"){ // Kuppelofen, vorn glüht die Glaskugel
    c.fillStyle=f; c.beginPath(); c.moveTo(-24,0); c.lineTo(-24,-28); c.arc(0,-28,24,Math.PI,0); c.lineTo(24,0); c.fill(); c.fillStyle=d; c.fillRect(13,-28,11,28); rund(c,-6,-64,12,14,2,"#7C8798"); c.fillStyle="#3A2418"; c.beginPath(); c.moveTo(-14,-7); c.lineTo(-14,-22); c.arc(0,-22,14,Math.PI,0); c.lineTo(14,-7); c.fill();
    c.globalAlpha=an?.75+Math.sin(t*7)*.25:.35; kreis(c,0,-17,10,"#FF8A3D"); kreis(c,0,-16,6,"#FFE07A"); c.globalAlpha=1; kreis(c,0,-19,5.5,"rgba(190,230,245,.85)"); }
  else if(m.t==="fein"||m.t==="werk"){ // Zahnräder: eins wird gefräst, drei werden ein Uhrwerk
    const rad=(x,y,r,z,w,fa)=>{ c.save(); c.translate(x,y); c.rotate(w); c.fillStyle=fa; for(let q=0;q<z;q++){ c.rotate(Math.PI*2/z); c.fillRect(-r*.16,-r*1.28,r*.32,r*.5); } kreis(c,0,0,r,fa); kreis(c,0,0,r*.38,"#FFF6E4"); c.restore(); }, a=an?t*1.8:0;
    kasten(c,-24,-22,48,22,f,d); if(m.t==="fein"){ rad(-4,-40,14,10,a,"#E9B63A"); rund(c,16,-62,5,42,2,"#A9B2C1"); rund(c,8,-46+(an?Math.sin(t*6)*3:0),14,6,2,"#7C8798"); }
    else { kreis(c,0,-41,22,"#FFF6E4"); rad(-7,-45,9,9,a,"#E9B63A"); rad(9,-38,7,7,-a*1.28,"#C98A1B"); rad(-3,-28,5,6,-a*1.8,"#A9742A"); } }
  else if(m.t==="atelier"){ // Zeichentisch mit Lampe, die Uhr liegt darauf
    rund(c,-20,-20,4,20,1,"#8A5A35"); rund(c,16,-20,4,20,1,"#8A5A35"); c.save(); c.translate(0,-28); c.rotate(-.12); rund(c,-24,-16,48,30,4,f); rund(c,-20,-13,40,24,2,"#FFF6E4"); c.restore(); kreis(c,-1,-29,8,"#2B2A26"); kreis(c,-1,-29,6,"#FFF6E4"); const w1=an?t*2:0; linie(c,"#2B2A26",1.4,-1,-29,-1+Math.sin(w1)*4.5,-29-Math.cos(w1)*4.5);
    linie(c,"#5A6172",2.6,18,-42,20,-58,8,-62); c.fillStyle="#E0472B"; c.beginPath(); c.moveTo(1,-56); c.lineTo(6,-65); c.lineTo(13,-60); c.fill(); }
  else { kasten(c,-24,-58,48,58,f,d,9); kreis(c,0,-34,19,"#E9B63A"); kreis(c,0,-34,16,"#FFF6E4"); cIcon(c,m.t,0,-34,"#364C69",m.t==="werkstatt"?(S.mw&&S.mw.phase==="bau"):an); }
  c.restore();
  if(an){ rund(c,-18,-6,36,4,2,"rgba(0,0,0,.28)"); rund(c,-18,-6,Math.max(4,36*p),4,2,"#fff"); } }
function werkbank(c,an){ const s=an?Math.sin(animT*14)*3:0;
  // Mitarbeiter mit Nähmaschine
  rund(c,-16,-38,20,28,7,"#2A55B5"); kreis(c,-6,-47,9,"#E8B98F"); c.fillStyle="#3A2A1E"; c.beginPath(); c.arc(-6,-49,9.2,Math.PI,0); c.fill(); c.fillRect(-15.2,-50,3.5,6);
  rund(c,-24,-15,48,5,2,"#C48A54"); c.fillStyle="#8A5A35"; c.fillRect(-21,-10,5,10); c.fillRect(16,-10,5,10); rund(c,4,-19,18,4,1,"#3A4152"); rund(c,17,-34,5,16,2,"#3A4152"); rund(c,3,-35,19,7,3,"#3A4152"); linie(c,"#CBD3DF",1.8,6,-28,6,-22+s*.7); linie(c,"#2A55B5",5,-3,-30,4,-21+s*.5); kreis(c,5,-20+s*.5,2.6,"#E8B98F"); }
// Blase über einer Maschine, die steht. Erst nach ein paar Sekunden, sonst blinkt es bei jedem Handgriff.
function blase(c,x,y,art,was){ const h=Math.sin(animT*4)*1.5; c.save(); c.translate(x,y+h); const f=art==="block"?"#C93A22":art==="full"?"#E9B03A":"#fff";
  c.fillStyle="rgba(40,25,10,.2)"; c.beginPath(); c.arc(1,2.5,13,0,7); c.fill(); c.fillStyle=f; c.beginPath(); c.arc(0,0,13,0,7); c.moveTo(-5,10); c.lineTo(0,19); c.lineTo(5,10); c.fill();
  if(art==="wait"){ c.scale(.85,.85); cItem(c,was,0,0); c.scale(1/.85,1/.85); kreis(c,10,-10,6,"#C93A22"); c.fillStyle="#fff"; c.font=`800 9px ${SCHRIFT}`; c.textAlign="center"; c.fillText("?",10,-6.8); }
  else if(art==="full") linie(c,"#5B3A06",2.6,-5,0,-1.5,4,5.5,-4);
  else { c.fillStyle="#fff"; c.font=`800 17px ${SCHRIFT}`; c.textAlign="center"; c.fillText("!",0,6); } c.restore(); }
// Nur der nächste freie Platz ist ein Kasten, die anderen ein leises Plus. Sieben Kästen je Etage waren Unruhe ohne Aussage.
function plusPlatz(c,x,y,gross){ if(!gross){ linie(c,"rgba(30,27,22,.2)",2,x-4,y,x+4,y); linie(c,"rgba(30,27,22,.2)",2,x,y-4,x,y+4); return; }  c.strokeStyle="rgba(30,27,22,.22)"; c.lineWidth=1.4; c.setLineDash([4,4]); c.strokeRect(x-17,y-17,34,34); c.setLineDash([]); linie(c,"rgba(30,27,22,.5)",2,x-5,y,x+5,y); linie(c,"rgba(30,27,22,.5)",2,x,y-5,x,y+5); }
