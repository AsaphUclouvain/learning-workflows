/* ============ Flow page: #flow/<flow id>/<step id> ============ */
function drawFlowView([id,step]){
 const fid=findFlow(id)?id:defaultFlowId();
 if(!fid){$("#flowtabs").innerHTML="";$("#banner").className="wf-banner draft";$("#banner").innerHTML=`<b>No flows to show.</b> <a href="#edit">Create one</a> or import a flow JSON on the home page.`;["#legend","#map","#panel","#story"].forEach(s=>$(s).innerHTML="");return}
 if(fid!==cur.flow){trail=[];cur.node=null;cur.edge=null}cur.flow=fid;
 const F=findFlow(fid);
 if(cur.node&&!F.nodes.some(n=>n.id===cur.node))cur.node=null;
 trail=trail.filter(t=>F.nodes.some(n=>n.id===t));
 if(step&&F.nodes.some(n=>n.id===step))cur.node=step;if(!cur.node)cur.node=F.nodes[0].id;
 $("#flowtabs").innerHTML=FLOWS.map(f=>`<a href="#flow/${f.id}" aria-current="${f.id===fid}">${esc(f.name)}${f.status==="draft"?"<small>draft</small>":""}</a>`).join("");
 const b=$("#banner");b.className="wf-banner"+(F.status==="draft"?" draft":"");
 b.innerHTML=flowBannerText(F.status)+` <a href="#edit/${F.id}">Edit this flow</a>`;
 cur.edge=null;drawFlow();drawPanel();drawStory();
}
registerView("flow",drawFlowView);
