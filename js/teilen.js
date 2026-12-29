// Die Marke herzeigen: ein Bild mit Schuh, Turm und Name zum Verschicken
/* ================= Teilen ================= */
// Das Bild entsteht auf dem Gerät und geht nur dorthin, wohin der Spieler es schickt. Hochformat 4:5, das zeigen Chats und Instagram ganz.
const TB_W=1080, TB_H=1350, TB_BODEN=1196;
const TB_BREIT=(g,px)=>`${g} expanded ${px}px ${SCHRIFT}`;   // breite Schrift wie in den Überschriften, Safari kann sie nur auf diesem Weg

// So groß, dass der Name die Breite füllt, aber nie höher als hoch
function tbName(c,t,y,breit,hoch,f){ c.font=TB_BREIT(850,100); const px=Math.min(hoch,100*breit/c.measureText(t).width); c.font=TB_BREIT(850,px); c.fillStyle=f; c.textAlign="center"; c.fillText(t,TB_W/2,y+px*.36); }
function tbWolke(c,x,y,s){ c.fillStyle="rgba(255,255,255,.9)"; for(const [dx,dy,r] of [[-15,3,10],[0,-3,14],[16,3,9]]){ c.beginPath(); c.ellipse(x+dx*s,y+dy*s,r*1.3*s,r*.75*s,0,0,7); c.fill(); } }
// Der Schuh, breit ist seine Breite, y seine Unterkante
const tbSchuh=(c,x,y,breit)=>{ const sc=breit/24; cSchuh(c,"runner",x,y-7*sc,sc,SCHUH_FARBE.runner,true); };

// Dein Turm bei Tag, der Schuh steht als Reklame auf dem Dach
function tbTag(c){ const W=sohleWerk(), n=W.floors.length, hoch=ROOF+n*FH+kellerH(), s=Math.min(1.62,(n>4?720:660)/hoch), oben=TB_BODEN-hoch*s, y=oben+22*s;   // y: hier liegt der Schuh auf, knapp über dem First
  const breit=Math.min(690,(y-262)/.53);   // was zwischen Name und Dach passt
  szHimmel(c,TB_W,TB_H,TB_BODEN,SZ_KLAR,0);
  kreis(c,TB_W/2,y-breit*.16,breit*.42,"#FFF6DC");
  tbWolke(c,120,330,3.4); tbWolke(c,968,420,2.8);
  stell(c,0,TB_BODEN,3,c=>{ szFerne(c,360,0,150,"#A9C6EC",0,5,0); szFerne(c,360,0,92,"#86A9DC",0,9,0); });
  for(const x of [58,1022]) stell(c,x,TB_BODEN,3,c=>{ c.fillStyle="#7A5230"; c.fillRect(-2,-30,4,30); kreis(c,0,-42,17,"#5E9A4C"); kreis(c,-5,-48,10,"#7DB765"); });
  c.fillStyle="#EBD9B8"; c.fillRect(0,TB_BODEN,TB_W,14);
  for(const x of [-1,1]) linie(c,"#8C3827",9,TB_W/2+x*breit*.27,y,TB_W/2+x*breit*.2,oben+52*s);
  const alt=[S.haus,hits]; S.haus="sohle";
  try{ stell(c,TB_W/2-VW/2*s,oben,s,c=>hausMalen(c,W,0,0,true)); } finally{ [S.haus,hits]=alt; }
  rund(c,TB_W/2-breit*.46,y-10,breit*.92,16,3,"#1E1D1B"); tbSchuh(c,TB_W/2,y-8,breit); }

// Wer das Finale geschafft hat, zeigt den höchsten Turm von Nova Harbor bei Nacht
function tbNacht(c){ const g=K3_GEB.find(b=>b.id==="goldhorn"), k=860/g.h, b=TB_BODEN;
  szHimmel(c,TB_W,TB_H,b,SZ_NACHT,0); stell(c,0,60,3,c=>szFeuerwerk(c,360,380,1.3,5)); stell(c,0,b,3,c=>szFerne(c,360,0,130,"#41618A",.5,9,0)); szSkyline(c,TB_W,b,.42,K3_WW*.42*.4);
  stell(c,TB_W/2-g.w*k/2,b-g.h*k,k,c=>{ k3Stil(c,g,"tag"); k3Stil(c,g,"licht"); });
  kreis(c,TB_W/2,730,225,"#FFF6E4"); tbSchuh(c,TB_W/2,830,540); c.fillStyle="#EBD9B8"; c.fillRect(0,b,TB_W,14); }

function tbMalen(c){ const nacht=trFinale(); c.save(); c.lineJoin="round"; (nacht?tbNacht:tbTag)(c);
  tbName(c,markeName().toUpperCase(),142,TB_W-120,190,nacht?"#FBF8F1":"#1E1D1B");
  // Unten das Etikett: woher das Bild kommt und wo man selbst anfangen kann
  c.fillStyle="#1E1D1B"; c.fillRect(0,TB_BODEN+14,TB_W,TB_H); c.textAlign="left"; c.fillStyle="#FBF8F1"; c.font=TB_BREIT(800,38); c.fillText("BEDROOM BRAND",60,TB_BODEN+76);
  c.fillStyle="#CFC6B5"; c.font=`600 29px ${SCHRIFT}`; c.fillText(TX.x_te_adresse.replace("https://",""),60,TB_BODEN+118);
  rund(c,TB_W-60-86,TB_BODEN+40,86,86,8,S.marke.f); cLogo(c,TB_W-103,TB_BODEN+83,28,S.marke.a); c.restore(); }

/* ---------- Das Fenster dazu ---------- */
let teilen=null;   // {blob,url,pause} solange es offen ist
const tbDatei=b=>new File([b],(markeName().toLowerCase().replace(/[^\p{L}\p{N}]+/gu,"-").replace(/^-|-$/g,"")||"marke")+".png",{type:"image/png"});
const tbKann=d=>{ try{ return !!(navigator.share&&navigator.canShare&&navigator.canShare({files:[d]})); }catch(e){ return false; } };
async function teilenAuf(){ if(teilen||studio||!eigeneMarke()) return; const ich=teilen={pause:paused, davor:$("overlay").innerHTML?[...$("overlay").childNodes]:null};
  $("sheet").innerHTML=""; reopen=null; paused=true; setPauseUI(); $("pausenleiste").classList.remove("an");
  // Was darunter offen war, etwa die Bilanz, kommt danach samt Knöpfen zurück
  $("overlay").replaceChildren(); $("overlay").insertAdjacentHTML("beforeend",`<div class="titel studio teilen"><div class="kopfz"><h2>${TX.x_te_titel}</h2><button id="stZu">${TX.x_te_zu}</button></div><div id="teBild"></div>
    <div class="tt"><div class="ti"><button id="teLos" disabled>${TX.x_te_los}</button><button id="teSichern" hidden>${TX.x_te_sichern}</button></div></div></div>`);
  $("stZu").onclick=teilenZu;
  try{ await Promise.all([800,600].map(g=>document.fonts.load(TB_BREIT(g,40)))); }catch(e){}
  if(teilen!==ich) return;
  const cv=document.createElement("canvas"); cv.width=TB_W; cv.height=TB_H; tbMalen(cv.getContext("2d"));
  // Die Datei muss vor dem Tipp fertig sein: Safari öffnet das Teilen-Fenster nur direkt aus dem Tipp heraus
  const blob=await new Promise(r=>cv.toBlob(r,"image/png")); if(teilen!==ich||!blob) return;
  if(!$("teBild")){ teilen=null; return; }   // inzwischen hat sich ein anderes Fenster davorgesetzt
  const datei=tbDatei(blob), kann=tbKann(datei); ich.url=URL.createObjectURL(blob);
  const img=new Image(); img.src=ich.url; img.alt=TX.x_te_alt(markeName()); $("teBild").replaceChildren(img);
  const sichern=()=>{ const a=document.createElement("a"); a.href=ich.url; a.download=datei.name; document.body.append(a); a.click(); a.remove(); zaehle("marke-gesichert"); };
  const los=$("teLos"); los.disabled=false; if(!kann){ los.textContent=TX.x_te_sichern; los.onclick=sichern; return; }
  $("teSichern").hidden=false; $("teSichern").onclick=sichern;
  // Abbrechen ist kein Fehler. Geht das Teilen gar nicht, bleibt das Sichern.
  los.onclick=async()=>{ try{ await navigator.share({files:[datei],text:TX.x_te_text(markeName())+" "+TX.x_te_adresse}); zaehle("marke-geteilt"); }catch(e){ if(e.name!=="AbortError"&&teilen===ich) sichern(); } }; }
function teilenZu(){ const T=teilen; if(!T) return; teilen=null; if(T.url) setTimeout(()=>URL.revokeObjectURL(T.url),1000); $("overlay").replaceChildren(...(T.davor||[]));
  paused=T.pause; setPauseUI(); if(T.pause&&!T.davor) pausenLeiste(true); }
const teilenOpt=()=>eigeneMarke()?`<div class="opt" data-teilen="1"><svg width="64" height="30" viewBox="0 0 64 30" style="flex:none" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M26 11H20V28H44V11H38M32 20V3M26 8.500L32 2.500L38 8.500"/></svg><div><b>${TX.x_te_titel}</b><span>${TX.x_te_s}</span></div><em>›</em></div>`:"";
