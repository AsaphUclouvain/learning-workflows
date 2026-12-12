/* ============ JSON box: edit a page's content as JSON ============
   jsonEditorHTML(id, ...) gives the markup; bindJsonEditor(id, ...) wires it.
   The box starts filled with what the page shows now.
   opts: validate(obj) -> list of problems, save(obj), restore(), redraw(),
         edited (bool: a saved copy is in use, so Restore has something to do) */
function jsonEditorHTML(id,editor,value,edited){
 const ed=editor||{};
 return `<h2>${esc(ed.heading||"Edit as JSON")}</h2>${ed.intro?`<p>${rich(ed.intro)}</p>`:""}<textarea class="wf-ta wf-json" id="${id}-j" spellcheck="false" aria-label="${esc(ed.heading||"Content")} as JSON">${esc(JSON.stringify(value,null,2))}</textarea><button class="wf-btn pri" id="${id}-s">Save</button><button class="wf-btn" id="${id}-r"${edited?"":" disabled"}>Restore defaults</button> <span class="wf-jsonmsg" id="${id}-m" role="status"></span>`;
}
function bindJsonEditor(id,o){
 const msg=(t,bad)=>{const m=document.getElementById(id+"-m");if(m){m.innerHTML=t;m.classList.toggle("bad",!!bad)}};
 document.getElementById(id+"-s").onclick=()=>{
  let obj;try{obj=JSON.parse(document.getElementById(id+"-j").value)}catch(e){msg("That isn't valid JSON: "+esc(e.message),1);return}
  const P=o.validate(obj);if(P.length){msg("Not saved. Fix these first:<ul>"+P.slice(0,12).map(p=>`<li>${esc(p)}</li>`).join("")+(P.length>12?`<li>and ${P.length-12} more</li>`:"")+"</ul>",1);return}
  o.save(obj);o.redraw();msg("Saved.");
 };
 document.getElementById(id+"-r").onclick=()=>{if(!confirm("Go back to the defaults from the config file? Your saved changes here are removed."))return;o.restore();o.redraw();msg("Back to the defaults.")};
}
