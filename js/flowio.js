/* ============ Flows in and out: JSON import/export, config file download ============
   A flow JSON file holds one flow, a list of flows, or {"flows":[...]}, each in
   the same shape as config/flows.config.js (see examples/flow.example.json).
   Imported flows are added to your flows, saved in this browser, and drawn
   like any other flow. */

/* Save a list of flows as the flows in use, then redraw. */
function saveFlows(list){
 ED.flows=clone(list);ED.flowsSaved=new Date().toISOString();save();loadFlows();
}
function readFlowFile(text){
 const d=JSON.parse(text);
 const list=Array.isArray(d)?d:d&&Array.isArray(d.flows)?d.flows:[d];
 if(!list.length)throw new Error("The file holds no flow.");
 return list;
}
/* Add the flows in a JSON file to the flows in use. Returns the first imported flow id, or null. */
function importFlows(text){
 let incoming;
 try{incoming=readFlowFile(text)}catch(e){alert("That file isn't valid JSON: "+e.message);return null}
 const list=clone(activeFlowsConfig());
 const clash=incoming.filter(f=>f&&list.some(x=>x.id===f.id));
 if(clash.length&&!confirm(`Replace your flow${clash.length>1?"s":""} ${clash.map(f=>`"${f.name||f.id}"`).join(", ")} with the one${clash.length>1?"s":""} in the file?`))return null;
 for(const f of incoming){const i=list.findIndex(x=>f&&x.id===f.id);if(i>=0)list[i]=f;else list.push(f)}
 const P=flowsProblems(list);
 if(P.length){alert("The flow wasn't imported. Fix these in the file and try again:\n\n"+P.slice(0,12).join("\n")+(P.length>12?`\n...and ${P.length-12} more`:""));return null}
 saveFlows(list);EDIT=null;
 return incoming[0].id;
}
const flowsJSON=list=>JSON.stringify(list.length===1?list[0]:list,null,2)+"\n";
function exportFlows(list,name){download(name,flowsJSON(list),"application/json")}

/* A new config/flows.config.js holding these flows, with the field guide from the current file on top. */
async function configFileText(list){
 let head="/* FLOWS CONFIG: the default flows of the site, one entry per flow. */\n\n";
 try{const t=await (await fetch("config/flows.config.js",{cache:"no-store"})).text(),i=t.indexOf("const FLOWS_CONFIG");if(i>0)head=t.slice(0,i)}catch(e){}
 return head+"const FLOWS_CONFIG = "+JSON.stringify(list,null,2)+";\n";
}
async function downloadConfigFile(list){download("flows.config.js",await configFileText(list),"text/javascript")}
