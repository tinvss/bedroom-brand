// Forschungsfenster
const etaTxt=e=> e===null?"": e===-1?TX.x_berechnet: e===Infinity?TX.stalled: e<60?TX.under_a_minute_left:TX.about+Math.ceil(e/60)+TX.x_min;
function researchSheet(){ reopen=researchSheet;
  const T=resTech(), pct=resPct(), hasLab=S.floors.some(F=>F.slots.some(m=>m&&m.t==="lab"));
  const n=Math.min(resFertig(),FW_FORSCHUNGEN);
  let h=`<h3>${TX.research}</h3><p>${TX.x_forsch_kurz}</p>${resFertig()<TECH.length?`<div class="fpunkte">${Array.from({length:FW_FORSCHUNGEN},(_,i)=>`<i class="${i<n?"da":""}"></i>`).join("")}<span>${n>=FW_FORSCHUNGEN?TX.x_fw_offen:TX.x_fw_punkte(n,FW_FORSCHUNGEN)}</span></div>`:""}`;
  if(T){ const blk=resBlock();
    h+=`<div style="background:var(--bg);border:2px solid var(--ink);border-radius:12px;padding:12px;margin-bottom:10px">
      <div style="display:flex;justify-content:space-between;font-weight:800"><span>${T.n}</span><span>${blk?TX.stalled_2:etaTxt(resEta())}</span></div>
      <div style="height:12px;background:var(--line);border-radius:7px;overflow:hidden;margin:8px 0 6px"><i style="display:block;height:100%;width:${pct}%;background:#7B5BC0"></i></div>
      ${blk?`<div style="color:var(--bad);font-weight:700;font-size:13px">${blk.msg}</div><button id="showme" style="margin-top:8px;appearance:none;font:inherit;font-weight:800;border:0;border-radius:9px;padding:9px 14px;background:var(--ink);color:var(--card);cursor:pointer">${TX.x_zeig_wo}</button>`:""}</div>`; }
  if(!hasLab&&!T) h+=`${TX.you_don_t_have_4}`;
  if((S.resQ||[]).length) h+=`<p style="margin-top:-4px">${TX.x_reihenfolge}${S.resQ.map((k,i)=>(i+1)+". "+TECH.find(x=>x.k===k).n).join(" · ")}</p>`;
  // Fertiges nach unten, sonst sucht man das Offene dazwischen
  for(const X of [...TECH].sort((a,b)=>!!RES()[a.k]-!!RES()[b.k])){ const done=RES()[X.k], cur=S.curRes===X.k, warte=(S.resQ||[]).indexOf(X.k);
    h+=`<div class="opt ${done?"off":""}" ${done||cur?"":`data-rs="${X.k}"`} style="${cur?"border-color:#7B5BC0;box-shadow:inset 0 0 0 1px #7B5BC0":warte>=0?"border-color:var(--dim)":""}">
      <div><b>${X.n}${done?TX.researched:cur?TX.running:warte>=0?TX.queued:""}</b><span>${X.d}</span>${done?"":`<span class="kosten">${Object.entries(X.cost).map(([k,v])=>shoeIcon(k,20)+" "+v).join("&ensp;")}</span>`}</div><em>${done?"✓":cur?pct+"%":warte>=0?(warte+2)+".":TX.pick}</em></div>`; }
  openSheet(h,()=>{ document.querySelectorAll("[data-rs]").forEach(b=>b.onclick=()=>{ selectRes(b.dataset.rs); researchSheet(); });
    const sm=$("showme"); if(sm) sm.onclick=()=>{ const b=resBlock(); if(b) b.go(); }; });
}
