// Die großen Momente als Szenen: Kapitelwechsel, Verkauf, Finale, und Bilder über den wichtigen Fenstern
/* ================= Szenen ================= */
// Vorher standen hier ein paar Zeilen auf Schwarz. Wer eine Stunde gebaut hat, soll sehen, was daraus geworden ist.
const SZ_NACHT=["#1B1646","#54408F","#E07A8C"], SZ_ABEND=["#4B3F9C","#D9709A","#FFC07A"];

// Legt eine Zeichenfläche hinter den Text und malt, solange das Element da ist
function szene(el,male){ const cv=document.createElement("canvas"); cv.className="szene"; el.prepend(cv); const c=cv.getContext&&cv.getContext("2d"); if(!c) return; const t0=performance.now();
  const bild=()=>{ if(!cv.isConnected) return; requestAnimationFrame(bild); const d=Math.min(2,window.devicePixelRatio||1), w=el.clientWidth, h=el.clientHeight; if(cv.width!==Math.round(w*d)||cv.height!==Math.round(h*d)){ cv.width=Math.round(w*d); cv.height=Math.round(h*d); }
    c.setTransform(d,0,0,d,0,0); male(c,w,h,(performance.now()-t0)/1000); }; bild(); }
const weg=p=>{ p=Math.max(0,Math.min(1,p)); return 1-Math.pow(1-p,3); };   // schnell los, weich an
const stell=(c,x,y,s,male)=>{ c.save(); c.translate(x,y); c.scale(s,s); male(c); c.restore(); };

function szHimmel(c,w,h,boden,farben,t){ const g=c.createLinearGradient(0,0,0,boden); farben.forEach((f,i)=>g.addColorStop(i/2,f)); c.fillStyle=g; c.fillRect(0,0,w,h);
  if(farben===SZ_NACHT) for(let i=0;i<60;i++){ c.globalAlpha=.35+.45*Math.sin(t*1.3+i*2.1)**2; kreis(c,hsh(i,1,41)*w,hsh(i,2,41)*boden*.62,.6+hsh(i,3,41)*1.1,"#fff"); } c.globalAlpha=1; }
function szFerne(c,w,boden,hoch,f,licht,salz,t){ const n=Math.ceil(w/34); for(let k=0;k<n;k++){ const bw=w/n, bh=hoch*(.35+hsh(k,salz,1)*.65), x=k*bw; c.fillStyle=f; c.fillRect(x,boden-bh,bw-2,bh); if(hsh(k,salz,2)>.7) c.fillRect(x+bw*.42,boden-bh-16,3,16);
    if(licht) for(let r=0;r<bh/13-1;r++) for(let q=0;q<3;q++) if(hsh(k*3+q,r,salz)>.6){ c.globalAlpha=licht*(.6+.4*Math.sin(t+k+r)); c.fillStyle="#FFD27A"; c.fillRect(x+5+q*(bw-10)/3,boden-bh+7+r*13,4,6); } c.globalAlpha=1; } }
function szStrasse(c,w,h,boden){ c.fillStyle="#EBD9B8"; c.fillRect(0,boden,w,8); c.fillStyle="#3B3563"; c.fillRect(0,boden+8,w,h); c.fillStyle="rgba(255,255,255,.35)"; for(let x=10;x<w;x+=44) c.fillRect(x,boden+34,24,3); }
// Ein Stempel, der von oben aufschlägt
function szStempel(c,x,y,p,s){ if(p<=0) return; const k=p<1?2.4-1.4*weg(p):1; c.save(); c.globalAlpha=Math.min(1,p*2); c.translate(x,y); c.rotate(-.16); c.scale(k*s,k*s); c.font=`800 17px ${SCHRIFT}`; const b=c.measureText(TX.x_sz_verkauft).width+20;
  rund(c,-b/2,-15,b,30,7,"#E4572E"); c.strokeStyle="#fff"; c.lineWidth=2; c.beginPath(); c.roundRect(-b/2+3,-12,b-6,24,5); c.stroke(); c.fillStyle="#fff"; c.textAlign="center"; c.fillText(TX.x_sz_verkauft,0,6); c.restore(); }
function szFeuerwerk(c,w,h,t,n){ for(let i=0;i<n;i++){ const T=1.9, z=t/T+i/n, nr=Math.floor(z), p=z-nr, x=w*(.12+hsh(nr,i,51)*.76), y=h*(.1+hsh(nr,i,52)*.3), r=w*(.1+hsh(nr,i,53)*.1)*weg(p*1.3), f=["#FFD56B","#FF8A6B","#8FD0F2","#C9A6FF","#8FE0B0"][Math.floor(hsh(nr,i,54)*5)];
    if(p<.12){ c.globalAlpha=.8; linie(c,"#FFE3A0",2,x,h*.7-(h*.7-y)*p/.12,x,h*.7-(h*.7-y)*p/.12+14); c.globalAlpha=1; continue; }
    c.globalAlpha=Math.max(0,1-p); for(let q=0;q<14;q++){ const a=q*Math.PI/7; kreis(c,x+Math.cos(a)*r,y+Math.sin(a)*r+p*p*26,2.6,f); if(q%2) kreis(c,x+Math.cos(a)*r*.6,y+Math.sin(a)*r*.6+p*p*26,1.8,"#fff"); } } c.globalAlpha=1; }

// Nova Harbor bei Nacht, einmal vorgezeichnet, dann nur noch vorbeigezogen
let szHafen=null;
function szSkyline(c,w,boden,s,x){ const d=Math.min(2,window.devicePixelRatio||1); if(!szHafen||szHafen.s!==s){ const o=document.createElement("canvas"); o.width=Math.ceil(K3_WW*s*d); o.height=Math.ceil(K3_GY*s*d); const k=o.getContext("2d");
    for(const b of K3_GEB){ k.setTransform(s*d,0,0,s*d,b.x*s*d,(K3_GY-b.h)*s*d); k3Stil(k,b,"tag"); }
    k.setTransform(1,0,0,1,0,0); k.globalCompositeOperation="source-atop"; k.fillStyle="rgba(38,28,96,.62)"; k.fillRect(0,0,o.width,o.height); k.globalCompositeOperation="source-over";
    for(const b of K3_GEB){ k.setTransform(s*d,0,0,s*d,b.x*s*d,(K3_GY-b.h)*s*d); k3Stil(k,b,"licht"); } szHafen={s,o}; }
  c.drawImage(szHafen.o,-x,boden-K3_GY*s,K3_WW*s,K3_GY*s); }

const szBoden=h=>Math.round(h*.8);
// Kapitel 3: deine drei Firmen stehen nebeneinander und bekommen nacheinander den Stempel. seit[i] ist der Moment des Stempels.
function szVerkauf(seit){ return (c,w,h,t)=>{ const b=szBoden(h), s=Math.min(1.35,w/330), jetzt=performance.now()/1000; szHimmel(c,w,h,b,SZ_NACHT,t); szFerne(c,w,b,h*.26,"#3E3478",.5,5,t); szStrasse(c,w,h,b);
    [[.19,56,1,c=>eigenesHaus(c,t)],[.52,0,1.12,c=>manufaktur(c,t)],[.83,24,1.12,c=>boutique(c)]].forEach(([x,fuss,k,male],i)=>{ stell(c,w*x,b-fuss*s*k,s*k,male); if(seit[i]) szStempel(c,w*x,b-46*s,(jetzt-seit[i])/.28,Math.min(1,w/390)); }); }; }
function szKapitel3(c,w,h,t){ const b=szBoden(h), s=Math.round(h*.6/K3_GY*1000)/1000, lang=K3_WW*s-w; szHimmel(c,w,h,b,SZ_NACHT,t); szFerne(c,w,b,h*.34,"#4A3F8C",.3,9,t); szSkyline(c,w,b,s,Math.max(0,lang-t*70)); szStrasse(c,w,h,b); }
// Kapitel 2: Abend in der Oberstadt, Scheinwerfer der Fashion Week, deine Manufaktur wächst aus dem Boden
function szKapitel2(c,w,h,t){ const b=szBoden(h), s=Math.min(2.5,w/170); szHimmel(c,w,h,b,SZ_ABEND,t); szFerne(c,w,b,h*.34,"#8A62A8",0,3,t); szFerne(c,w,b,h*.2,"#5A4A8C",.6,7,t);
  for(const [x,a] of [[.16,.22],[.84,-.22]]){ const r=a+Math.sin(t*.9+x*5)*.14; c.save(); c.translate(w*x,b); c.rotate(r); const g=c.createLinearGradient(0,0,0,-h*.7); g.addColorStop(0,"rgba(255,240,190,.5)"); g.addColorStop(1,"rgba(255,240,190,0)"); c.fillStyle=g; c.beginPath(); c.moveTo(-6,0); c.lineTo(-46,-h*.7); c.lineTo(46,-h*.7); c.lineTo(6,0); c.fill(); c.restore(); }
  c.save(); c.beginPath(); c.rect(0,0,w,b); c.clip(); stell(c,w/2,b+(1-weg(t/1.1))*130*s,s,c=>manufaktur(c,t)); c.restore(); szStrasse(c,w,h,b); for(const x of [.12,.88]) stell(c,w*x,b-6,s*.7,c=>baum(c,0,-16,18,1)); }
// Finale: mit jeder Zeile kommt dazu, was du gebaut hast. Zum Schluss der höchste Turm mit deinem Schuh.
function szAufstieg(seit){ return (c,w,h,t)=>{ const b=szBoden(h), s=Math.min(1.25,w/340), jetzt=performance.now()/1000, da=i=>seit[i]?weg((jetzt-seit[i])/.9):0; szHimmel(c,w,h,b,SZ_NACHT,t); if(da(3)) szFeuerwerk(c,w,h,t,4);
    c.save(); c.beginPath(); c.rect(0,0,w,b); c.clip(); const sk=Math.round(h*.4/K3_GY*1000)/1000; if(da(2)){ c.save(); c.translate(0,(1-da(2))*h*.45); szSkyline(c,w,b,sk,K3_WW*sk*.4); c.restore(); }
    if(da(3)){ const g=K3_GEB.find(x=>x.id==="goldhorn"), k=h*.5/g.h; stell(c,w/2-g.w*k/2,b-g.h*k+(1-da(3))*h*.6,k,c=>{ k3Stil(c,g,"tag"); k3Stil(c,g,"licht"); kreis(c,g.w/2,g.h*.16,g.w*.23,"#FFF6E4"); cShoe(c,g.w/2,g.h*.16,"#E4572E",g.w/68,false); }); }
    if(da(0)) stell(c,w*.17,b-56*s+(1-da(0))*180*s,s,c=>eigenesHaus(c,t,1)); if(da(1)) stell(c,w*.84,b+(1-da(1))*180*s,s*1.1,c=>manufaktur(c,t)); c.restore(); szStrasse(c,w,h,b); }; }

// Kapitelkarte: Bild, Kapitel, Titel. Ein Tipp geht weiter, sonst geht es von selbst.
function kapitelKarte(kap,titel,male,danach){ paused=true; setPauseUI(); const el=document.createElement("div"); el.id="k3intro"; document.body.appendChild(el);
  el.innerHTML=`<div class="z kap">${kap}</div><div class="z ktitel">${titel}</div><div class="weiter">${TX.k3_ue_tippen}</div>`; szene(el,male); let fertig=false;
  const ende=()=>{ if(fertig) return; fertig=true; el.classList.remove("an"); setTimeout(()=>el.remove(),900); paused=false; setPauseUI(); danach(); };
  setTimeout(()=>el.classList.add("an"),30); el.querySelectorAll(".z").forEach((z,i)=>setTimeout(()=>z.classList.add("an"),700+i*350)); setTimeout(ende,4600); el.onclick=ende; }

/* ---------- Bilder über den Fenstern ---------- */
// Ein Blick, und man weiß, worum es geht. Der Text darunter erklärt nur noch den Rest.
const mbHimmel=(c,f,boden)=>{ szHimmel(c,330,132,boden||112,f,0); };
const mbWiese=(c,y)=>{ c.fillStyle="#B5D585"; c.fillRect(0,y,330,140); c.fillStyle="#F4E9CF"; c.fillRect(0,y,330,5); };
const mbBande=(c,x,y,s)=>stell(c,x,y,s,c=>{ c.fillStyle="rgba(30,20,60,.25)"; c.beginPath(); c.ellipse(0,14,11,3.5,0,0,7); c.fill(); rund(c,-10,-6,20,20,5,"#2B2450"); kreis(c,0,-11,10,"#2B2450"); rund(c,-7,-14,14,6,3,"#F0C39A"); kreis(c,-3,-11,1.4,"#2B2450"); kreis(c,3,-11,1.4,"#2B2450"); });
const MOMENTE={
  fac:c=>{ stell(c,-90,-5,1,c=>{ raum(c,0,0); band(c,BAND_Y,0); [["cut",105],["press",205],["asm",305],["seal",400]].forEach(([t,x])=>stell(c,x,BAND_Y-5,1,c=>maschine(c,{t,model:"runner",busy:true},{models:MODELS},.4))); for(const [k,x] of [["leder",60],["schaft",155],["sohle",255],["runner",352],["runner",450]]) cItem(c,k,x,BAND_Y-4); c.fillStyle="#8C3827"; c.fillRect(0,FH-5,500,40); }); },
  ch2:c=>{ mbHimmel(c,SZ_ABEND); szFerne(c,330,112,74,"#8A62A8",0,3,0); szFerne(c,330,112,44,"#5A4A8C",.8,7,0); mbWiese(c,112); stell(c,165,114,.86,c=>manufaktur(c,0)); for(const x of [60,92,244,280]) baum(c,x,104,12,x%3); },
  raid:c=>{ mbHimmel(c,SZ_NACHT); szFerne(c,330,112,60,"#3E3478",.7,5,0); mbWiese(c,108); stell(c,84,84,1.05,c=>versteck(c,0,true)); mbBande(c,162,100,1.35); mbBande(c,204,106,1.35); mbBande(c,246,100,1.35); },
  fake:c=>{ mbHimmel(c,SZ_KLAR); szFerne(c,330,112,54,"#A9C6EC",0,5,0); mbWiese(c,108); stell(c,100,88,1.15,laden); stell(c,228,92,1.1,c=>{ schatten(c,-30,-24,60,44,3); rund(c,-30,-24,60,44,3,"#E7DDCC"); markise(c,-33,-34,66,16,"#B8432F"); cShoe(c,0,2,"#E4572E",1.1,false); rund(c,-19,9,38,14,3,"#B8432F"); c.fillStyle="#fff"; c.font=`800 10px ${SCHRIFT}`; c.textAlign="center"; c.fillText("FAKE",0,19.5); }); },
  fwgo:c=>{ const g=c.createLinearGradient(0,0,0,132); g.addColorStop(0,"#2B2450"); g.addColorStop(1,"#7A4A9C"); c.fillStyle=g; c.fillRect(0,0,330,132);
    for(const [x,r] of [[60,.35],[130,.12],[200,-.12],[270,-.35]]){ c.save(); c.translate(x,0); c.rotate(-r); c.fillStyle="rgba(255,240,190,.2)"; c.beginPath(); c.moveTo(-5,0); c.lineTo(-30,140); c.lineTo(30,140); c.lineTo(5,0); c.fill(); c.restore(); rund(c,x-8,0,16,8,3,"#1A1438"); }
    c.fillStyle="#F4E9CF"; c.beginPath(); c.moveTo(118,66); c.lineTo(212,66); c.lineTo(262,132); c.lineTo(68,132); c.fill(); c.fillStyle="#E4572E"; c.beginPath(); c.moveTo(146,66); c.lineTo(184,66); c.lineTo(206,132); c.lineTo(124,132); c.fill();
    for(let k=0;k<7;k++) for(const q of [0,1]){ const x=q?250+k*16:80-k*16; kreis(c,x,112-k*3,8,k%2?"#3E3478":"#1F1842"); rund(c,x-10,119-k*3,20,20,6,k%2?"#3E3478":"#1F1842"); } cShoe(c,165,94,"#2E6FE4",3.1,false); cShoe(c,165,60,"#1F9E6E",1.5,true); },
  flagship:c=>{ mbHimmel(c,SZ_ABEND); szFerne(c,330,112,60,"#8A62A8",0,5,0); mbWiese(c,108); stell(c,165,88,1.05,c=>flagship(c,false)); for(const x of [70,100,236,268]) baum(c,x,100,12,x%3); },
  uhr:c=>{ const g=c.createRadialGradient(165,66,6,165,66,170); g.addColorStop(0,"#7A5BC0"); g.addColorStop(1,"#2B2450"); c.fillStyle=g; c.fillRect(0,0,330,132); for(let k=0;k<16;k++){ const a=k*Math.PI/8; linie(c,"rgba(255,227,160,.28)",3,165+Math.cos(a)*58,66+Math.sin(a)*58,165+Math.cos(a)*(74+k%2*16),66+Math.sin(a)*(74+k%2*16)); }
    rund(c,145,-6,40,144,6,"#8A5A35"); rund(c,151,-6,28,144,4,"#A9744A"); kreis(c,165,66,45,"#C98A1B"); kreis(c,165,66,41,"#F2D38A"); kreis(c,165,66,36,"#FFFDF8"); for(let k=0;k<12;k++){ const a=k*Math.PI/6; linie(c,"#2B2450",k%3?1.6:3.4,165+Math.sin(a)*28,66-Math.cos(a)*28,165+Math.sin(a)*32,66-Math.cos(a)*32); } kreis(c,165,82,9,"#EFE0FF"); c.strokeStyle="#C98A1B"; c.lineWidth=2; c.beginPath(); c.arc(165,82,9,0,7); c.stroke(); linie(c,"#C98A1B",1.6,158,82,172,82); linie(c,"#C98A1B",1.6,165,75,165,89); linie(c,"#2B2450",4,165,66,152,52); linie(c,"#2B2450",3,165,66,184,48); kreis(c,165,66,3.6,"#E4572E"); rund(c,209,61,8,10,2,"#C98A1B"); },
  hafen:c=>{ mbHimmel(c,SZ_ABEND); szFerne(c,330,112,70,"#8A62A8",0,9,0); const s=.125; for(const b of K3_GEB.filter(b=>b.x>1150&&b.x<2760)) stell(c,(b.x-1150)*s*1.64,112-b.h*s,s*1.3,c=>{ c.scale(1,1/1.3); k3Stil(c,b,"tag"); k3Stil(c,b,"licht"); }); c.fillStyle="#3F9BD0"; c.fillRect(0,112,330,20); c.fillStyle="rgba(255,255,255,.4)"; for(let k=0;k<14;k++) c.fillRect(8+k*24,117+k%3*4,12,2); }};
const SZ_KLAR=["#4FA8E8","#A9DBF5","#FFEBC9"];
const MOMENT_ZU={ch2haus:"ch2",mw:"uhr",mwbau:"uhr",mwbereit:"uhr"};
function momentBild(key){ const k=MOMENT_ZU[key]||key; return MOMENTE[k]?alsBild("moment"+k,330,132,MOMENTE[k],"moment"):""; }
