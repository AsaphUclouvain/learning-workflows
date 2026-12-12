/* ============ Layout ============ */
const W=250,H=84,CX=c=>100+c*520,RY=r=>60+r*250,LANES={L:40,G01:485,G12:1005,R:1450};
function lines(t){const w=t.split(" "),out=[""];for(const x of w){const l=out[out.length-1];if((l+" "+x).trim().length>20&&l){out.push(x)}else out[out.length-1]=(l+" "+x).trim()}if(out.length>3){out.length=3;out[2]=out[2].slice(0,18)+"…"}return out}
function mins(n){return ED.min[cur.flow+":"+n.id]??n.m}
let zoom=null;try{zoom=JSON.parse(localStorage.getItem("wf-zoom"))}catch(e){}
function applyZoom(VW){const M=$("#map"),s=M.querySelector("svg");if(!s)return;if(zoom){M.classList.add("zoomed");s.style.width=Math.round(VW*zoom)+"px"}else{M.classList.remove("zoomed");s.style.width=""}}

function drawFlow(){
 const F=FLOWS.find(f=>f.id===cur.flow),N={};F.nodes.forEach(n=>N[n.id]=n);
 const maxR=Math.max(...F.nodes.map(n=>n.r)),VW=1500,VH=RY(maxR)+H+70;
 const laneUse={},inUse={};let out="";const NUM=stepNums(F);
 const defs=`<defs>${["ok","no","lp","n"].map(k=>`<marker id="m-${k}" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" style="fill:${k==='n'?'var(--edge)':'var(--'+k+')'}"/></marker>`).join("")}</defs>`;
 F.edges.forEach(([f,t,k,l],i)=>{
  var loop=0,anc="middle";const a=N[f],b=N[t];const ax=CX(a.c)+W/2,ay=RY(a.r)+H,bx=CX(b.c)+W/2,by=RY(b.r);let d,lx,ly;
  const blocked=F.nodes.some(n=>n.c===b.c&&n.r>a.r&&n.r<b.r);
  if(a.r===b.r){const y=RY(a.r)+H/2,x1=a.c<b.c?CX(a.c)+W:CX(a.c),x2=a.c<b.c?CX(b.c):CX(b.c)+W;d=`M${x1},${y}H${x2}`;lx=(x1+x2)/2;ly=y-8}
  else if(b.r>a.r&&!blocked&&a.c===b.c){d=`M${ax},${ay}V${by}`;lx=ax+8;ly=ay+44;anc="start"}
  else if(b.r>a.r&&!blocked){const gy=ay+21;d=`M${ax},${ay}V${gy}H${bx}V${by}`;lx=(ax+bx)/2;ly=gy-6}
  else{
   const lo=Math.min(a.c,b.c),hi=Math.max(a.c,b.c);let lane;
   if(hi===0)lane="L";else if(lo===2)lane="R";else if(lo===0&&hi<=1)lane="G01";else if(lo===1&&hi===1)lane="G12";else if(lo===1)lane="G12";else lane="G01";
   const u=laneUse[lane]=(laneUse[lane]||0)+1;const off=(u-1)*7;
   const x=LANES[lane]+((lane==="R"||lane==="G12")?off:-off)*((lane==="G01"||lane==="G12")?0.7:1);
   const right=x>CX(a.c)+W/2,rightB=x>CX(b.c)+W/2;
   const sx=right?CX(a.c)+W:CX(a.c),sy=RY(a.r)+H/2+16;
   const tk=b.id+(rightB?"r":"l");inUse[tk]=(inUse[tk]||0)+1;
   const ex=rightB?CX(b.c)+W:CX(b.c),ey=RY(b.r)+H/2-18+(inUse[tk]-1)*9;
   const rr=6,dy=ey<sy?-1:1,dxa=right?1:-1,dxb=x<ex?1:-1;
   d=`M${sx},${sy}H${x-dxa*rr}Q${x},${sy} ${x},${sy+dy*rr}V${ey-dy*rr}Q${x},${ey} ${x+dxb*rr},${ey}H${ex}`;lx=sx+(right?4:-4);ly=sy-5;anc=right?"start":"end";loop=1;
  }
  const key=f+">"+t,on=cur.edge===key,adj=!cur.edge&&(f===cur.node||t===cur.node);
  out+=`<g class="eg ${k}${on?" sel":""}${adj?" adj":""}" data-f="${f}" data-t="${t}" tabindex="0" role="button" aria-label="Connection from step ${NUM[f]} ${esc(a.t)} to step ${NUM[t]} ${esc(b.t)}${l?", "+esc(l):""}"><path class="hit" d="${d}"/><path class="e ${k}" d="${d}" marker-end="url(#m-${k})"/>${l&&(!loop||l.length<=4)?`<text class="el ${k}" x="${lx}" y="${ly}" text-anchor="${anc}">${esc(l)}</text>`:""}</g>`;
 });
 let nodes="";
 F.nodes.forEach(n=>{
  const cat=catOf(F.id,n),x=CX(n.c),y=RY(n.r),cls=["nd",n.k,"cat-"+cat,n.sug?"sug":"",cur.node===n.id?"sel":"",trail.includes(n.id)?"trail":""].join(" ");
  const dec=n.k==="decide",pill=n.k==="start"||n.k==="end",ind=18;
  const pts=(o)=>`${x+ind-o*.5},${y-o} ${x+W-ind+o*.5},${y-o} ${x+W+o},${y+H/2} ${x+W-ind+o*.5},${y+H+o} ${x+ind-o*.5},${y+H+o} ${x-o},${y+H/2}`;
  const shape=dec?`<polygon class="ring" points="${pts(4)}"/><polygon class="box" points="${pts(0)}"/><polygon class="tint" points="${pts(0)}"/>`
   :`<rect class="ring" x="${x-4}" y="${y-4}" width="${W+8}" height="${H+8}" rx="${pill?46:18}"/><rect class="box" x="${x}" y="${y}" width="${W}" height="${H}" rx="${pill?42:14}"/><rect class="tint" x="${x}" y="${y}" width="${W}" height="${H}" rx="${pill?42:14}"/>`;
  const bx=x+(dec?40:30),byc=y+H/2,tx=x+(dec?66:56);
  const L=lines(n.t),top=y+31,room=H-31-8,ty=top+(room-(L.length*17))/2+13;
  const m=mins(n),kl0=n.k==="end"?"Finish":n.k==="start"?"Start":CATS[cat].n,kl=String(NUM[n.id]).padStart(2,"0")+" \u00b7 "+kl0;
  const meta0=[n.sug?"suggestion":"",m?"⏱ "+m+"m":""].filter(Boolean).join(" · "),meta=kl.length+meta0.length>28?(m?"⏱ "+m+"m":""):meta0;
  nodes+=`<g class="${cls}" data-id="${n.id}" tabindex="0" role="button" aria-label="Step ${NUM[n.id]}: ${esc(n.t)}, ${esc(kl0)}${dec?', decision':''}${n.sug?', suggestion':''}${m?', suggested '+m+' minutes':''}">${shape}<circle class="badge" cx="${bx}" cy="${byc}" r="17"/><g class="ic" transform="translate(${bx-10.8},${byc-10.8}) scale(.9)">${CATS[cat].i}</g><text class="k" x="${tx}" y="${y+22}">${esc(kl)}</text>${L.map((s,i)=>`<text class="t" x="${tx}" y="${ty+i*17}">${esc(s)}</text>`).join("")}${meta?`<text class="b" x="${x+W-(dec?24:(n.tip?20:12))}" y="${y+22}" text-anchor="end">${meta}</text>`:""}${n.tip?`<g class="tipbtn" data-tip="${n.tip}" data-id="${n.id}"><circle class="info" cx="${x+W-2}" cy="${y+2}" r="12"/><text x="${x+W-2}" y="${y+6.5}" text-anchor="middle" style="font-size:13px;font-weight:800">i</text></g>`:""}</g>`;
 });
 $("#map").innerHTML=`<svg viewBox="0 0 ${VW} ${VH}" role="img" aria-label="${esc(F.name)} flow diagram">${defs}${out}${nodes}</svg>`;
 applyZoom(VW);
 $("#map").querySelectorAll(".eg").forEach(g=>{const p=g.querySelector(".e"),L=p.getTotalLength(),pt=p.getPointAtLength(L*(L>300?0.5:0.55));
  const c=document.createElementNS("http://www.w3.org/2000/svg","circle");c.setAttribute("class","cd");c.setAttribute("cx",pt.x);c.setAttribute("cy",pt.y);c.setAttribute("r",6);g.appendChild(c);
  const sel=()=>selectEdge(g.dataset.f,g.dataset.t);g.addEventListener("click",sel);g.addEventListener("keydown",ev=>{if(ev.key==="Enter"||ev.key===" "){ev.preventDefault();sel()}})});
 if(drawFlow.last!==F.id){drawFlow.last=F.id;requestAnimationFrame(()=>{const M=$("#map");M.scrollLeft=0;M.scrollTop=0;revealSel()})}
 const used=CAT_ORDER.filter(k=>F.nodes.some(n=>catOf(F.id,n)===k));
 $("#legend").innerHTML=used.map(k=>catChip(k)).join("")+`<span class="sep"></span><span class="ln"><i style="border-color:var(--ok)"></i>works / yes</span><span class="ln"><i style="border-color:var(--no);border-top-style:dashed"></i>fails / no</span><span class="ln"><i style="border-color:var(--lp);border-top-style:dotted"></i>loop back</span><span class="ln">● tap a line: why it leads on</span><span class="ln">⏱ timer · ⓘ examples</span>`;
 $("#map").querySelectorAll(".nd").forEach(g=>{
  g.addEventListener("click",ev=>{if(ev.target.closest(".tipbtn")){ev.stopPropagation();showTip(g,true);return}select(g.dataset.id,true)});
  g.addEventListener("keydown",ev=>{if(ev.key==="Enter"||ev.key===" "){ev.preventDefault();select(g.dataset.id,true)}});
  const n=N[g.dataset.id];
  if(n.tip){g.addEventListener("mouseenter",()=>showTip(g));g.addEventListener("mouseleave",()=>{if(!tipPinned)hideTip()});g.addEventListener("focus",()=>showTip(g));g.addEventListener("blur",()=>{if(!tipPinned)hideTip()})}
 });
}
function revealSel(){const M=$("#map"),g=M.querySelector(".eg.sel .cd")||M.querySelector(".nd.sel");if(!g)return;const r=g.getBoundingClientRect(),m=M.getBoundingClientRect();
 const D=$("#dockpanel"),cover=dockOpen&&window.innerWidth>600?D.getBoundingClientRect().width+20:0,vw=m.width-cover;
 if(r.left<m.left||r.right>m.left+vw)M.scrollLeft+=r.left-m.left-(vw-r.width)/2;
 if(r.top<m.top||r.bottom>m.bottom)M.scrollTop+=r.top-m.top-(m.height-r.height)/2}
function setZoom(z){const s=$("#map svg");if(!s)return;const VW=s.viewBox.baseVal.width;
 if(z==="fit")zoom=null;else{const curW=s.getBoundingClientRect().width/VW;const fitW=Math.min(.38,($("#map").clientWidth-4)/VW);zoom=Math.max(fitW,Math.min(2,Math.round((curW*(z>0?1.35:1/1.35))*1000)/1000))}
 try{localStorage.setItem("wf-zoom",JSON.stringify(zoom))}catch(e){}applyZoom(VW);revealSel()}

