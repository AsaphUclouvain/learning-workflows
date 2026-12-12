/* ============ Edit page: #edit/<flow id> ============
   Plain input fields over the same shape as config/flows.config.js.
   Changes go into a draft (EDIT); Save checks the draft and keeps it in this
   browser. Reset goes back to the config file. The Fields / JSON switch shows
   the current flow as the form or as one JSON box; both edit the same draft. */
let EDIT=null; // {list: draft flows, i: flow being edited, dirty: unsaved changes}
let ED_MODE="fields"; // how the current flow is edited: "fields" (the form) or "json" (one flow as JSON)
let fjPending=false;  // the one-flow JSON box holds text not yet applied to the draft
const REQUIRED=new Set(["id","name","status","title","type","column","row","from","to","kind"]);
const edFlow=()=>EDIT.list[EDIT.i];
function ensureEdit(){if(!EDIT)EDIT={list:clone(activeFlowsConfig()),i:0,dirty:false}}

/* ---- field builders: data-p is the path of the value, data-t how to read it ---- */
const fld=(label,inner,wide)=>`<label class="ed-f${wide?" wide":""}"><span>${label}</span>${inner}</label>`;
const inp=(p,v,label,t="str",wide)=>fld(label,`<input data-p="${p}" data-t="${t}" ${t==="num"?'type="number" min="0" step="1"':'type="text"'} value="${esc(t==="csv"?(v||[]).join(", "):v)}">`,wide);
const area=(p,v,label,t="str")=>fld(label,`<textarea data-p="${p}" data-t="${t}" rows="${t==="lines"?3:2}">${esc(t==="lines"?(v||[]).join("\n"):v)}</textarea>`,1);
const pick=(p,v,label,opts,blank)=>fld(label,`<select data-p="${p}" data-t="str">${blank?`<option value="">${blank}</option>`:""}${opts.map(o=>`<option${o===v?" selected":""}>${esc(o)}</option>`).join("")}${v&&!opts.includes(v)?`<option selected>${esc(v)}</option>`:""}</select>`);
const checkbox=(p,v,label)=>`<label class="ed-tick"><input type="checkbox" data-p="${p}" data-t="bool"${v?" checked":""}> ${label}</label>`;

function drawEdit([id]){
 ensureEdit();
 if(id){const i=EDIT.list.findIndex(f=>f.id===id);if(i>=0)EDIT.i=i}
 EDIT.i=Math.min(EDIT.i,Math.max(0,EDIT.list.length-1));
 $("#v-edit").innerHTML=`<h2>Edit flows</h2><p class="wf-small" id="ed-src"></p><div class="ed-top" id="ed-top"></div><div id="ed-body"></div><div class="ed-bar" id="ed-bar"></div><div class="ed-msg" id="ed-msg" aria-live="polite" hidden></div><div id="ed-json"></div>`;
 drawEdTop();drawEdBody();drawEdBar();drawEdJson();
}
function drawEdTop(){
 $("#ed-src").innerHTML=userFlowsActive()?`You're editing your flows saved in this browser${ED.flowsSaved?" on "+esc(new Date(ED.flowsSaved).toLocaleString()):""}. The site's defaults stay in <code>config/flows.config.js</code>.`:`You're editing the flows from <code>config/flows.config.js</code>. Saving keeps your version in this browser; download the config file to commit it.`;
 $("#ed-top").innerHTML=(EDIT.list.length?fld("Flow",`<select id="ed-pick">${EDIT.list.map((f,i)=>`<option value="${i}"${i===EDIT.i?" selected":""}>${esc(f.name||f.id||"(no name)")}</option>`).join("")}</select>`):"")+
  (EDIT.list.length?`<div class="ed-mode" role="group" aria-label="Edit this flow with"><button class="ed-modeb" data-act="mode-fields" aria-pressed="${ED_MODE==="fields"}">Fields</button><button class="ed-modeb" data-act="mode-json" aria-pressed="${ED_MODE==="json"}">JSON</button></div>`:"")+
  `<button class="wf-btn" data-act="new-flow">New flow</button>`+(EDIT.list.length?`<button class="wf-btn" data-act="export-one">Export this flow JSON</button><button class="wf-btn" data-act="del-flow">Delete this flow</button>`:"");
}
function drawEdBody(){
 const F=edFlow(),B=$("#ed-body");fjPending=false;
 if(!F){B.innerHTML=`<p>No flows yet. Press <b>New flow</b> to start one.</p>`;return}
 if(ED_MODE==="json"){drawEdFlowJson();return}
 B.innerHTML=`<fieldset class="ed-card"><legend>Flow</legend><div class="ed-grid">${inp("flow.id",F.id,"id (in the address)")}${inp("flow.name",F.name,"name")}${pick("flow.status",F.status,"status",FLOW_STATUSES)}${inp("flow.summary",F.summary,"summary","str",1)}</div></fieldset>
<h3 class="ed-h">Steps</h3><div id="ed-steps"></div><button class="wf-btn" data-act="add-step">Add step</button>
<h3 class="ed-h">Connections</h3><div id="ed-conns"></div><button class="wf-btn" data-act="add-conn">Add connection</button>`;
 drawEdSteps();drawEdConns();
}
function drawEdSteps(){
 const F=edFlow(),flowIds=EDIT.list.map(f=>f.id).filter(id=>id&&id!==F.id);
 $("#ed-steps").innerHTML=F.steps.map((s,i)=>{const p="s."+i+".";return `<fieldset class="ed-card"><legend>Step ${i+1}</legend><div class="ed-grid">
${fld("id",`<input data-p="${p}id" data-t="str" data-old="${esc(s.id)}" type="text" value="${esc(s.id)}">`)}${inp(p+"title",s.title,"title","str",1)}
${pick(p+"type",s.type,"type",Object.keys(STEP_TYPES))}${pick(p+"category",s.category,"category",CAT_ORDER,"from type")}${pick(p+"column",s.column,"column",COLUMNS)}${inp(p+"row",s.row,"row","num")}${inp(p+"minutes",s.minutes,"minutes","num")}
<div class="ed-ticks">${checkbox(p+"mine",s.mine,"your step")}${checkbox(p+"suggestion",s.suggestion,"suggestion")}</div>
${area(p+"why",s.why,"why")}</div>
<details><summary>More fields</summary><div class="ed-grid">${area(p+"how",s.how,"how (one point per line)","lines")}${area(p+"whatItTellsYou",s.whatItTellsYou,"what it tells you (one per line)","lines")}${area(p+"example",s.example,"example")}${area(p+"watchOut",s.watchOut,"watch out")}${area(p+"ownershipNote",s.ownershipNote,"ownership note")}
${inp(p+"resources",s.resources,"resources (ids, comma separated)","csv",1)}${pick(p+"examplesPopup",s.examplesPopup,"examples popup",Object.keys(RES()).filter(k=>(RES()[k].tools||[]).length),"none")}${pick(p+"opensFlow",s.opensFlow,"opens flow",flowIds,"none")}</div></details>
<button class="wf-btn ed-del" data-act="del-step" data-i="${i}">Remove step</button></fieldset>`}).join("");
}
function drawEdConns(){
 const F=edFlow(),ids=F.steps.map(s=>s.id);
 $("#ed-conns").innerHTML=(F.connections||[]).map((c,i)=>{const p="c."+i+".";return `<fieldset class="ed-card ed-conn"><legend>Connection ${i+1}</legend><div class="ed-grid">
${pick(p+"from",c.from,"from",ids,"choose")}${pick(p+"to",c.to,"to",ids,"choose")}${pick(p+"kind",c.kind,"kind",Object.keys(CONN_KINDS))}${inp(p+"label",c.label,"label on the arrow")}
${area(p+"why",c.why,"why it leads on")}${area(p+"whatItTellsYou",c.whatItTellsYou,"what it tells you")}</div>
<button class="wf-btn ed-del" data-act="del-conn" data-i="${i}">Remove connection</button></fieldset>`}).join("")||`<p class="wf-small">No connections yet.</p>`;
}
/* ---- one flow as JSON: the same flow as the form, applied to the draft like a form edit ---- */
const flowText=F=>JSON.stringify(F,null,2);
function drawEdFlowJson(){
 const F=edFlow();
 $("#ed-body").innerHTML=`<fieldset class="ed-card"><legend>This flow as JSON</legend>
<p class="wf-small ed-fjnote">The flow "<span id="ed-fjname">${esc(F.name||F.id)}</span>" in the shape of <code>config/flows.config.js</code>. <b>Apply</b> checks it and puts it in your draft; <b>Save</b> below applies it too and keeps it in this browser. Ctrl + Enter also applies.</p>
<textarea class="wf-ta wf-json ed-fj" id="ed-fj" spellcheck="false" aria-label="This flow as JSON">${esc(flowText(F))}</textarea>
<div class="ed-fjbar"><button class="wf-btn pri" data-act="fj-apply">Apply</button><button class="wf-btn" data-act="fj-revert">Undo JSON edits</button><span class="wf-jsonmsg" id="ed-fj-m" role="status"></span></div></fieldset>`;
}
function fjMsg(html,bad){const m=$("#ed-fj-m");if(m){m.innerHTML=html||"";m.classList.toggle("bad",!!bad)}}
/* Check the JSON box and put its flow in the draft. Returns false (and says why) when it can't. */
function applyFlowJson(){
 const ta=$("#ed-fj");if(!ta||!fjPending)return true;
 let F;try{F=JSON.parse(ta.value)}catch(e){fjMsg("Not applied. That isn't valid JSON: "+esc(e.message),1);return false}
 if(!F||typeof F!=="object"||Array.isArray(F)){fjMsg("Not applied. This box holds one flow: an object with id, name, status, steps and connections. To edit several flows at once, use the box at the bottom.",1);return false}
 const old=edFlow(),ids=EDIT.list.map((f,i)=>i===EDIT.i?F.id:f.id);
 const P=[...(ids.filter(id=>id===F.id).length>1?[`Flow id "${F.id}" is already used by another flow.`]:[]),...flowProblems(F,ids)];
 if(P.length){fjMsg("Not applied. "+problemList(P),1);return false}
 fjPending=false;ta.value=flowText(F);ta.scrollLeft=0; // pasted one-line JSON leaves the box scrolled far right
 $("#ed-fjname").textContent=F.name||F.id;
 if(flowText(old)===flowText(F)){fjMsg("No changes to apply.");drawEdBar();return true}
 EDIT.list[EDIT.i]=F;renameFlow(old.id,F.id);
 if(old.id!==F.id)history.replaceState(null,"","#edit/"+encodeURIComponent(F.id));
 markDirty();drawEdTop();drawEdBar();fjMsg("Applied to your draft. Press Save to keep it in this browser.");
 return true;
}
function drawEdBar(){
 const pend=ED_MODE==="json"&&fjPending,can=EDIT.dirty||pend;
 $("#ed-bar").innerHTML=`<span class="ed-state">${pend?"JSON not applied yet":EDIT.dirty?"Unsaved changes":"No unsaved changes"}</span><button class="wf-btn" data-act="save"${can?"":" disabled"}>Save</button><button class="wf-btn" data-act="discard"${EDIT.dirty?"":" disabled"}>Discard changes</button><button class="wf-btn" data-act="download">Download config file</button><button class="wf-btn" data-act="reset"${ED.flows?"":" disabled"}>Reset to config file</button>`;
}
/* All flows as JSON, starting with what the form shows now (unsaved changes included) */
function drawEdJson(){
 $("#ed-json").innerHTML=jsonEditorHTML("flowj",{heading:"Edit all flows as JSON",intro:"The same flows as the form above, in the shape of config/flows.config.js. Saving here replaces your flows in this browser."},EDIT.list,!!ED.flows);
 bindJsonEditor("flowj",{validate:flowsProblems,save:o=>saveFlows(o),restore:()=>{ED.flows=null;ED.flowsSaved=null;save();loadFlows()},redraw:()=>{const id=edFlow()&&edFlow().id;EDIT=null;drawEdit([id])}});
}
function edMsg(html,bad){const m=$("#ed-msg");m.hidden=!html;m.className="ed-msg"+(bad?" bad":"");m.innerHTML=html||""}
const problemList=P=>`<b>Fix these first:</b><ul>${P.slice(0,15).map(x=>`<li>${esc(x)}</li>`).join("")}${P.length>15?`<li>and ${P.length-15} more</li>`:""}</ul>`;
let jsonSync=0;
function markDirty(){if(!EDIT.dirty){EDIT.dirty=true;drawEdBar()}edMsg("");clearTimeout(jsonSync);jsonSync=setTimeout(()=>{const j=document.getElementById("flowj-j");if(j&&document.activeElement!==j)j.value=JSON.stringify(EDIT.list,null,2)},300)}

/* ---- writing a field back into the draft ---- */
function readField(el){
 const t=el.dataset.t,v=el.value;
 if(t==="bool")return el.checked||undefined;
 if(t==="num")return v.trim()===""?undefined:Number(v);
 if(t==="lines")return v.split("\n").map(x=>x.trim()).filter(Boolean);
 if(t==="csv")return v.split(",").map(x=>x.trim()).filter(Boolean);
 return v;
}
function setPath(path,val){
 const F=edFlow(),[scope,a,b]=path.split(".");
 const [obj,key]=scope==="flow"?[F,a]:scope==="s"?[F.steps[+a],b]:[F.connections[+a],b];
 const empty=val===undefined||val===""||(Array.isArray(val)&&!val.length);
 if(empty&&!REQUIRED.has(key))delete obj[key];else obj[key]=empty&&key==="row"?null:val;
}
function renameStep(oldId,newId){
 const F=edFlow();if(!oldId||oldId===newId||F.steps.filter(s=>s.id===newId).length>1)return;
 (F.connections||[]).forEach(c=>{if(c.from===oldId)c.from=newId;if(c.to===oldId)c.to=newId});
}
function renameFlow(oldId,newId){
 if(!oldId||oldId===newId||EDIT.list.filter(f=>f.id===newId).length>1)return;
 EDIT.list.forEach(f=>f.steps.forEach(s=>{if(s.opensFlow===oldId)s.opensFlow=newId}));
}
function onEditInput(e){
 const el=e.target;
 if(el.id==="ed-fj"){if(!fjPending){fjPending=true;drawEdBar()}fjMsg("");return}
 if(!el.dataset||!el.dataset.p)return;
 setPath(el.dataset.p,readField(el));markDirty();
 if(e.type!=="change")return;
 const p=el.dataset.p;
 if(/^s\.\d+\.id$/.test(p)){renameStep(el.dataset.old,el.value);el.dataset.old=el.value;drawEdConns()}
 if(p==="flow.id"){renameFlow(el.dataset.old,el.value);el.dataset.old=el.value;drawEdTop()}
 if(p==="flow.name")drawEdTop();
}

/* ---- buttons ---- */
function uniqueId(base,used){let id=base,n=2;while(used.includes(id))id=base+"-"+n++;return id}
const ACTIONS={
 "mode-fields"(){ED_MODE="fields";drawEdTop();drawEdBody()},
 "mode-json"(){ED_MODE="json";drawEdTop();drawEdBody()},
 "fj-apply"(){applyFlowJson()},
 "fj-revert"(){$("#ed-fj").value=flowText(edFlow());fjPending=false;fjMsg("");drawEdBar()},
 "new-flow"(){EDIT.list.push({id:uniqueId("new-flow",EDIT.list.map(f=>f.id)),name:"New flow",status:"draft",summary:"",steps:[{id:"start",title:"Start",type:"start",category:"start",column:"middle",row:0}],connections:[]});EDIT.i=EDIT.list.length-1;markDirty();drawEdit([])},
 "del-flow"(){const F=edFlow();if(!confirm(`Delete the flow "${F.name||F.id}"? It's only gone once you save.`))return;EDIT.list.splice(EDIT.i,1);EDIT.list.forEach(f=>f.steps.forEach(s=>{if(s.opensFlow===F.id)delete s.opensFlow}));EDIT.i=0;markDirty();drawEdit([])},
 "export-one"(){const F=edFlow();exportFlows([F],(F.id||"flow")+".flow.json")},
 "add-step"(){const F=edFlow(),rows=F.steps.map(s=>s.row).filter(Number.isInteger);F.steps.push({id:uniqueId("step",F.steps.map(s=>s.id)),title:"New step",type:"step",category:"think",column:"middle",row:rows.length?Math.max(...rows)+1:0});markDirty();drawEdSteps();drawEdConns()},
 "del-step"(el){const F=edFlow(),s=F.steps[+el.dataset.i];F.steps.splice(+el.dataset.i,1);F.connections=(F.connections||[]).filter(c=>c.from!==s.id&&c.to!==s.id);markDirty();drawEdSteps();drawEdConns()},
 "add-conn"(){const F=edFlow(),n=F.steps.length;(F.connections=F.connections||[]).push({from:F.steps[Math.max(0,n-2)]?.id||"",to:F.steps[n-1]?.id||"",kind:"then"});markDirty();drawEdConns()},
 "del-conn"(el){edFlow().connections.splice(+el.dataset.i,1);markDirty();drawEdConns()},
 save(){const P=flowsProblems(EDIT.list);if(P.length){edMsg(problemList(P),1);return}
  saveFlows(EDIT.list);EDIT.dirty=false;drawEdTop();drawEdBar();const F=edFlow();edMsg(`Saved in this browser.${F&&findFlow(F.id)?` <a href="#flow/${esc(F.id)}">Open ${esc(F.name)}</a>`:""}`)},
 discard(){if(!confirm("Throw away your unsaved changes?"))return;const id=edFlow()&&edFlow().id;EDIT=null;drawEdit([id])},
 reset(){if(!confirm("Go back to the flows in config/flows.config.js? Your saved flow edits in this browser are removed."))return;ED.flows=null;ED.flowsSaved=null;save();loadFlows();EDIT=null;drawEdit([]);edMsg("Back to the config file.")},
 download(){const P=flowsProblems(EDIT.list);if(P.length){edMsg(problemList(P),1);return}downloadConfigFile(EDIT.list);edMsg("Downloaded flows.config.js. Replace <code>config/flows.config.js</code> with it and commit to make these the defaults.")}
};
/* Actions that don't need the JSON box applied first: they redo or throw away its text. */
const NO_FLUSH=new Set(["mode-json","fj-apply","fj-revert","del-flow","discard","reset"]);
function onEditClick(e){const b=e.target.closest("[data-act]");if(!b||!ACTIONS[b.dataset.act])return;
 if(!NO_FLUSH.has(b.dataset.act)&&!applyFlowJson())return; // keep the user's JSON until it's fixed
 ACTIONS[b.dataset.act](b)}
function onEditPick(e){if(e.target.id!=="ed-pick")return;
 if(!applyFlowJson()){e.target.value=EDIT.i;return}
 EDIT.i=+e.target.value;history.replaceState(null,"","#edit/"+encodeURIComponent(edFlow().id));drawEdBody();edMsg("")}
{const V=$("#v-edit");V.addEventListener("input",onEditInput);V.addEventListener("change",e=>{onEditPick(e);onEditInput(e)});V.addEventListener("click",onEditClick);
 V.addEventListener("keydown",e=>{if(e.target.id==="ed-fj"&&e.key==="Enter"&&(e.ctrlKey||e.metaKey)){e.preventDefault();applyFlowJson()}})}
registerView("edit",drawEdit);
