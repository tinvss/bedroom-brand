// Die Sneaker: drei Modelle aus denselben Teilen, einmal gezeichnet und überall benutzt
/* ================= Sneaker ================= */
// Ein Spiel über Sneaker braucht welche, die man haben will. Gezeichnet ist jeder Schuh von der Seite,
// 240 breit, die Sohle steht auf Höhe 150. Jede Lage ist [Form, Farbe, klein?]. "klein" fehlt in winzigen Bildern.
// Farben: f Hauptfarbe, d ihr Schatten, h Leder hell, w Schaum, s Schatten im Schaum, k Gummi, n Naht
const SCHUHE={
 runner:[
  ["M98 60C101 46 108 38 121 36C127 35 130 38 131 43L141 66L108 78Z","d"],
  ["M24 116C19 100 20 82 27 68C31 60 28 54 31 47C35 39 45 40 50 48C59 62 76 69 97 60L113 53C122 70 143 85 168 92C197 98 219 102 224 119L224 124L24 124Z","f"],
  ["M24 116C19 100 20 82 27 68C29 63 29 59 29 55C42 66 54 84 56 124L24 124Z","d"],
  ["M224 119C220 105 205 100 186 96C176 104 172 114 172 124L224 124Z","d"],
  ["M78 124C86 102 104 88 132 82L146 89C122 95 106 107 100 124Z","h"],
  ["M110 124C115 110 128 100 152 94L163 97C143 102 132 112 128 124Z","h"],
  ["M97 60L113 53C122 70 143 85 168 92L160 102C133 95 109 80 97 60Z","d"],
  ["M105 61L118 54M112 70L126 63M121 79L136 71M132 87L148 78","L"],
  ["M31 47C35 39 45 40 50 48C54 54 59 59 65 62C54 62 41 57 31 47Z","h"],
  ["M17 121C14 132 17 146 34 146L196 146C219 146 234 137 234 124C234 116 227 113 220 116C196 125 154 124 120 121C82 118 44 126 17 121Z","w"],
  ["M16 130C40 138 82 131 122 133C162 135 200 138 233 128C229 140 215 146 196 146L34 146C22 146 16 140 16 130Z","s"],
  ["M28 146L198 146C208 146 216 144 222 141L218 147C213 150 206 151 198 151L36 151C31 151 28 149 28 146Z","k"],
  ["M62 121C68 104 70 92 66 78","N"]],
 court:[
  ["M96 66C99 52 106 45 118 43C125 42 128 45 129 50L138 70L106 82Z","h"],
  ["M24 122C20 104 22 86 27 72C30 62 28 58 32 52C37 45 46 47 51 54C60 66 76 72 95 66L110 59C120 76 141 90 170 95C200 100 222 104 224 126L24 128Z","f"],
  ["M24 122C20 104 22 86 27 72C29 66 29 63 30 59C42 68 51 80 53 99C54 110 54 119 53 128L24 128Z","d"],
  ["M95 66L110 59C120 76 141 90 170 95L176 128L148 128C146 112 118 96 95 66Z","h"],
  ["M102 67L116 59M110 77L124 68M120 86L135 77M132 93L147 84","D"],
  ["M74 128C78 108 88 96 104 90L118 101C102 106 95 116 94 128Z","h"],
  ["M193 111h.1M203 113h.1M198 118h.1M208 118h.1M188 117h.1","P"],
  ["M32 52C37 45 46 47 51 54C55 60 61 64 67 67C55 67 42 63 32 52Z","d"],
  ["M18 125C18 122 20 121 24 121L222 121C228 121 231 124 231 129L230 140C229 146 226 149 220 149L30 149C23 149 20 146 19 140Z","w"],
  ["M19 139L230 139C229 146 226 149 220 149L30 149C23 149 20 146 19 139Z","s"],
  ["M27 130L222 130","N"]],
 hightop:[
  ["M92 24C95 12 103 5 115 5C122 5 125 9 126 15L139 66L104 84Z","d"],
  ["M24 122C20 98 24 78 24 56C24 42 22 32 27 22C32 12 46 14 54 21C64 30 78 31 92 24L106 18C108 48 122 82 168 95C199 101 222 104 224 126L24 128Z","f"],
  ["M24 122C20 98 24 78 24 56C42 60 58 76 58 100C58 112 57 120 55 128L24 128Z","d"],
  ["M92 24L106 18C108 48 122 82 168 95L163 107C122 98 96 70 92 24Z","d"],
  ["M95 32L109 27M97 45L112 39M101 57L117 50M108 69L124 61M117 80L134 71M130 89L147 80","L"],
  ["M23 44C44 52 70 52 93 42L95 58C70 68 44 67 24 60Z","h"],
  ["M224 126C221 107 206 103 190 99C179 106 174 116 173 128Z","h"],
  ["M76 128C80 110 92 100 112 97L126 107C108 110 99 118 97 128Z","h"],
  ["M18 125C18 122 20 121 24 121L222 121C228 121 231 124 231 129L230 140C229 146 226 149 220 149L30 149C23 149 20 146 19 140Z","w"],
  ["M19 139L230 139C229 146 226 149 220 149L30 149C23 149 20 146 19 139Z","s"],
  ["M27 130L222 130","N"]]};
// Umriss für Logo und Leuchtschrift: Schaft und Sohle in einem Zug
const SCHUH_UMRISS="M24 118C19 100 20 82 27 68C31 60 28 54 31 47C35 39 45 40 50 48C59 62 76 69 97 60C100 46 108 38 121 36C127 35 130 38 131 43L137 58C146 76 156 88 170 92C200 98 226 102 233 122C236 138 219 148 196 148L34 148C17 148 13 134 18 120Z";
const SCHUH_FARBE={runner:"#E0472B",court:"#2A55B5",hightop:"#1F6B4F"};
const schuhToene={};   // eigene Farben je Modell, gelten nur für den Schuh ab Werk und nicht für Sammlerstücke
const schuhTon=(k,f)=>f===SCHUH_FARBE[k]&&schuhToene[k]?schuhToene[k]:({f, d:mischSchwarz(f,.76), h:k==="runner"?"#F7EFDF":"#F4EDE0", w:"#FBF8F1", s:"#D9D1C1", k:"#23211E"});
function mischSchwarz(h,q){ const n=parseInt(h.slice(1),16); return "#"+[16,8,0].map(s=>Math.round(((n>>s)&255)*q).toString(16).padStart(2,"0")).join(""); }
// Der Schuh als SVG-Gruppe. fein zeichnet Nähte und Löcher mit, T ersetzt die Farben (z. B. ein noch leerer Schuh)
function schuhG(k,farbe,fein,T){ T=T||schuhTon(k,farbe||SCHUH_FARBE[k]); const strich=(d,f,b,x)=>`<path d="${d}" fill="none" stroke="${f}" stroke-width="${b}" stroke-linecap="round" ${x||""}/>`;
  return SCHUHE[k].map(([d,t,o])=>t==="T"?`<text x="${o[1]}" y="${o[2]}" text-anchor="middle" font-size="${44*o[0]}" font-weight="800" fill="${T.h}">${d}</text>`:t==="L"||t==="D"?strich(d,t==="L"?T.l||"#FBF8F1":T.f,fein?5:7):t==="N"?(fein?strich(d,"rgba(35,33,30,.35)",1.6,'stroke-dasharray="5 4"'):""):t==="P"?(fein?strich(d,"rgba(35,33,30,.4)",3.4):""):`<path d="${d}" fill="${T[t]}"${o?` transform="translate(${o[1]} ${o[2]}) scale(${o[0]})"`:""}/>`).join(""); }
const schuhSvg=(k,w,farbe,stil)=>`<svg width="${w}" height="${Math.round(w*(k==="hightop"?.655:.517))}" viewBox="8 ${k==="hightop"?1:33} 232 ${k==="hightop"?152:120}" style="flex:none;${stil||""}">${schuhG(k,farbe,w>=60)}</svg>`;
// Auf der Zeichenfläche: Mitte bei x/y, sc=1 ist 24 breit wie eine Ware auf dem Band
const schuhWege=L=>L.map(([d,t,o])=>{ if(t==="T") return [d,t,o]; let p=new Path2D(d); if(o){ const q=new Path2D(); q.addPath(p,{a:o[0],d:o[0],e:o[1],f:o[2]}); p=q; } return [p,t]; });
const SCHUH_WEG=typeof Path2D==="undefined"?{}:Object.fromEntries(Object.entries(SCHUHE).map(([k,L])=>[k,schuhWege(L)]));
function cSchuh(c,k,x,y,sc,farbe,gross,nur){ const T=schuhTon(k,farbe||SCHUH_FARBE[k]), s=sc*.108; c.save(); c.translate(x,y+7*sc); c.scale(s,s); c.translate(-125,-150); c.lineCap="round";
  for(const [p,t,o] of SCHUH_WEG[k]){ if(nur&&!nur.includes(t)) continue; if(t==="T"){ c.fillStyle=T.h; c.font=`800 ${44*o[0]}px ${SCHRIFT}`; c.textAlign="center"; c.fillText(p,o[1],o[2]); } else if(t==="L"||t==="D"){ c.strokeStyle=t==="L"?T.l||"#FBF8F1":T.f; c.lineWidth=gross?5:8; c.stroke(p); } else if(t==="N"||t==="P"){ if(gross){ c.strokeStyle="rgba(35,33,30,.35)"; c.lineWidth=t==="N"?1.6:3.4; c.setLineDash(t==="N"?[5,4]:[]); c.stroke(p); c.setLineDash([]); } } else { c.fillStyle=T[t]; c.fill(p); } } c.restore(); }
// Nur der Umriss, einfarbig, für Logo, Branchenzeichen und Leuchtreklame. r ist die halbe Breite.
const UMRISS_WEG=typeof Path2D==="undefined"?null:new Path2D(SCHUH_UMRISS);
function cUmriss(c,x,y,r,strich){ const s=r/110; c.save(); c.translate(x,y); c.scale(s,s); c.translate(-124,-94); if(strich){ c.lineWidth=strich/s; c.lineJoin="round"; c.stroke(UMRISS_WEG); } else c.fill(UMRISS_WEG); c.restore(); }
const umrissSvg=r=>`<path transform="scale(${(r/110).toFixed(3)}) translate(-124 -94)" fill="currentColor" d="${SCHUH_UMRISS}"/>`;
// Die Uhr zum Schuh: gleiche Farben, gleiche flache Machart. Der Chrono hat zwei kleine Zifferblätter mehr.
function uhrSvg(m,w){ const [f,d]=m==="chrono"?["#2A55B5","#1D3D86"]:["#3A3732","#1E1D1B"], chr=m==="chrono";
  return `<svg width="${Math.round(w*1.25)}" height="${Math.round(w*1.25)}" viewBox="0 0 120 120" style="flex:none;vertical-align:middle"><path d="M42 2H78L82 34H38z" fill="#A5673B"/><path d="M38 86H82L78 118H42z" fill="#A5673B"/><path d="M60 2H78L82 34H60zM60 86H82L78 118H60z" fill="#7E4B28"/><path d="M94 54h9v12h-9z" fill="${d}"/><circle cx="60" cy="60" r="37" fill="${f}"/><path d="M60 23a37 37 0 0 1 0 74z" fill="${d}"/><circle cx="60" cy="60" r="28" fill="#FBF8F1"/>
   <path d="M60 36v6M60 78v6M36 60h6M78 60h6" stroke="#9A9282" stroke-width="3"/>${chr?`<circle cx="49" cy="66" r="7" fill="none" stroke="#2A55B5" stroke-width="2.500"/><circle cx="71" cy="66" r="7" fill="none" stroke="#2A55B5" stroke-width="2.500"/>`:""}<path d="M60 60V43M60 60L72 53" stroke="#1E1D1B" stroke-width="4" stroke-linecap="round" fill="none"/><path d="M60 60L50 48" stroke="#E0472B" stroke-width="2"/><circle cx="60" cy="60" r="3.500" fill="#E0472B"/></svg>`; }
// Kleine Zeichen statt Schriftzeichen, die jedes Handy anders malt
const ZEICHEN={ stern:`<svg viewBox="0 0 20 20" width="1em" height="1em"><path fill="currentColor" d="M10 1.500l2.600 5.500 6 .8-4.400 4.200 1.100 6L10 15.100 4.700 18l1.100-6L1.400 7.800l6-.8z"/></svg>`,
 ziel:`<svg viewBox="0 0 20 20" width="1em" height="1em"><path fill="currentColor" d="M4 2h2v16H4zM7 3h10l-3 3.500L17 10H7z"/></svg>`,
 haken:`<svg viewBox="0 0 20 20" width="1em" height="1em"><path fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="square" d="M4 10.500l4 4L16 6"/></svg>` };
