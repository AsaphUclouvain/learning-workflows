/* ============ Learned page: #learned or #learned/<tag> ============
   Quick notes on things you learn on the spot. Each note is kept as raw
   markdown in ED.learned (this browser; Export / Import edits move it) and
   drawn as HTML with mdHTML. A note:
     {id, md, tag?, link?, created, updated?}   dates are ISO strings
   The page frame (the capture box) is built once, so a half-typed note
   survives switching tag filters; later visits redraw only the list. */
const LN={editing:null,preview:false,tag:"",q:""}; // editing: id of the note in the box (null = new note)
const learnedList=()=>Array.isArray(ED.learned)?ED.learned:(ED.learned=[]);
const isHttp=u=>/^https?:\/\/\S+$/i.test(u);
const lnDate=d=>new Date(d).toLocaleDateString(undefined,{year:"numeric",month:"short",day:"numeric"});
const lnHost=u=>{try{return new URL(u).hostname.replace(/^www\./,"")}catch(e){return u}};
const lnTagHref=t=>"#learned/"+encodeURIComponent(t);
/* A note's words as they read, without markdown symbols, so "true in JS" finds "**true** in JS". Cached per text. */
const LN_TEXT=new Map();
function lnText(n){
 if(!LN_TEXT.has(n.md)){const d=document.createElement("div");d.innerHTML=mdHTML(n.md);LN_TEXT.set(n.md,d.textContent.replace(/\s+/g," "))}
 return LN_TEXT.get(n.md)+" "+(n.tag||"");
}

/* Checks for an imported list of notes (same idea as the flow checks: name the note and the problem) */
function learnedProblems(list){
 if(!Array.isArray(list))return["It must be a list of notes, or {\"learned\": [...]}."];
 const P=[],seen=new Set();
 list.forEach((n,i)=>{
  const w=`Note ${i+1}`;
  if(!isObj(n)){P.push(`${w} must be an object.`);return}
  if(!isStr(n.id)||!n.id)P.push(`${w} needs an id.`);else if(seen.has(n.id))P.push(`${w}: the id "${n.id}" is used twice.`);else seen.add(n.id);
  if(!isStr(n.md)||!n.md.trim())P.push(`${w} needs its text in md.`);
  if(n.tag!=null&&!isStr(n.tag))P.push(`${w}: tag must be text.`);
  if(n.link!=null&&n.link!==""&&!(isStr(n.link)&&isHttp(n.link)))P.push(`${w}: link must start with http:// or https://.`);
  if(!isStr(n.created)||isNaN(Date.parse(n.created)))P.push(`${w}: created must be a date.`);
  if(n.updated!=null&&!(isStr(n.updated)&&!isNaN(Date.parse(n.updated))))P.push(`${w}: updated must be a date.`);
 });
 return P;
}

/* Tags with how many notes use each, most used first */
function learnedTags(){
 const c={};for(const n of learnedList())if(n.tag)c[n.tag]=(c[n.tag]||0)+1;
 return Object.keys(c).sort((a,b)=>c[b]-c[a]||a.localeCompare(b)).map(t=>[t,c[t]]);
}

function drawLearned([tag]){
 LN.tag=tag||"";
 if(!$("#ln-cap"))buildLearned();
 const C=siteConfig().learned||{};
 $("#ln-head").innerHTML=`<h2>${esc(C.heading||"Learned")}</h2>${C.intro?`<p>${rich(C.intro)}</p>`:""}`;
 if(LN.editing&&!learnedList().some(n=>n.id===LN.editing))lnReset(); // the note went away (import, reset)
 if(!LN.editing&&LN.tag&&!$("#ln-tag").value)$("#ln-tag").value=LN.tag;
 drawLnFilter();drawLnList();
}

function buildLearned(){
 const V=$("#v-learned");
 V.innerHTML=`<div id="ln-head"></div>
<form class="ln-cap" id="ln-cap" novalidate>
<div class="ln-caphead"><b id="ln-state">New note</b><div class="ed-mode" role="group" aria-label="Show the note as"><button type="button" class="ed-modeb" data-ln="write" aria-pressed="true">Write</button><button type="button" class="ed-modeb" data-ln="preview" aria-pressed="false">Preview</button></div></div>
<textarea class="wf-ta ln-md" id="ln-md" rows="5" spellcheck="true" aria-label="What you learned, in markdown" placeholder="What did you learn? Markdown works: # title, **bold**, \`code\`, lists, \`\`\`sql code blocks\`\`\`"></textarea>
<div class="ln-prev ln-body" id="ln-prev" hidden></div>
<div class="ln-fields"><label class="ed-f"><span>Tag (language or topic)</span><input id="ln-tag" type="text" list="ln-tags" autocomplete="off" placeholder="JavaScript, SQL, Git..."></label><label class="ed-f"><span>Source link (optional)</span><input id="ln-link" type="url" inputmode="url" placeholder="https://..."></label></div>
<datalist id="ln-tags"></datalist>
<div class="ln-capbar"><button type="submit" class="wf-btn pri" id="ln-save">Save</button><button type="button" class="wf-btn" data-ln="cancel" id="ln-cancel" hidden>Cancel</button><span class="wf-small ln-hint">Ctrl + Enter saves</span><span class="wf-jsonmsg" id="ln-msg" role="status"></span></div>
</form>
<div class="ln-filter" id="ln-filter"></div>
<div class="ln-list" id="ln-list" aria-live="polite"></div>
<div class="ln-io"><button type="button" class="wf-btn" data-ln="export">Export notes JSON</button><label class="wf-btn">Import notes JSON<input type="file" id="ln-imp" accept=".json,application/json" hidden></label><span class="wf-small">Your notes are saved in this browser. Export edits in the footer moves them with the rest.</span></div>`;
 $("#ln-cap").onsubmit=e=>{e.preventDefault();lnSave()};
 V.addEventListener("click",e=>{const b=e.target.closest("[data-ln]");if(b&&LN_ACT[b.dataset.ln])LN_ACT[b.dataset.ln](b.dataset.id)});
 V.addEventListener("keydown",e=>{
  if(!e.target.closest("#ln-cap"))return;
  if(e.key==="Enter"&&(e.ctrlKey||e.metaKey)){e.preventDefault();lnSave()}
  else if(e.key==="Escape"&&LN.editing){e.preventDefault();LN_ACT.cancel()}
 });
 V.addEventListener("input",e=>{if(e.target.id==="ln-q"){LN.q=e.target.value;drawLnList()}});
 $("#ln-imp").onchange=e=>{const f=e.target.files[0];if(!f)return;e.target.value="";f.text().then(lnImport)};
}

function drawLnFilter(){
 const T=learnedTags(),all=learnedList().length;
 $("#ln-tags").innerHTML=T.map(([t])=>`<option value="${esc(t)}">`).join("");
 const q=$("#ln-q");const keep=q&&document.activeElement===q;
 $("#ln-filter").innerHTML=all?`<div class="ln-chips" role="group" aria-label="Filter by tag"><a class="ln-chip" href="#learned"${LN.tag?"":' aria-current="true"'}>All <small>${all}</small></a>${T.map(([t,c])=>`<a class="ln-chip" href="${esc(lnTagHref(t))}"${t===LN.tag?' aria-current="true"':""}>${esc(t)} <small>${c}</small></a>`).join("")}</div><input class="ln-q" id="ln-q" type="search" placeholder="Search notes" aria-label="Search notes" value="${esc(LN.q)}">`:"";
 if(keep)$("#ln-q").focus();
}

function drawLnList(){
 const q=LN.q.trim().toLowerCase(),L=learnedList();
 const shown=L.filter(n=>(!LN.tag||n.tag===LN.tag)&&(!q||lnText(n).toLowerCase().includes(q)))
  .sort((a,b)=>String(b.created).localeCompare(String(a.created)));
 $("#ln-list").innerHTML=shown.length?shown.map(lnCard).join(""):`<p class="wf-small ln-empty">${L.length?"No notes match.":"No notes yet. Write the first one above."}</p>`;
}

const lnCard=n=>`<article class="ln-note${n.id===LN.editing?" editing":""}">
<div class="ln-meta">${n.tag?`<a class="wf-tag" href="${esc(lnTagHref(n.tag))}">${esc(n.tag)}</a>`:""}<time datetime="${esc(n.created)}">${esc(lnDate(n.created))}</time>${n.updated?`<span title="Edited ${esc(lnDate(n.updated))}">· edited</span>`:""}</div>
<div class="ln-body">${mdHTML(n.md)}</div>
${n.link?`<a class="ln-src" href="${esc(n.link)}" target="_blank" rel="noopener noreferrer">Source: ${esc(lnHost(n.link))}</a>`:""}
<div class="ln-acts"><button type="button" class="wf-btn" data-ln="edit" data-id="${esc(n.id)}">Edit</button><button type="button" class="wf-btn ln-del" data-ln="del" data-id="${esc(n.id)}">Delete</button></div>
</article>`;

function lnMsg(t,bad){const m=$("#ln-msg");m.innerHTML=t;m.classList.toggle("bad",!!bad)}
/* Back to an empty "new note" box. The tag stays, so several notes on one topic go fast. */
function lnReset(){
 LN.editing=null;$("#ln-md").value="";$("#ln-link").value="";
 $("#ln-state").textContent="New note";$("#ln-save").textContent="Save";$("#ln-cancel").hidden=true;lnShow(false);
}
function lnShow(preview){
 LN.preview=preview;
 $("#ln-md").hidden=preview;$("#ln-prev").hidden=!preview;
 document.querySelectorAll("#ln-cap .ed-modeb").forEach(b=>b.setAttribute("aria-pressed",String((b.dataset.ln==="preview")===preview)));
 if(preview){const s=$("#ln-md").value;$("#ln-prev").innerHTML=s.trim()?mdHTML(s):'<p class="wf-small">Nothing to preview yet.</p>'}
}
function lnSave(){
 const md=$("#ln-md").value,tag=$("#ln-tag").value.trim(),link=$("#ln-link").value.trim();
 if(!md.trim()){lnShow(false);lnMsg("Write something first.",1);$("#ln-md").focus();return}
 if(link&&!isHttp(link)){lnMsg("The source link must start with http:// or https://.",1);$("#ln-link").focus();return}
 const L=learnedList(),now=new Date().toISOString(),was=LN.editing;
 const n=was?L.find(x=>x.id===was):{id:"n"+Date.now().toString(36)+Math.random().toString(36).slice(2,6),created:now};
 n.md=md;
 if(tag)n.tag=tag;else delete n.tag;
 if(link)n.link=link;else delete n.link;
 if(was)n.updated=now;else L.unshift(n);
 save();lnReset();drawLnFilter();drawLnList();
 lnMsg(was?"Updated.":"Saved.");$("#ln-md").focus();
}
function lnImport(text){
 let d;try{d=JSON.parse(text)}catch(e){lnMsg("That file isn't valid JSON: "+esc(e.message),1);return}
 const incoming=Array.isArray(d)?d:d&&d.learned,P=learnedProblems(incoming);
 if(P.length){lnMsg("Nothing imported. "+problemList(P),1);return}
 const L=learnedList();let added=0,replaced=0;
 for(const n of clone(incoming)){const i=L.findIndex(x=>x.id===n.id);if(i>=0){L[i]=n;replaced++}else{L.push(n);added++}}
 save();drawLearned([LN.tag]);
 lnMsg(`Imported: ${added} new, ${replaced} replaced.`);
}
const LN_ACT={
 write(){lnShow(false);$("#ln-md").focus()},
 preview(){lnShow(true)},
 edit(id){
  const n=learnedList().find(x=>x.id===id);if(!n)return;
  LN.editing=id;$("#ln-md").value=n.md;$("#ln-tag").value=n.tag||"";$("#ln-link").value=n.link||"";
  $("#ln-state").textContent=`Editing the note from ${lnDate(n.created)}`;$("#ln-save").textContent="Update";$("#ln-cancel").hidden=false;
  lnShow(false);lnMsg("");drawLnList();
  $("#ln-cap").scrollIntoView({behavior:"smooth",block:"start"});$("#ln-md").focus({preventScroll:true});
 },
 cancel(){lnReset();lnMsg("");drawLnList()},
 del(id){
  const L=learnedList(),i=L.findIndex(x=>x.id===id);if(i<0)return;
  if(!confirm("Delete this note? This can't be undone."))return;
  L.splice(i,1);save();if(LN.editing===id)lnReset();drawLnFilter();drawLnList();lnMsg("Deleted.");
 },
 export(){download("learned.json",JSON.stringify({learned:learnedList()},null,2)+"\n","application/json")}
};
registerView("learned",drawLearned);
