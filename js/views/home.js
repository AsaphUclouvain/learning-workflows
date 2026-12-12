/* ============ Home page: #home ============ */
function drawHome(){
 $("#flowcards").innerHTML=FLOWS.map(f=>`<a class="wf-card" href="#flow/${f.id}"><div class="top"><b>${esc(f.name)}</b><span class="wf-tag ${f.status==="confirmed"?"own":"sug"}">${f.status==="confirmed"?"your flow":"draft"}</span></div><span>${esc(f.blurb)}</span><div class="wf-dots" aria-label="Step types in this flow">${CAT_ORDER.filter(k=>k!=="start"&&f.nodes.some(n=>catOf(f.id,n)===k)).map(k=>catChip(k,1)).join("")}</div></a>`).join("");
}
/* Problems found in the saved flows or the config file, so a typo is never silent */
function drawFlowProblems(){
 const el=$("#flowproblems");if(!el)return;
 el.hidden=!FLOW_PROBLEMS.length;
 el.innerHTML=FLOW_PROBLEMS.length?`<b>${esc(FLOW_PROBLEMS[0])}</b><ul>${FLOW_PROBLEMS.slice(1,13).map(p=>`<li>${esc(p)}</li>`).join("")}${FLOW_PROBLEMS.length>13?`<li>and ${FLOW_PROBLEMS.length-13} more</li>`:""}</ul>`:"";
}
/* The site texts as JSON, at the bottom of Home */
function drawSiteEditor(){
 const S=siteConfig();$("#sitej").innerHTML=jsonEditorHTML("sitej",S.editor,S,!!ED.site);
 bindJsonEditor("sitej",{validate:siteProblems,save:o=>{ED.site=o;save()},restore:()=>{ED.site=null;save()},redraw:()=>{applySite();drawSiteEditor()}});
}
registerView("home",()=>{drawHome();drawFlowProblems();drawSiteEditor()});
