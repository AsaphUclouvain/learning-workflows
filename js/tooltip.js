/* ============ Tooltip (AI and source examples) ============ */
let tipPinned=false;
function showTip(g,pin){
 const F=FLOWS.find(f=>f.id===cur.flow),n=F.nodes.find(x=>x.id===g.dataset.id),R=RES()[n.tip];if(!R)return;
 const tip=$("#tip");
 tip.innerHTML=`<b>${esc(R.title)}: examples</b><ul>${(R.tools||[]).map(t=>`<li>${t.url?`<a href="${esc(t.url)}" target="_blank" rel="noopener">${esc(t.name)}</a>`:esc(t.name)}${t.note?` <span style="color:var(--muted,#666)">${esc(t.note)}</span>`:""}</li>`).join("")}</ul><small>${esc(R.popupNote||"")}${pin?" Press Esc or tap elsewhere to close.":""}</small>`;
 tip.hidden=false;const r=g.getBoundingClientRect();
 let left=Math.min(window.innerWidth-300,Math.max(8,r.left+r.width/2-145)),top=r.bottom+8;if(top+180>window.innerHeight)top=Math.max(8,r.top-tip.offsetHeight-8);
 tip.style.left=left+"px";tip.style.top=top+"px";tipPinned=!!pin;
}
function hideTip(){$("#tip").hidden=true;tipPinned=false}
document.addEventListener("keydown",e=>{if(e.key==="Escape")hideTip()});
document.addEventListener("click",e=>{if(tipPinned&&!e.target.closest("#tip")&&!e.target.closest(".tipbtn"))hideTip()});
$("#tip").addEventListener("mouseleave",()=>{if(!tipPinned)hideTip()});

