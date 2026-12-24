// Bilder für die Stadt: Boden, Häuser, Bäume, Hafen, Fabriken, Läden und das eigene Haus
/* ================= Stadt: Bilder ================= */
// Gerechnet wird in Hundertsteln eines Feldes. So bleibt alles gleich, egal wie breit das Handy ist.
const feld=(c,x,y,zeichne)=>{ c.save(); c.translate(x*T,y*T); c.scale(T/100,T/100); zeichne(c); c.restore(); };
const schatten=(c,x,y,w,h,r)=>rund(c,x+7,y+9,w,h,r||4,"rgba(45,50,80,.22)");
const DAECHER_STADT=[["#E0634A","#C24E38"],["#EE9552","#D67B3A"],["#5F93C4","#4A7AA8"],["#58A58C","#458A74"],["#E9B84C","#CF9C33"],["#9A7CC0","#8065A6"]];
const WAENDE_STADT=["#FFF1D8","#FBE3CC","#EAF0F6","#FFF8EA"];
// Die Oberstadt: gleiche Häuser, feinere Farben
const DAECHER_FEIN=[["#4A4680","#3A3668"],["#6A5C96","#574A80"],["#C9A24A","#AF8937"],["#5E7C96","#4B667E"]];

function baum(c,x,y,r,k){ c.fillStyle="rgba(45,60,60,.2)"; c.beginPath(); c.ellipse(x+5,y+7,r,r*.9,0,0,7); c.fill();
  const [a,b]=[["#4E9B55","#71BB66"],["#3F8C5C","#5FAE74"],["#7BA946","#9DC75F"]][k%3]; kreis(c,x,y,r,a); kreis(c,x-r*.22,y-r*.26,r*.66,b); kreis(c,x-r*.36,y-r*.42,r*.24,"rgba(255,255,255,.28)"); }

// Ein Haus schräg von oben: Dach mit First, darunter die Vorderseite mit Fenstern
function stadtHaus(c,x,y,w,d,z,fein){ const [hell,dunkel]=(fein?DAECHER_FEIN:DAECHER_STADT)[Math.floor(z(1)*(fein?4:6))], wand=fein?"#F6EEDF":WAENDE_STADT[Math.floor(z(2)*4)], front=Math.min(d*.46,24+z(3)*14), dach=d-front, flach=z(4)>.66;
  schatten(c,x,y,w,d,4); rund(c,x,y+dach-6,w,front+6,[0,0,3,3],wand); c.fillStyle="rgba(60,50,90,.13)"; c.fillRect(x,y+dach,w,5);
  // Fenster und Tür
  const n=Math.max(2,Math.round(w/20)), s=w/n, tuer=Math.floor(z(5)*n);
  for(let i=0;i<n;i++){ const fx=x+s*i+s/2; if(i===tuer) rund(c,fx-5,y+d-15,10,15,[3,3,0,0],dunkel); else { rund(c,fx-5,y+dach+9,10,Math.min(12,front-14),2,"#7FA9C9"); c.fillStyle="rgba(255,255,255,.5)"; c.fillRect(fx-5,y+dach+9,4,Math.min(12,front-14)); } }
  if(flach){ rund(c,x-2,y,w+4,dach,4,dunkel); rund(c,x+3,y+4,w-6,dach-9,3,hell);
    if(z(6)>.5){ rund(c,x+w*.18,y+dach*.24,w*.3,dach*.4,3,"#8CC26F"); kreis(c,x+w*.26,y+dach*.42,5,"#5E9A4C"); kreis(c,x+w*.38,y+dach*.5,4,"#5E9A4C"); }
    rund(c,x+w*.62,y+dach*.26,w*.2,dach*.3,2,"#F3F0EA"); c.fillStyle="rgba(60,50,90,.25)"; c.fillRect(x+w*.62,y+dach*.5,w*.2,dach*.1); }
  else { rund(c,x-3,y,w+6,dach*.5,[4,4,0,0],dunkel); rund(c,x-3,y+dach*.45,w+6,dach*.55,[0,0,3,3],hell);
    c.strokeStyle="rgba(60,30,40,.13)"; c.lineWidth=1.5; for(let q=8;q<w;q+=9){ c.beginPath(); c.moveTo(x+q,y+2); c.lineTo(x+q,y+dach-2); c.stroke(); }
    c.fillStyle="rgba(255,255,255,.45)"; c.fillRect(x-3,y+dach*.45-1,w+6,2.5);
    if(z(6)>.4){ const kx=x+w*(.2+z(7)*.5); c.fillStyle="rgba(45,40,70,.25)"; c.fillRect(kx+3,y+dach*.2+4,10,12); rund(c,kx,y+dach*.12,10,13,1,"#F3E4D0"); c.fillStyle="#8A5A4A"; c.fillRect(kx+2,y+dach*.12+2,6,4); } } }

// Häuserblöcke zwischen den Straßen. Wo ein Laden, eine Fabrik oder ein Versteck steht, bleibt Platz, sonst liegt alles übereinander.
function stadtBlock(c,x0,y0,x1,y1,frei,salz,fein){ const L0=x0*100, R=x1*100, O=y0*100, U=y1*100, h=U-O, Z=(a,b)=>k=>hsh(Math.round(a),Math.round(b)+salz,k);
  rund(c,L0-6,O-6,R-L0+12,h+12,20,fein?"#EFE6D2":"#F4E9CF"); rund(c,L0+4,O+4,R-L0-8,h-8,14,fein?"#B9CF94":"#B5D585");
  c.fillStyle="rgba(255,255,255,.16)"; for(let k=0;k<Math.round((R-L0)*h/4200);k++) c.fillRect(L0+14+hsh(k,salz,31)*(R-L0-30),O+14+hsh(k,salz,32)*(h-28),7,2.5);
  const belegt=(x,y,w,d)=>frei.some(f=>x<f.x+f.w&&x+w>f.x&&y<f.y+f.h&&y+d>f.y), reihen=Math.max(1,Math.floor((h-10)/92)), rh=(h-20)/reihen;
  for(let r=0;r<reihen;r++){ let x=L0+14; const y=O+12+r*rh; let i=0;
    while(x<R-55){ const z=Z(x,y+i*7), w=Math.min(56+z(0)*34,R-14-x), d=Math.min(rh-14,64+z(8)*16), park=z(9)<.14;
      if(w<44) break;
      const steht=belegt(x-4,y-4,w+10,d+10);
      // Passt hier kein Haus, geht es ein Stück weiter, sonst bliebe halb leerer Rasen
      if(steht){ if(z(23)>.45){ const br=9+z(18)*6, bx=x+br, by=y+14+z(14)*(rh-40); if(!belegt(bx-br-3,by-br-3,br*2+6,br*2+6)) baum(c,bx,by,br,Math.floor(z(22)*3)); } x+=24; i++; continue; }
      if(!park) stadtHaus(c,x,y+(rh-14-d)*.5,w,d,z,fein);
      else for(let q=0;q<3;q++){ const bx=x+12+z(10+q)*(w-20), by=y+12+z(14+q)*(rh-30), br=10+z(18+q)*6; if(!belegt(bx-br,by-br,br*2,br*2)) baum(c,bx,by,br,Math.floor(z(22+q)*3)); }
      x+=w+13; i++; } } }

function zebra(c,x,y,quer){ c.fillStyle="rgba(255,255,255,.72)"; for(let k=-2;k<=2;k++) quer?c.fillRect(x-7,y+k*11-3,14,6):c.fillRect(x+k*12-3,y-7,6,14); }
function strassen(c,xs,ys,h){ c.fillStyle="#737A8C"; xs.forEach(r=>c.fillRect(r*100-34,0,68,h)); ys.forEach(r=>c.fillRect(0,r*100-30,W*100,60));
  c.strokeStyle="rgba(255,255,255,.6)"; c.lineWidth=3; c.setLineDash([16,18]); xs.forEach(r=>{ c.beginPath(); c.moveTo(r*100,0); c.lineTo(r*100,h); c.stroke(); }); ys.forEach(r=>{ c.beginPath(); c.moveTo(0,r*100); c.lineTo(W*100,r*100); c.stroke(); }); c.setLineDash([]);
  // Kreuzungen: Mittelstreifen weg, Zebrastreifen hin
  xs.forEach(x=>ys.forEach(y=>{ c.fillStyle="#737A8C"; c.fillRect(x*100-34,y*100-30,68,60); if(x>1&&x<8){ zebra(c,x*100,y*100-41); zebra(c,x*100,y*100+41); zebra(c,x*100-45,y*100,true); zebra(c,x*100+45,y*100,true); } })); }

const HAFEN={x:5.02,y:.06,w:2.96,h:.74};
// Welche Flecken im Boden frei bleiben: Bauplätze samt Namen, Quellen, Verstecke, der Turm
function freieFlecken(){ const a=[{x:HAFEN.x*100-20,y:-10,w:HAFEN.w*100+40,h:HAFEN.h*100+24},{x:HQ.x*100-60,y:HQ.y*100-110,w:120,h:170}];
  S.districts.forEach(d=>{ if(d.nest===undefined) for(const o of [ladenOrt(d),boutiqueOrt(d)]) a.push({x:o.x*100-42,y:o.y*100-50,w:84,h:80}); a.push({x:d.x*100-50,y:d.y*100+26,w:100,h:30}); });
  S.sources.forEach(s=>a.push({x:s.x*100-52,y:s.y*100-66,w:104,h:112})); S.nests.forEach(n=>a.push({x:n.x*100-48,y:n.y*100-50,w:96,h:96})); return a; }
function stadtBoden(c){ c.fillStyle="#A9CC7C"; c.fillRect(0,0,W*100,H*100); const xs=[-.6,...ROADS_X,W+.6], ys=[-.4,...ROADS_Y,H+.4], frei=freieFlecken();
  for(let i=0;i<xs.length-1;i++) for(let k=0;k<ys.length-1;k++) stadtBlock(c,xs[i]+.4,ys[k]+.36,xs[i+1]-.4,ys[k+1]-.36,frei,i*7+k*13);
  strassen(c,ROADS_X,ROADS_Y,H*100);
  // Hafenbecken mit Kai
  const h=HAFEN; rund(c,h.x*100-8,h.y*100-8,h.w*100+16,h.h*100+18,12,"#D9C49A"); rund(c,h.x*100,h.y*100,h.w*100,h.h*100,8,"#4FA6D8"); rund(c,h.x*100,h.y*100,h.w*100,14,[8,8,0,0],"rgba(20,60,110,.22)");
  c.fillStyle="#A9794C"; for(const q of [92,200]){ c.fillRect(h.x*100+q,h.y*100+34,12,46); c.fillStyle="#8C6038"; c.fillRect(h.x*100+q,h.y*100+34,3,46); c.fillStyle="#A9794C"; } }
// Wellen und Boote bewegen sich, der Rest des Bodens liegt still
function hafenLeben(c,t){ feld(c,HAFEN.x,HAFEN.y,c=>{ for(let k=0;k<7;k++){ const x=12+k*41+Math.sin(t*.8+k)*5; linie(c,"rgba(255,255,255,.55)",2.5,x,18+(k%3)*20,x+13,18+(k%3)*20); }
  for(const [x,y,f,ph] of [[44,44,"#E4572E",0],[150,38,"#F2B441",2],[252,46,"#FFFDF8",4]]){ const by=y+Math.sin(t*1.4+ph)*2; c.fillStyle="rgba(15,50,90,.25)"; c.beginPath(); c.ellipse(x+3,by+5,27,10,0,0,7); c.fill();
    c.fillStyle=f; c.beginPath(); c.moveTo(x-26,by-9); c.lineTo(x+14,by-9); c.quadraticCurveTo(x+30,by,x+14,by+9); c.lineTo(x-26,by+9); c.closePath(); c.fill(); rund(c,x-17,by-5,17,10,2,f==="#FFFDF8"?"#5F93C4":"#FFF3DC"); } }); }

// Fabrik für einen Rohstoff: Sägezahndach, Schornstein und groß drauf, was es dort gibt
const FABRIK={leder:["#B8774A","#96592F"],gummi:["#5E6474","#454A59"],metall:["#7E93AB","#62768D"],sand:["#E0B662","#C2963F"]};
function fabrik(c,s,t){ const [f,d]=FABRIK[s.k]||FABRIK.metall, an=!!s.trucks; schatten(c,-46,-34,92,70,5);
  if(an) for(let k=0;k<3;k++){ const p=(t*.5+k/3)%1; c.globalAlpha=.75*(1-p); kreis(c,35+p*22,-66-p*40,6+p*9,"#fff"); } c.globalAlpha=1;
  rund(c,28,-62,13,36,[3,3,0,0],d); c.fillStyle="#FFF3DC"; c.fillRect(28,-54,13,6);
  for(let k=0;k<3;k++){ c.fillStyle=d; c.beginPath(); c.moveTo(-46+k*25,-24); c.lineTo(-46+k*25,-44); c.lineTo(-21+k*25,-24); c.fill(); c.fillStyle="#CFE6F2"; c.beginPath(); c.moveTo(-43+k*25,-26); c.lineTo(-43+k*25,-37); c.lineTo(-29+k*25,-26); c.fill(); }
  rund(c,-46,-26,92,62,[0,4,5,5],f); c.fillStyle="rgba(255,255,255,.16)"; c.fillRect(-46,-26,92,5);
  rund(c,-24,-18,48,29,8,"#FFFDF8"); c.save(); c.translate(0,-4); c.scale(1.7,1.7); cItem(c,s.k,0,0); c.restore();
  c.font="800 15px Archivo, system-ui, sans-serif"; c.textAlign="center"; c.fillStyle="#fff"; const n=TX.x_quellen[s.k]||s.k.toUpperCase(); c.fillText(n,0,29,86); }

function markise(c,x,y,w,h,f){ const n=5, s=w/n; for(let k=0;k<n;k++) rund(c,x+k*s,y,s,h,[k?0:4,k===n-1?4:0,s/2,s/2],k%2?"#FFFDF8":f); c.fillStyle="rgba(0,0,0,.1)"; c.fillRect(x,y,w,3); }
function laden(c){ schatten(c,-37,-36,74,60,5); rund(c,-37,-40,74,64,5,"#FFF6E4"); rund(c,-37,-44,74,16,5,"#178A5E"); markise(c,-40,-30,80,19,"#1F9E6E");
  rund(c,-30,-7,34,22,3,"#BFE3F2"); cShoe(c,-13,5,"#E4572E",1.05,false); rund(c,11,-7,17,31,[3,3,0,0],"#7A4A2C"); kreis(c,24,9,1.8,"#F2D38A"); }
function boutique(c){ schatten(c,-34,-36,68,58,5); rund(c,-34,-40,68,62,5,"#352D62"); rund(c,-37,-42,74,11,4,"#E0B04A"); rund(c,-25,-24,50,30,4,"#4B4284");
  kreis(c,0,-10,12,"#F2D38A"); kreis(c,0,-10,9,"#FFFDF8"); linie(c,"#352D62",2,0,-10,0,-16); linie(c,"#352D62",2,0,-10,4,-8); rund(c,-7,8,14,14,[3,3,0,0],"#E0B04A"); }
function flagship(c,uhr){ schatten(c,-46,-66,92,92,6); rund(c,-46,-66,92,92,6,"#2B2450"); rund(c,-50,-72,100,14,5,"#F2B441"); for(let r=0;r<2;r++) for(let q=0;q<4;q++) rund(c,-38+q*20,-51+r*15,15,10,2,(q+r)%3?"#FFE3A0":"#6E63A8");
  markise(c,-50,-18,100,17,"#E0A21F"); c.fillStyle="#FFE9B8"; c.fillRect(-40,1,80,25); if(uhr){ kreis(c,-14,13,9,"#C98A1B"); kreis(c,-14,13,6.5,"#fff"); } else cShoe(c,-14,14,"#E4572E",1.1,false); rund(c,14,3,18,23,[4,4,0,0],"#7A4A2C"); }
// Ein freier Bauplatz zeigt die Ware, die dort verkauft würde
function bauplatz(c,uhr){ rund(c,-32,-34,64,56,8,"rgba(255,253,248,.6)"); c.strokeStyle="rgba(43,36,80,.4)"; c.lineWidth=3; c.setLineDash([9,7]); c.beginPath(); c.roundRect(-32,-34,64,56,8); c.stroke(); c.setLineDash([]);
  c.globalAlpha=.5; if(uhr){ c.strokeStyle="#2B2450"; c.lineWidth=3.5; c.beginPath(); c.arc(0,-6,11,0,7); c.stroke(); linie(c,"#2B2450",3,0,-6,0,-12); linie(c,"#2B2450",3,0,-6,5,-4); } else cShoe(c,0,-5,"#2B2450",1.35,false); c.globalAlpha=1; }

function versteck(c,t,wach){ schatten(c,-38,-18,76,50,3); rund(c,-38,-20,76,52,3,"#6B4A3A"); c.fillStyle="rgba(0,0,0,.14)"; for(let k=-30;k<38;k+=12) c.fillRect(k,-16,2,48);
  c.fillStyle="#3E2F4F"; c.beginPath(); c.moveTo(-48,-14); c.lineTo(-6,-46); c.lineTo(48,-18); c.closePath(); c.fill(); c.fillStyle="#54406A"; c.beginPath(); c.moveTo(-48,-14); c.lineTo(-6,-46); c.lineTo(4,-16); c.closePath(); c.fill();
  // Augen im Dunkeln, wenn die Bande wach ist
  rund(c,-15,-2,30,34,[5,5,0,0],"#1E1730"); if(wach){ const zu=Math.sin(t*1.7)>.95; for(const x of [-5,5]) zu?linie(c,"#F2B441",2,x-3,10,x+3,10):kreis(c,x,10,3.4,"#F2B441"); } else kreis(c,8,16,2,"#F2B441");
  c.save(); c.translate(27,8); c.rotate(.12); rund(c,-9,-7,18,14,2,"#C98A5A"); linie(c,"#6B2A1E",2.5,-5,-3,5,4); linie(c,"#6B2A1E",2.5,5,-3,-5,4); c.restore(); }

function wachhaus(c,po,voll){ const weg=po.away; schatten(c,-26,-22,52,46,4); rund(c,-24,-20,48,44,3,weg?"#CFC8BC":"#FFFDF8");
  c.fillStyle=weg?"#9A93A0":"#178A5E"; c.beginPath(); c.moveTo(-32,-18); c.lineTo(0,-42); c.lineTo(32,-18); c.closePath(); c.fill(); if(!weg){ c.fillStyle="#2BB07E"; c.beginPath(); c.moveTo(-32,-18); c.lineTo(0,-42); c.lineTo(2,-18); c.closePath(); c.fill(); }
  rund(c,-15,-13,30,24,3,weg?"#8E8796":"#4B6A8C");
  if(!weg){ rund(c,-8,1,16,10,[5,5,0,0],"#178A5E"); kreis(c,0,-4,6.5,"#F0C39A"); rund(c,-8,-12,16,6,[4,4,0,0],"#2B2450"); }
  rund(c,30,-20,7,44,3,"rgba(43,36,80,.25)"); const h=44*Math.min(1,po.stock/voll); if(h>3) rund(c,30,24-h,7,h,3,po.stock>5?"#F2B441":"#D6452E");
  for(let k=0;k<(po.lvl||0);k++) kreis(c,-16+k*13,-46,4.5,"#F2B441"); }

// Dein Haus sieht aus wie im Turm: gleiches Dach, gleiche Etagen. Es wächst mit.
function eigenesHaus(c,t,etagen){ const n=etagen||Math.min(4,S.floors.length), eh=26, h=n*eh+16, u=56, D=dachFarbe(), arbeitet=S.floors.some(f=>f.slots.some(m=>m&&m.busy)); schatten(c,-44,u-h-12,88,h+12,4);
  if(arbeitet) for(let k=0;k<3;k++){ const p=(t*.4+k/3)%1; c.globalAlpha=.7*(1-p); kreis(c,27+p*14,u-h-46-p*34,5+p*8,"#fff"); } c.globalAlpha=1;
  rund(c,20,u-h-42,12,28,2,"#8F4634"); rund(c,-44,u-h-4,88,h+4,[0,0,4,4],"#FFF1D8");
  for(let r=0;r<n;r++){ const y=u-h+4+r*eh; c.fillStyle=D.d; c.fillRect(-44,y+eh-5,88,4); for(let q=0;q<4;q++){ const an=hsh(r,q,Math.floor(t*.4))>.22; rund(c,-37+q*20,y+2,14,16,2,an?"#FFD56B":"#8FB4CE"); } }
  rund(c,-10,u-17,20,17,[4,4,0,0],"#7A4A2C"); c.fillStyle=D.f; c.beginPath(); c.moveTo(-54,u-h); c.lineTo(-8,u-h-30); c.quadraticCurveTo(0,u-h-34,8,u-h-30); c.lineTo(54,u-h); c.closePath(); c.fill(); c.fillStyle="rgba(255,255,255,.16)"; c.beginPath(); c.moveTo(-54,u-h); c.lineTo(-8,u-h-30); c.quadraticCurveTo(0,u-h-34,0,u-h-32); c.lineTo(0,u-h); c.closePath(); c.fill();
  rund(c,-54,u-h-3,108,7,3,D.d); rund(c,-19,u-h-23,38,20,5,"#FFF6E4"); cShoe(c,0,u-h-13,"#E4572E",1.05,false); }

// Die Manufaktur in der Oberstadt: Nachtblau, Gold und eine Uhr im Giebel
function manufaktur(c,t){ schatten(c,-40,-100,80,100,4); rund(c,-40,-92,80,92,[0,0,4,4],"#3A3270"); c.fillStyle="#E0B04A"; c.beginPath(); c.moveTo(-46,-88); c.lineTo(0,-122); c.lineTo(46,-88); c.closePath(); c.fill(); rund(c,-46,-91,92,7,3,"#C98A1B");
  for(let r=0;r<2;r++) for(let q=0;q<3;q++) rund(c,-31+q*23,-58+r*20,16,13,2,hsh(r,q,Math.floor(t*.4))>.25?"#FFD56B":"#5E54A0"); rund(c,-9,-17,18,17,[4,4,0,0],"#E0B04A");
  kreis(c,0,-80,14,"#F2D38A"); kreis(c,0,-80,11,"#FFFDF8"); const w=t*.5; linie(c,"#2B2450",2.4,0,-80,Math.sin(w)*7,-80-Math.cos(w)*7); linie(c,"#2B2450",2.4,0,-80,Math.sin(w/12)*5,-80-Math.cos(w/12)*5); }

// Solange die Oberstadt gesperrt ist: vornehme Türme in der Dämmerung, davor die Schranke
function gesperrteStadt(c,t,w,h){ const g=c.createLinearGradient(0,0,0,h); g.addColorStop(0,"#2F2860"); g.addColorStop(.6,"#5A4A8C"); g.addColorStop(1,"#C77F9A"); c.fillStyle=g; c.fillRect(0,0,w,h);
  for(let L=0;L<2;L++) for(let k=0;k<(L?10:13);k++){ const n=L?10:13, bw=w/n, bh=h*((L?.2:.42)+hsh(k,L+3,1)*(L?.34:.36)), x=k*bw; c.fillStyle=L?"#2B2450":"#463C7E"; c.fillRect(x+1,h-bh-T*.3,bw-(L?5:1),bh); if(hsh(k,L,8)>.6){ c.beginPath(); c.moveTo(x+bw*.3,h-bh-T*.3); c.lineTo(x+bw*.45,h-bh-T*.6); c.lineTo(x+bw*.6,h-bh-T*.3); c.fill(); }
    if(L) for(let r=0;r<Math.floor(bh/9)-1;r++) for(let q=0;q<3;q++) if(hsh(k,r,q+20)>.5){ c.fillStyle="#FFD56B"; c.globalAlpha=.55+.35*Math.sin(t*.6+k+r*2+q); c.fillRect(x+5+q*bw*.26,h-bh-T*.3+6+r*9,bw*.13,4); c.globalAlpha=1; } }
  c.fillStyle="#737A8C"; c.fillRect(0,h-T*.32,w,T*.32); }

// Der Boden wird einmal gemalt und dann nur noch hingelegt
const bodenVorrat={};
function bodenBild(c,name,schluessel,hoehe,male){ const key=[T,DPR,schluessel].join("|"), v=bodenVorrat[name]; if(!v||v.key!==key){ const oc=document.createElement("canvas"); oc.width=Math.round(W*T*DPR); oc.height=Math.round(hoehe*T*DPR); const k=oc.getContext("2d"); k.scale(DPR*T/100,DPR*T/100); male(k); bodenVorrat[name]={key,oc}; } c.drawImage(bodenVorrat[name].oc,0,0,W*T,hoehe*T); }
