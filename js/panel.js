/* ============ Panel ============ */
function select(id,push){
 if(push&&cur.node&&cur.node!==id)trail.push(cur.node);
 cur.node=id;cur.edge=null;history.replaceState(null,"",`#flow/${cur.flow}/${id}`);drawFlow();drawPanel();drawStory();if(push)revealSel();
 if(window.innerWidth<=600&&push&&dockOpen)$("#dock").scrollIntoView({behavior:"smooth",block:"start"});
}
/* The explanation lives in a dock at the diagram's top right: a small named rectangle that expands, and a − that minimizes it */
let dockOpen=false;
function dockLabel(cat,head,title,edge){
 const ic=edge?'<span class="ic edge" aria-hidden="true">→</span>':`<span class="ic">${catIcon(cat)}</span>`;
 const P=$("#pill"),D=$("#dockpanel");P.className="wf-pill cat-"+cat;D.className="wf-dockpanel cat-"+cat;if(edge){P.style.setProperty("--c","var(--accent)");D.style.setProperty("--c","var(--accent)")}else{P.style.removeProperty("--c");D.style.removeProperty("--c")}
 P.innerHTML=`${ic}<span class="tx"><b>${esc(head)}</b>${esc(title)}</span><svg class="ex" viewBox="0 0 16 16" aria-hidden="true"><path d="M4 6l4 4 4-4"/></svg>`;
 P.setAttribute("aria-label",`${head}: ${title}. Show the explanation`);
 $("#docktx").textContent=head+" · "+title}
function setDock(open,focus){dockOpen=open;$("#pill").hidden=open;$("#pill").setAttribute("aria-expanded",String(open));$("#dockpanel").hidden=!open;
 if(open){$("#panel").scrollTop=0;if(focus)$("#dockmin").focus();revealSel()}else if(focus)$("#pill").focus()}
$("#pill").onclick=()=>setDock(true,true);
$("#dockmin").onclick=()=>setDock(false,true);
$("#dockpanel").addEventListener("keydown",e=>{if(e.key==="Escape"&&!tipPinned){e.stopPropagation();setDock(false,true)}});
function drawPanel(){
 const F=FLOWS.find(f=>f.id===cur.flow),N={};F.nodes.forEach(n=>N[n.id]=n);
 const n=N[cur.node]||F.nodes[0];cur.node=n.id;
 if(cur.edge&&drawEdgePanel(F,N))return;
 const NUM=stepNums(F);
 const R=RES(),m=mins(n),key=cur.flow+":"+n.id;
 const typeName={start:"Start",end:"End",step:"Step",decide:"Decision",res:"Resource",book:"Deep dive",ai:"AI",src:"Solution or explanation",link:"Go to flow"}[n.k];
 const tag=n.own?'<span class="wf-tag own">your step</span>':(n.sug||F.status==="draft")?'<span class="wf-tag sug">suggestion</span>':"";
 const cat=catOf(F.id,n);
 let h=`<div class="tags">${catChip(cat)}<span class="wf-tag">${typeName}</span>${tag}</div><h3><span class="wf-num">Step ${NUM[n.id]}</span>${esc(n.t)}</h3>`;
 const ins=F.edges.filter(e=>e[1]===n.id);
 if(ins.length)h+=`<h4>How you get here</h4>${ins.map(e=>`<button class="wf-btn wf-conn wf-in ${e[2]}" data-f="${e[0]}" data-t="${e[1]}"><span>from ${String(NUM[e[0]]).padStart(2,"0")} ${esc(N[e[0]].t)}${e[3]?` <b>${esc(e[3])}</b>`:""}</span><small>${esc(connText(F.id,e[0],e[1]))}</small></button>`).join("")}`;
 if(n.why)h+=`<p>${esc(n.why)}</p>`;
 if(n.rev)h+=`<div class="wf-rev"><h4>What this can tell you about your reasoning</h4><ul>${n.rev.map(x=>`<li>${esc(x)}</li>`).join("")}</ul></div>`;
 if(n.warn)h+=`<div class="wf-warn" role="note"><b>Ownership, not authorship</b>${esc(n.warn)}</div>`;
 if(n.watch)h+=`<div class="wf-warn" role="note"><b>Watch out</b>${esc(n.watch)}</div>`;
 if(n.s)h+=`<h4>How</h4><ul>${n.s.map(x=>`<li>${esc(x)}</li>`).join("")}</ul>`;
 if(n.ex)h+=`<h4>Example</h4><div class="wf-ex">${esc(n.ex)}</div>`;
 if(n.res)h+=`<h4>Resources</h4>${n.res.map(k=>R[k]?`<div style="margin:4px 0"><b>${esc(R[k].title)}</b>${R[k].when?`: <span>${esc(R[k].when)}</span>`:""}</div>`:"").join("")}<a href="#resources" style="font-size:13px">All resource guidelines</a>`;
 if(n.tip&&R[n.tip])h+=`<h4>Examples</h4><p style="font-size:13px">Hover, focus or tap the ⓘ on the box to see examples.</p>`;
 if(n.k==="ai"&&R.ai)h+=`<h4>Limits</h4><p style="font-size:13px">${esc(R.ai.limits)}</p>`;
 if(m)h+=`<h4>Timer (suggested, edit it)</h4><div class="wf-timer"><input type="number" min="1" max="240" id="tmin" value="${m}" aria-label="Minutes"> min <button class="wf-btn pri" id="tgo">${T.node===key&&T.run?"Pause":"Start"}</button><button class="wf-btn" id="trs">Reset</button></div>`;
 if(n.go&&findFlow(n.go)){const G=findFlow(n.go);h+=`<p><a class="wf-btn" href="#flow/${G.id}">Open ${esc(G.name)} flow →</a></p>`}
 const outs=F.edges.filter(e=>e[0]===n.id);
 if(outs.length)h+=`<h4>Where it leads, and why</h4>${outs.map(e=>`<button class="wf-btn wf-next cat-${catOf(F.id,N[e[1]])}" data-to="${e[1]}">${e[3]?`<b class="${e[2]}">${esc(e[3])}</b>`:""}<span>→ ${String(NUM[e[1]]).padStart(2,"0")} ${esc(N[e[1]].t)}</span><small>${esc(connText(F.id,e[0],e[1]))}</small></button>`).join("")}`;
 if(trail.length)h+=`<button class="wf-btn" id="back">← Back</button>`;
 h+=`<h4>My notes</h4><textarea id="note" placeholder="What worked, what didn't, changes to this step">${esc(ED.notes[key]||"")}</textarea>`;
 const P=$("#panel");P.className="wf-panel cat-"+cat;P.innerHTML=h;P.scrollTop=0;dockLabel(cat,"Step "+NUM[n.id],n.t);
 P.querySelectorAll(".wf-next").forEach(b=>b.onclick=()=>select(b.dataset.to,true));
 P.querySelectorAll(".wf-in").forEach(b=>b.onclick=()=>selectEdge(b.dataset.f,b.dataset.t));
 if($("#back"))$("#back").onclick=()=>{const p=trail.pop();cur.node=p;select(p,false)};
 $("#note").oninput=e=>{ED.notes[key]=e.target.value;save()};
 if(m){$("#tmin").onchange=e=>{const v=Math.max(1,Math.min(240,+e.target.value||n.m));ED.min[key]=v;save();drawFlow()};
  $("#tgo").onclick=()=>{if(T.node===key&&T.run){pauseT()}else startT(key,n,+$("#tmin").value)};$("#trs").onclick=()=>{if(T.node===key)stopT()}}
}

function stepNums(F){const o=[...F.nodes].sort((a,b)=>a.r-b.r||a.c-b.c),M={};o.forEach((n,i)=>M[n.id]=i+1);return M}
const KWORD={ok:"works / yes",no:"fails / no",lp:"loop back",n:"then"};
function selectEdge(f,t){if(cur.node&&cur.node!==f&&!cur.edge)trail.push(cur.node);cur.node=f;cur.edge=f+">"+t;drawFlow();drawPanel();drawStory();revealSel();
 if(window.innerWidth<=600&&dockOpen)$("#dock").scrollIntoView({behavior:"smooth",block:"start"})}
function stepRef(F,N,NUM,id){const n=N[id],c=catOf(F.id,n);return `<span class="wf-ref cat-${c}"><i>${String(NUM[id]).padStart(2,"0")}</i>${esc(n.t)}</span>`}
function drawEdgePanel(F,N){
 const [f,t]=cur.edge.split(">"),e=F.edges.find(x=>x[0]===f&&x[1]===t);if(!e){cur.edge=null;return false}
 const NUM=stepNums(F),k=e[2],l=e[3],txt=connText(F.id,f,t),cat=catOf(F.id,N[t]);
 let h=`<div class="tags"><span class="wf-tag conn ${k}">Connection · ${KWORD[k]}</span>${l?`<span class="wf-tag">if: ${esc(l)}</span>`:""}</div>`;
 h+=`<div class="wf-hop"><button class="wf-hopn" data-node="${f}">${stepRef(F,N,NUM,f)}</button><div class="wf-hopl ${k}" aria-hidden="true"><span>${k==="lp"?"↺":"↓"}</span>${l?`<b>${esc(l)}</b>`:""}</div><button class="wf-hopn" data-node="${t}">${stepRef(F,N,NUM,t)}</button></div>`;
 h+=`<h4>Why this leads on</h4><p class="wf-why">${esc(txt)}</p>`;
 const rv=revText(F.id,f,t);if(rv)h+=`<div class="wf-rev"><h4>What this outcome can tell you</h4><p style="margin:4px 0 0">${esc(rv)}</p></div>`;
 if(k==="lp")h+=`<p class="wf-small">This is a loop back: you return to step ${NUM[t]} with more than you had the first time.</p>`;
 const sib=F.edges.filter(x=>x[0]===f&&x[1]!==t);
 if(sib.length)h+=`<h4>Other ways out of step ${NUM[f]}</h4>${sib.map(x=>`<button class="wf-btn wf-conn ${x[2]}" data-f="${x[0]}" data-t="${x[1]}">${x[3]?`<b>${esc(x[3])}</b>`:""}<span>→ ${String(NUM[x[1]]).padStart(2,"0")} ${esc(N[x[1]].t)}</span></button>`).join("")}`;
 h+=`<p style="margin-top:14px"><button class="wf-btn" data-node="${f}">← Step ${NUM[f]}</button><button class="wf-btn pri" data-node="${t}">Go to step ${NUM[t]} →</button></p>`;
 const P=$("#panel");P.className="wf-panel edge cat-"+cat;P.innerHTML=h;P.scrollTop=0;dockLabel(cat,"Connection",`${NUM[f]} → ${NUM[t]} ${N[t].t}`,true);
 P.querySelectorAll("[data-node]").forEach(b=>b.onclick=()=>select(b.dataset.node,true));
 P.querySelectorAll(".wf-conn").forEach(b=>b.onclick=()=>selectEdge(b.dataset.f,b.dataset.t));
 return true}
