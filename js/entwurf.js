// Court und Hightop im eigenen Design: gibt es für eigene Drops, gestaltet wird im selben Studio wie der Runner
/* ================= Entwürfe ================= */
// Kein neues System: Wer seinen zweiten Drop hinter sich hat, darf den Court färben, nach dem vierten den Hightop. Das Angebot
// steht nur im Fenster vom Drop, danach im Studio neben dem Runner. Logo und Name kommen von der Marke.
// S.entwurf ist {court:{f,a,w}, hightop:{f,a,w}}. Fehlt ein Modell, sieht es aus wie ab Werk.
const ENTWURF_AB={court:2, hightop:4}, ENTWURF_START={court:"#2A55B5", hightop:"#1F6B4F"}, PREMIERE_PLUS=1.25;
const ENTWURF_ROH={court:SCHUHE.court, hightop:SCHUHE.hightop};
// Welche Lage der Streifen ist, und wo stattdessen das Logo sitzt: [Lage, Größe, x, y]
const ENTWURF_LOGO={court:[5,.86,94,106], hightop:[7,.95,90,98]};
const entwurfModelle=()=>Object.keys(ENTWURF_AB).filter(m=>S&&S.marke&&S.open&&S.open[m]&&((S.dropZahl||0)>=ENTWURF_AB[m]||S.k3||S.entwurf&&S.entwurf[m]));
const entwurfNeu=()=>entwurfModelle().find(m=>!(S.entwurf&&S.entwurf[m]));   // freigeschaltet, aber noch nicht gestaltet
function entwurfGueltig(m,E){ const G={f:ENTWURF_START[m],a:"#FBF8F1",w:"#FBF8F1",...(E||{})}; for(const [k,x] of [["f",ENTWURF_START[m]],["a","#FBF8F1"],["w","#FBF8F1"]]) if(!MARKE_FARBEN.includes(G[k])) G[k]=x;
  if(G.a===G.f) G.a=G.f==="#FBF8F1"?"#2B2926":"#FBF8F1"; return {f:G.f,a:G.a,w:G.w}; }
// E ist der Stand im Studio oder der aus dem Spiel. Läuft nach jeder Änderung an der Marke, denn das Logo steht auf allen Modellen.
function zeigeEntwuerfe(E){ E=E||S&&S.entwurf||{};
  for(const m in ENTWURF_ROH){ const roh=ENTWURF_ROH[m], [lage,g,x,y]=ENTWURF_LOGO[m], L=(markeBild||MARKE_START).logo;
    if(!E[m]){ SCHUHE[m]=roh; delete schuhToene[m]; }
    else { const G=entwurfGueltig(m,E[m]); schuhToene[m]=markenTon(G);
      SCHUHE[m]=L==="streifen"?roh:roh.map((t,i)=>i!==lage?t:L==="abc"?[markeBuchstabe(),"T",[g,x,y+16*g]]:[LOGOS[L],"h",[g,x,y]]); }
    if(typeof Path2D!=="undefined") SCHUH_WEG[m]=schuhWege(SCHUHE[m]); } }
const entwurfName=m=>S&&S.entwurf&&S.entwurf[m]?markeName()+" "+MODELS[m].n:MODELS[m].n;
const entwurfOpt=m=>`<div class="opt" data-studio="${m}">${schuhSvg(m,64)}<div><b>${TX.x_en_neu(MODELS[m].n)}</b><span>${TX.x_en_neu_s}</span></div><em>›</em></div>`;
function entwurfKnopf(){ document.querySelectorAll("#sheet [data-studio]").forEach(b=>b.onclick=()=>studioAuf(b.dataset.studio)); }
// Der nächste Drop nach dem Gestalten ist die Premiere, sobald das Band genug davon liefert
const premiere=()=>{ const m=S.premiere; return m&&S.open[m]&&(perMin("sold_"+m)>=3||S.fin[m]+(S.fin[m+"_s"]||0)>=6)?m:null; };
