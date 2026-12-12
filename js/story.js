function drawStory(){
 const S=$("#story");if(!S)return;const F=FLOWS.find(f=>f.id===cur.flow),N={};F.nodes.forEach(n=>N[n.id]=n);const NUM=stepNums(F);
 const order=[...F.nodes].sort((a,b)=>NUM[a.id]-NUM[b.id]);
 S.innerHTML=`<h2>${esc(F.name)}, read as one story</h2><p class="wf-small">Every step in order, with what carries you from each one to the next. Click a step or a connection to show it in the diagram.</p><ol class="wf-storylist">${order.map(n=>{const c=catOf(F.id,n),outs=F.edges.filter(e=>e[0]===n.id);
  return `<li class="cat-${c}${cur.node===n.id&&!cur.edge?" on":""}"><button class="wf-sstep" data-node="${n.id}"><i>${String(NUM[n.id]).padStart(2,"0")}</i>${catIcon(c)}<span>${esc(n.t)}</span></button>${n.rev?`<span class="wf-srev">${esc(n.rev[0])}</span>`:""}${outs.map(e=>`<button class="wf-slink ${e[2]}${cur.edge===e[0]+">"+e[1]?" on":""}" data-f="${e[0]}" data-t="${e[1]}"><span class="to">${e[2]==="lp"?"↺":"→"} ${e[3]?`<b>${esc(e[3])}</b> `:""}${String(NUM[e[1]]).padStart(2,"0")} ${esc(N[e[1]].t)}</span><span class="tx">${esc(connText(F.id,e[0],e[1]))}</span>${revText(F.id,e[0],e[1])?`<span class="rv">${esc(revText(F.id,e[0],e[1]))}</span>`:""}</button>`).join("")}</li>`}).join("")}</ol>`;
 const toTop=()=>{$(".wf-grid").scrollIntoView({behavior:"smooth",block:"start"})};
 S.querySelectorAll(".wf-sstep").forEach(b=>b.onclick=()=>{select(b.dataset.node,true);toTop()});
 S.querySelectorAll(".wf-slink").forEach(b=>b.onclick=()=>{selectEdge(b.dataset.f,b.dataset.t);toTop()});
}

