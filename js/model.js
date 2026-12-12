/* ============ Flow model: config shape -> what the drawing code uses ============
   The config shape (config/flows.config.js, the Edit tab, imported JSON) uses
   readable names. The drawing code uses a compact shape:
     flow  {id,name,status,blurb,nodes,edges}
     node  {id,c,r,k,t,cat,own,sug,m,why,s,rev,ex,watch,warn,res,tip,go}
     edge  [from,to,kind(ok|no|lp|n),label]
   plus two lookups keyed "flow:from>to": CONN (why) and REVEAL (what it tells you). */
const STEP_TYPES={start:"start",step:"step",decision:"decide",resource:"res","deep-dive":"book",solution:"src",ai:"ai","go-to-flow":"link",end:"end"};
const CONN_KINDS={then:"n",yes:"ok",no:"no",loop:"lp"};
const COLUMNS=["left","middle","right"];
const FLOW_STATUSES=["confirmed","draft"];

let FLOWS=[],CONN={},REVEAL={},FLOW_PROBLEMS=[];
function connText(fid,f,t){return CONN[fid+":"+f+">"+t]||""}
function revText(fid,f,t){return REVEAL[fid+":"+f+">"+t]||""}

/* Everything wrong with one flow, as sentences. allIds: the ids of every flow, for opensFlow. */
function flowProblems(f,allIds){
 const P=[],name=`Flow "${f&&(f.name||f.id)||"?"}"`;
 if(!f||typeof f!=="object")return["A flow must be an object."];
 if(!/^[a-z0-9-]+$/.test(f.id||""))P.push(`${name}: id must be lowercase letters, digits or -.`);
 if(!String(f.name||"").trim())P.push(`${name}: name is empty.`);
 if(!FLOW_STATUSES.includes(f.status))P.push(`${name}: status must be confirmed or draft.`);
 const steps=Array.isArray(f.steps)?f.steps:[],conns=Array.isArray(f.connections)?f.connections:[];
 if(!steps.length)P.push(`${name}: needs at least one step.`);
 if(f.connections!=null&&!Array.isArray(f.connections))P.push(`${name}: connections must be a list.`);
 const ids=new Set(),cells=new Map();
 steps.forEach((s,i)=>{
  const at=`${name}, step ${i+1}${s&&s.title?` "${s.title}"`:""}`;
  if(!s||typeof s!=="object"){P.push(`${at}: must be an object.`);return}
  if(!/^[A-Za-z0-9_-]+$/.test(s.id||""))P.push(`${at}: id must be letters, digits, _ or -.`);
  else if(ids.has(s.id))P.push(`${at}: id "${s.id}" is used twice.`);else ids.add(s.id);
  if(!String(s.title||"").trim())P.push(`${at}: title is empty.`);
  if(!(s.type in STEP_TYPES))P.push(`${at}: type must be one of ${Object.keys(STEP_TYPES).join(", ")}.`);
  if(s.category!=null&&!(s.category in CATS))P.push(`${at}: category must be one of ${Object.keys(CATS).join(", ")}.`);
  if(!COLUMNS.includes(s.column))P.push(`${at}: column must be left, middle or right.`);
  if(!Number.isInteger(s.row)||s.row<0)P.push(`${at}: row must be a whole number from 0.`);
  else if(COLUMNS.includes(s.column)){const k=s.column+":"+s.row;if(cells.has(k))P.push(`${at}: same column and row as "${cells.get(k)}".`);else cells.set(k,s.title||s.id)}
  if(s.minutes!=null&&!(Number.isFinite(s.minutes)&&s.minutes>0))P.push(`${at}: minutes must be a positive number.`);
  if(s.examplesPopup!=null&&typeof s.examplesPopup!=="string")P.push(`${at}: examplesPopup must be a resource card id.`);
  if(s.opensFlow!=null&&s.opensFlow!==""&&!allIds.includes(s.opensFlow))P.push(`${at}: opensFlow "${s.opensFlow}" is not a flow id.`);
  for(const k of ["how","whatItTellsYou","resources"])if(s[k]!=null&&!Array.isArray(s[k]))P.push(`${at}: ${k} must be a list.`);
 });
 const pairs=new Set();
 conns.forEach((c,i)=>{
  const at=`${name}, connection ${i+1}`;
  if(!c||typeof c!=="object"){P.push(`${at}: must be an object.`);return}
  if(!ids.has(c.from))P.push(`${at}: from "${c.from??""}" is not a step id.`);
  if(!ids.has(c.to))P.push(`${at}: to "${c.to??""}" is not a step id.`);
  if(c.from===c.to&&ids.has(c.from))P.push(`${at}: goes from a step to itself.`);
  if(!(c.kind in CONN_KINDS))P.push(`${at}: kind must be then, yes, no or loop.`);
  const k=c.from+">"+c.to;if(pairs.has(k))P.push(`${at}: the same arrow "${c.from}" to "${c.to}" exists twice.`);pairs.add(k);
 });
 return P;
}
/* Problems with a whole list of flows: each flow, plus ids used twice. */
function flowsProblems(list){
 if(!Array.isArray(list))return["The flows must be a list."];
 const ids=list.map(f=>f&&f.id),P=[];
 ids.forEach((id,i)=>{if(id&&ids.indexOf(id)!==i)P.push(`Flow id "${id}" is used twice.`)});
 list.forEach(f=>P.push(...flowProblems(f,ids)));
 return P;
}
/* Build the compact model from a valid list of flows. */
function buildModel(list){
 const flows=[],conn={},reveal={};
 for(const f of list){
  const nodes=f.steps.map(s=>{const n={id:s.id,c:COLUMNS.indexOf(s.column),r:s.row,k:STEP_TYPES[s.type],t:s.title};
   if(s.category)n.cat=s.category;if(s.mine)n.own=1;if(s.suggestion)n.sug=1;if(s.minutes!=null)n.m=s.minutes;
   if(s.why)n.why=s.why;if(s.how&&s.how.length)n.s=s.how;if(s.whatItTellsYou&&s.whatItTellsYou.length)n.rev=s.whatItTellsYou;
   if(s.example)n.ex=s.example;if(s.watchOut)n.watch=s.watchOut;if(s.ownershipNote)n.warn=s.ownershipNote;
   if(s.resources&&s.resources.length)n.res=s.resources;if(s.examplesPopup)n.tip=s.examplesPopup;if(s.opensFlow)n.go=s.opensFlow;
   return n});
  const edges=(f.connections||[]).map(c=>{const key=f.id+":"+c.from+">"+c.to;if(c.why)conn[key]=c.why;if(c.whatItTellsYou)reveal[key]=c.whatItTellsYou;
   const e=[c.from,c.to,CONN_KINDS[c.kind]];if(c.label)e.push(c.label);return e});
  flows.push({id:f.id,name:f.name,status:f.status,blurb:f.summary||"",nodes,edges});
 }
 return{flows,conn,reveal};
}
/* The flows in use: the browser's saved copy when there is a valid one, else the config file. */
const userFlowsActive=()=>!!(ED.flows&&!flowsProblems(ED.flows).length);
const activeFlowsConfig=()=>userFlowsActive()?ED.flows:FLOWS_CONFIG;
function loadFlows(){
 FLOW_PROBLEMS=[];
 if(ED.flows){const p=flowsProblems(ED.flows);if(p.length)FLOW_PROBLEMS.push("Your saved flows have problems, so the config file is shown instead:",...p)}
 let list=activeFlowsConfig();
 const p=flowsProblems(list);
 if(p.length){FLOW_PROBLEMS.push("Problems in config/flows.config.js (flows with problems are left out):",...p);
  const ids=list.map(f=>f&&f.id);list=list.filter((f,i)=>f&&ids.indexOf(f.id)===i&&!flowProblems(f,ids).length)}
 const m=buildModel(list);FLOWS=m.flows;CONN=m.conn;REVEAL=m.reveal;
 if(FLOW_PROBLEMS.length)console.warn(FLOW_PROBLEMS.join("\n"));
}
const findFlow=id=>FLOWS.find(f=>f.id===id);
/* The flow to show when the address names none or one that doesn't exist */
const defaultFlowId=()=>findFlow("stuck")?"stuck":(FLOWS[0]&&FLOWS[0].id);
