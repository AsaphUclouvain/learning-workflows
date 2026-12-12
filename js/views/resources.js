/* ============ Resources page: #resources ============
   Drawn from config/resources.config.js (or the copy saved in this browser). */
const LABEL_STYLE='style="display:inline;font:600 13px var(--sans)"';
function resLinks(list){return list.map(l=>l.url?`<a href="${esc(l.url)}">${esc(l.name)}</a>`:esc(l.name)).join(" · ")}
function resField(card,f){
 const v=card[f.key];if(v==null||v===""||(Array.isArray(v)&&!v.length))return"";
 const label=f.label?`<b ${LABEL_STYLE}>${esc(f.label)}</b>${f.note?` <span>${esc(f.note)}</span>`:""} `:"";
 const body=f.type==="links"?resLinks(v):f.muted?`<span>${esc(v)}</span>`:esc(v);
 return `<div>${label}${body}</div>`;
}
const RES_LAYOUTS={
 cards:s=>(s.cards||[]).map(c=>`<div class="wf-card">${s.showTitles!==false&&c.title?`<b>${esc(c.title)}</b>`:""}${(s.fields||[]).map(f=>resField(c,f)).join("")}</div>`).join(""),
 table:s=>`<div class="tablewrap"><table><thead><tr>${(s.columns||[]).map(c=>`<th>${esc(c)}</th>`).join("")}</tr></thead><tbody>${(s.rows||[]).map(r=>`<tr>${r.map(c=>`<td>${/^https?:/.test(c)?`<a href="${esc(c)}">${esc(s.linkText||c)}</a>`:esc(c)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`
};
function drawResources(){
 const C=resConfig();
 let h=(C.sections||[]).filter(s=>!s.hidden).map(s=>`<h2>${esc(s.heading)}</h2>${s.intro?`<p>${esc(s.intro)}</p>`:""}${(RES_LAYOUTS[s.layout]||(()=>""))(s)}`).join("");
 h+=jsonEditorHTML("resj",C.editor,C,!!ED.res);
 $("#v-resources").innerHTML=h;
 bindJsonEditor("resj",{validate:resourcesProblems,save:o=>{ED.res=o;save()},restore:()=>{ED.res=null;save()},redraw:drawResources});
}
registerView("resources",drawResources);
