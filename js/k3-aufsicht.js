// Kapitel 3: die Aufsicht. Sie bestraft, wer zu dreckig gewinnt: rote Anrufe, große Gewinne, gedruckte Skandale.
// Der Verdacht steigt damit und kühlt von selbst ab. Ist er voll, steht sie vor der Tür.
/* ================= Kapitel 3: Aufsicht ================= */
const K3A_KLOPFT=15, K3A_ZU=40, K3A_ABKLINGEN=0.1, K3A_GALA_CD=60;
const K3A_QUELLEN={rot:2.4, tipp:-3, schlagzeile:6, gewinn:9, gewinnMax:18, insider:1.3};
const k3A=()=>S.k3.a=S.k3.a||{v:0, razzien:0, strafen:0};
const k3AKlopft=()=>!!k3A().klopf;
const k3AZu=()=>Math.max(0,Math.ceil((k3A().zuT||0)-S.t));
// Strafen hängen an allem, was dir gehört, sonst könnte man sich arm kaufen und lachen. Der Turm zählt nicht mit.
const k3Vermoegen=()=>Math.max(0,S.money)+k3Meine().filter(b=>b.typ!=="turm").reduce((a,b)=>a+S.k3.g[b.id].wert,0);
const k3AAnteil=f=>Math.max(1000,Math.round(k3Vermoegen()*f/1000)*1000);
const k3AGalaPreis=()=>k3AAnteil(0.025), k3AVergleich=()=>k3AAnteil(0.1);
const k3AStrafe=()=>Math.min(k3AAnteil(0.2),Math.max(0,Math.floor(S.money/2)));

// Mehr Verdacht. Kanzleien halten einen Teil davon ab, eine Zeitung lässt ihn schneller abkühlen. Die ersten zwei Aktien sind noch keinem aufgefallen.
function k3AVerdacht(n,direkt){ const A=k3A(), P=S.k3.p; if(A.klopf) return;
  if(!direkt&&n>0){ if(!P||P.gew+P.platz<2) return; n*=1-0.12*Math.min(4,k3Anz("kanzlei")); }
  A.v=Math.max(0,Math.min(100,A.v+n));
  if(A.v>=30) k3Erklaer("k3aufsicht",TX.k3_a_titel,TX.k3_a_erkl); }
function k3AGewinn(A){ if(A.kurs<=1) return;
  k3AVerdacht(Math.min(K3A_QUELLEN.gewinnMax,K3A_QUELLEN.gewinn*(A.kurs-1))*(k3Insider(A.br)?K3A_QUELLEN.insider:1)); }

function k3AStep(){ const A=k3A();
  if(A.klopf){ if(S.t>=A.klopf.ende) k3ARazzia(); return; }
  // Nie gleichzeitig mit einem Angriff: beides zusammen kann niemand abwehren
  if(A.v>=100){ if(S.k3.angriff) return; A.klopf={ende:S.t+K3A_KLOPFT}; k3Erklaer("k3razzia",TX.k3_a_klopft_titel,TX.k3_a_klopft_erkl); return; }
  A.v=Math.max(0,A.v-K3A_ABKLINGEN*(k3Anz("zeitung")?1.6:1)*DT); }

function k3APop(text,farbe){ const b=k3Meine()[0]; if(b) k3Pop(b,text,farbe); k3PPop(250,140,text,farbe); }
// Drei Wege aus der Klemme: die Anwälte schicken, zahlen, oder es darauf ankommen lassen
function k3AAnwaelte(){ const A=k3A(); if(!A.klopf||!k3AnwaltBereit()) return; S.k3.anwaltT=S.t; A.klopf=null; A.v=50; k3APop(TX.k3_a_pop_anwaelte,"#7CE0A6"); }
function k3AZahlen(){ const A=k3A(), c=k3AVergleich(); if(!A.klopf||S.money<c) return; S.money-=c; A.strafen+=c; A.klopf=null; A.v=30; k3APop(TX.k3_a_pop_vergleich,"#F2B441"); }
function k3ARazzia(){ const A=k3A(), P=k3P(), c=k3AStrafe(); S.money-=c; A.strafen+=c; A.razzien++; A.klopf=null; A.v=10; A.zuT=S.t+K3A_ZU;
  P.akt=null; P.anrufe=[]; P.angebote=k3PNeueAngebote(); k3Hoch(-15); k3APop(TX.k3_a_pop_razzia(k3Fmt(c)),"#FF6B5B"); }
function k3AGala(){ const A=k3A(), c=k3AGalaPreis(); if(A.klopf||A.v<1||S.money<c||k3Cooldown(A.galaT,K3A_GALA_CD,1)>0) return;
  S.money-=c; A.galaT=S.t; A.v=Math.max(0,A.v-30); k3Hoch(5); k3APop(TX.k3_a_pop_gala,"#7CE0A6"); }

// ---------- Anzeige ----------
// Der Balken unter dem Hype. Er erscheint erst, wenn dich jemand im Auge hat.
function k3ABalken(){ const el=$("k3aufsicht"), A=k3A(); if(A.v>=5) A.da=true;
  const zeigen=A.v>=25||A.klopf||k3AZu(); el.style.display=zeigen?"":"none"; if(!zeigen) return;   // solange alles ruhig ist, braucht der Balken keinen Platz
  if(!el.dataset.da){ el.dataset.da="1"; el.innerHTML=`<div class="k3h"><b>${TX.k3_a_balken}</b><div class="bar"><i id="k3ab"></i></div></div><span id="k3ax"></span>`; el.onclick=k3ASheet; }
  $("k3ab").style.width=A.v+"%"; $("k3ab").style.background=A.v>=75?"var(--bad)":A.v>=40?"#F2B441":"#6C7A89";
  const zu=k3AZu(), t=A.klopf?TX.k3_a_stand_klopft:zu?TX.k3_a_stand_zu(zu):A.v>=75?TX.k3_a_stand_heiss:A.v>=40?TX.k3_a_stand_warm:TX.k3_a_stand_ruhig;
  if($("k3ax").textContent!==t) $("k3ax").textContent=t; el.classList.toggle("heiss",A.v>=75); }
function k3ASheet(){ reopen=k3ASheet; const A=k3A(), c=k3AGalaPreis(), cd=k3Cooldown(A.galaT,K3A_GALA_CD,1), ok=!A.klopf&&!cd&&A.v>=1&&S.money>=c;
  openSheet(`<h3>${TX.k3_a_titel}</h3><p>${TX.k3_a_sheet(Math.round(A.v),k3Anz("kanzlei"))}</p>
    <div class="opt ${ok?"":"off"}" ${ok?`data-gala="1"`:""}><div><b>${TX.k3_a_gala}</b><span>${cd?TX.k3_noch_s(cd):TX.k3_a_gala_s}</span></div><em>${k3Fmt(c)}</em></div>
    ${A.razzien||A.strafen?`<div class="k3zeile"><span>${TX.k3_b_razzien}</span><b>${A.razzien}</b></div><div class="k3zeile"><span>${TX.k3_b_strafen}</span><b>${k3Fmt(A.strafen)}</b></div>`:""}`,
    ()=>{ const g=document.querySelector("[data-gala]"); if(g) g.onclick=()=>{ k3AGala(); $("sheet").innerHTML=""; reopen=null; hud(); }; }); }
// Karte unten am Rand, solange sie vor der Tür steht
function k3AKarte(){ const c=k3AVergleich(), n=k3Anz("kanzlei");
  return `<div class="k3karte bad">${K3A_ABZEICHEN}<div class="txt"><b>${TX.k3_a_karte}</b><span data-w="0"></span></div>
    <div class="kn"><button data-azahl="1" ${S.money>=c?"":"disabled"}>${TX.k3_a_vergleich(k3Fmt(c))}</button>${n?`<button data-aanw="1" ${k3AnwaltBereit()?"":"disabled"}>${TX.k3_akt_anwaelte}</button>`:""}</div></div>`; }
const K3A_ABZEICHEN=`<svg width="34" height="34" viewBox="-20 -20 40 40" style="flex:none;display:block"><path d="M0-18 15-12V2C15 10 8 16 0 19-8 16-15 10-15 2v-14z" fill="#6C7A89" stroke="#FBF8F2" stroke-width="2"/><path d="M-7 0-2 6 8-6" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

// Im Saal: ab halbem Verdacht steht einer mit Klemmbrett an der Wand, später zwei
function k3AInspektoren(c,t){ const A=k3A(), n=A.klopf||A.v>=80?2:A.v>=50?1:0;
  for(let i=0;i<n;i++){ const x=(i?445:52)+Math.sin(t*0.35+i*2)*20, y=226; c.save(); c.translate(x,y); c.scale(0.95,0.95);
    c.fillStyle="#23262B"; c.fillRect(-7,-12,6,16); c.fillRect(1,-12,6,16);
    c.fillStyle="#7C8794"; c.beginPath(); c.roundRect(-12,-42,24,34,5); c.fill(); c.fillStyle="#5D6773"; c.fillRect(-1,-40,2,30);
    c.fillStyle="#E8C4A0"; c.beginPath(); c.arc(0,-50,8,0,7); c.fill(); c.fillStyle="#3B424A"; c.fillRect(-12,-56,24,3); c.fillRect(-7,-64,14,9);
    c.fillStyle="#FBF8F2"; c.save(); c.translate(9,-28); c.rotate(-0.15); c.fillRect(-6,-9,12,16); c.fillStyle="#7A7366"; for(let k=0;k<3;k++) c.fillRect(-4,-6+k*4,8,1.4); c.restore();
    c.restore(); } }
// Absperrband und Blaulicht im Saal
function k3ASperre(c,t){ const A=k3A(), zu=k3AZu(); if(!A.klopf&&!zu) return;
  c.fillStyle=Math.sin(t*9)>0?"rgba(46,111,228,.16)":"rgba(217,55,43,.13)"; c.fillRect(0,0,K3P_VW,K3P_VH); if(!zu) return;
  for(const [y,w] of [[250,-0.09],[330,0.07]]){ c.save(); c.translate(250,y); c.rotate(w); c.fillStyle="#F2B441"; c.fillRect(-300,-13,600,26);
    c.fillStyle="#1B1A17"; c.font="800 14px Archivo, sans-serif"; c.textAlign="center"; for(let k=-2;k<=2;k++) c.fillText(TX.k3_a_band,k*145,5); c.restore(); } }
// Auf der Straße: zwei graue Wagen mit Blaulicht vor einem deiner Häuser
function k3AWagen(c,t){ const A=k3A(); if(!A.klopf&&!k3AZu()) return; const b=k3Meine()[0]; if(!b) return;
  for(let i=0;i<2;i++){ const x=b.x+b.w/2-34+i*62, y=K3_GY+4; c.fillStyle="#3B424A"; c.fillRect(x-24,y-12,48,14); c.fillRect(x-14,y-23,28,12); c.fillStyle="#BFD3E2"; c.fillRect(x-11,y-21,10,8); c.fillRect(x+1,y-21,10,8);
    c.fillStyle="#1B1A17"; c.fillRect(x-17,y,9,6); c.fillRect(x+8,y,9,6); const an=Math.sin(t*10+i*3)>0; c.fillStyle=an?"#5AA0FF":"#1D3A6B"; c.fillRect(x-5,y-28,10,5);
    if(an){ c.fillStyle="rgba(90,160,255,.22)"; c.beginPath(); c.arc(x,y-26,46,0,7); c.fill(); } } }
