/* ============ Grow page: #grow ============
   Drawn from config/grow.config.js (or the copy saved in this browser).
   The notes box keeps your text in ED.grow. */
const BADGE_CLASS={high:"hi",moderate:"op",low:"lo"};
const growCard=c=>`<div class="wf-card"><b>${esc(c.title)}${c.badge?` <span class="wf-ev ${BADGE_CLASS[c.badgeStyle]||"op"}">${esc(c.badge)}</span>`:""}</b>${c.text?rich(c.text):""}${c.note?`<span>${rich(c.note)}</span>`:""}</div>`;
function growSection(s,i){
 let h=`<h2>${esc(s.heading)}</h2>${s.intro?`<p>${rich(s.intro)}</p>`:""}`;
 if(s.cards)h+=s.cards.map(growCard).join("");
 if(s.list)h+=`<ul>${s.list.map(x=>`<li>${rich(x)}</li>`).join("")}</ul>`;
 if(s.notes)h+=`<textarea class="wf-ta wf-notes" data-notes placeholder="${esc(s.placeholder||"")}" aria-label="${esc(s.heading)}">${esc(ED.grow||"")}</textarea>`;
 return h;
}
function drawGrow(){
 const C=growConfig();
 $("#v-grow").innerHTML=(C.sections||[]).map(growSection).join("")+jsonEditorHTML("growj",C.editor,C,!!ED.growPage);
 document.querySelectorAll("#v-grow [data-notes]").forEach(t=>t.oninput=e=>{ED.grow=e.target.value;save()});
 bindJsonEditor("growj",{validate:growProblems,save:o=>{ED.growPage=o;save()},restore:()=>{ED.growPage=null;save()},redraw:drawGrow});
}
registerView("grow",drawGrow);
