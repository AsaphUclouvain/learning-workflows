/* ============ Learned page: #learned or #learned/<tag> ============
   Quick notes on things you learn on the spot, kept as raw markdown and
   drawn as HTML with mdHTML. A note:
     {id, md, tag?, link?, created, updated?}   dates are ISO strings
   Shared notes (in the repo, synced through the Worker) come from
   js/learnedsync.js; notes kept only in this browser are in ED.learned and
   marked as such. The page frame (the capture box) is built once, so a
   half-typed note survives switching tag filters; it is also saved as a
   draft in this browser, so it survives a reload or a failed save. */
const LN={editing:null,preview:false,tag:"",q:"",busy:false}; // editing: id of the note in the box (null = new note)
const learnedList=()=>Array.isArray(ED.learned)?ED.learned:(ED.learned=[]);
const lnDate=d=>new Date(d).toLocaleDateString(undefined,{year:"numeric",month:"short",day:"numeric"});
const lnWhen=d=>new Date(d).toLocaleString(undefined,{month:"short",day:"numeric",hour:"numeric",minute:"2-digit"});
const lnHost=u=>{try{return new URL(u).hostname.replace(/^www\./,"")}catch(e){return u}};
const lnTagHref=t=>"#learned/"+encodeURIComponent(t);
const lnNewId=()=>"n"+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
/* Every note shown, as [note, local]. A note kept in this browser hides the shared one with its id
   (it is the newer version, waiting to be uploaded). */
function lnAll(){
 const L=learnedList(),mine=new Set(L.map(n=>n.id));
 return [...sharedNotes().filter(n=>!mine.has(n.id)).map(n=>[n,false]),...L.map(n=>[n,true])];
}
const lnFind=id=>lnAll().find(([n])=>n.id===id)||[null,false];
/* A note's words as they read, without markdown symbols, so "true in JS" finds "**true** in JS". Cached per text. */
const LN_TEXT=new Map();
function lnText(n){
 if(!LN_TEXT.has(n.md)){const d=document.createElement("div");d.innerHTML=mdHTML(n.md);LN_TEXT.set(n.md,d.textContent.replace(/\s+/g," "))}
 return LN_TEXT.get(n.md)+" "+(n.tag||"");
}

/* Tags with how many notes use each, most used first */
function learnedTags(){
 const c={};for(const [n] of lnAll())if(n.tag)c[n.tag]=(c[n.tag]||0)+1;
 return Object.keys(c).sort((a,b)=>c[b]-c[a]||a.localeCompare(b)).map(t=>[t,c[t]]);
}

function drawLearned([tag]){
 LN.tag=tag||"";
 if(!$("#ln-cap"))buildLearned();
 const C=siteConfig().learned||{};
 $("#ln-head").innerHTML=`<h2>${esc(C.heading||"Learned")}</h2>${C.intro?`<p>${rich(C.intro)}</p>`:""}`;
 if(LN.editing&&!lnFind(LN.editing)[0])lnReset(); // the note went away (import, reset, another device)
 if(!LN.editing&&LN.tag&&!$("#ln-tag").value)$("#ln-tag").value=LN.tag;
 lnRedraw();
}
const lnRedraw=()=>{drawLnSync();drawLnFilter();drawLnList()};

function buildLearned(){
 const V=$("#v-learned");
 V.innerHTML=`<div id="ln-head"></div>
<div class="ln-sync" id="ln-sync" role="status"></div>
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
<details class="ln-set" id="ln-set"><summary>Sync settings</summary>
<form id="ln-setf" novalidate><p class="wf-small">Notes are saved to <code>data/learned.json</code> in the site's repo through your sync Worker, so every device sees the same notes. The repo is public, so anyone can read them. The passphrase is the one you set as the Worker's <code>PASSPHRASE</code> secret.</p>
<div class="ln-fields"><label class="ed-f"><span>Worker address</span><input id="ln-url" type="url" inputmode="url" autocomplete="off" placeholder="https://learned-sync.you.workers.dev"></label><label class="ed-f"><span>Passphrase</span><input id="ln-pass" type="password" autocomplete="current-password"></label></div>
<label class="ed-tick"><input type="checkbox" id="ln-remember"> Remember the passphrase on this device</label>
<div class="ln-capbar"><button type="submit" class="wf-btn pri" id="ln-setsave">Save and check</button><span class="wf-jsonmsg" id="ln-setmsg" role="status"></span></div></form></details>
<div class="ln-io"><button type="button" class="wf-btn" data-ln="export">Export notes JSON</button><label class="wf-btn">Import notes JSON<input type="file" id="ln-imp" accept=".json,application/json" hidden></label><span class="wf-small">An import goes into this browser first; then you can upload it.</span></div>`;
 $("#ln-cap").onsubmit=e=>{e.preventDefault();lnSave()};
 $("#ln-setf").onsubmit=e=>{e.preventDefault();lnSaveSettings()};
 V.addEventListener("click",e=>{const b=e.target.closest("[data-ln]");if(b&&LN_ACT[b.dataset.ln])LN_ACT[b.dataset.ln](b.dataset.id)});
 V.addEventListener("keydown",e=>{
  if(!e.target.closest("#ln-cap"))return;
  if(e.key==="Enter"&&(e.ctrlKey||e.metaKey)){e.preventDefault();lnSave()}
  else if(e.key==="Escape"&&LN.editing){e.preventDefault();LN_ACT.cancel()}
 });
 V.addEventListener("input",e=>{if(e.target.id==="ln-q"){LN.q=e.target.value;drawLnList()}else if(e.target.closest("#ln-cap"))lnKeepDraft()});
 $("#ln-imp").onchange=e=>{const f=e.target.files[0];if(!f)return;e.target.value="";f.text().then(lnImport)};
 const S=syncCfg();$("#ln-url").value=S.url;$("#ln-pass").value=S.pass;$("#ln-remember").checked=S.remember||!S.url;
 lnRestoreDraft();
 lnLoad();
 /* Coming back to the tab (phone unlocked, laptop woken) reads the notes again, so another device's notes show */
 document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible"&&!$("#v-learned").hidden&&(!SY.at||Date.now()-Date.parse(SY.at)>60000))lnLoad()});
}

function lnLoad(){
 if(SY.loading)return;
 const p=loadShared();drawLnSync();
 p.then(()=>{if(LN.editing&&!lnFind(LN.editing)[0])lnReset();lnRedraw()});
}

/* The line above the box: where the notes come from, and what's waiting in this browser */
function drawLnSync(){
 const {url}=syncCfg(),local=learnedList().length;
 let t;
 if(SY.loading)t=`<span>Loading notes…</span>`;
 else if(SY.at&&!SY.error)t=`<span${SY.warn?' class="bad"':""}>${SY.warn?esc(SY.warn)+" ":""}${SY.from==="worker"?"Synced with the repo":"From the site's copy of the repo (it can be a few minutes behind)"}, ${esc(lnWhen(SY.at))}.</span>`;
 else if(SY.at)t=`<span class="bad">Couldn't load the notes: ${esc(SY.error)} Showing the copy saved in this browser from ${esc(lnWhen(SY.at))}.</span>`;
 else t=SY.error?`<span class="bad">Couldn't load the notes: ${esc(SY.error)}</span>`:"";
 if(!SY.loading)t+=` <button type="button" class="ln-link" data-ln="reload">Reload</button>`;
 if(!url)t+=`<span>Sync isn't set up, so new notes stay in this browser. <button type="button" class="ln-link" data-ln="setup">Set up sync</button></span>`;
 if(local)t+=`<span class="ln-local">${local} note${local===1?" is":"s are"} only in this browser.${url?` <button type="button" class="wf-btn" data-ln="upload"${LN.busy?" disabled":""}>Upload to the repo</button>`:""}</span>`;
 $("#ln-sync").innerHTML=t;
}

function drawLnFilter(){
 const T=learnedTags(),all=lnAll().length;
 $("#ln-tags").innerHTML=T.map(([t])=>`<option value="${esc(t)}">`).join("");
 const q=$("#ln-q");const keep=q&&document.activeElement===q;
 $("#ln-filter").innerHTML=all?`<div class="ln-chips" role="group" aria-label="Filter by tag"><a class="ln-chip" href="#learned"${LN.tag?"":' aria-current="true"'}>All <small>${all}</small></a>${T.map(([t,c])=>`<a class="ln-chip" href="${esc(lnTagHref(t))}"${t===LN.tag?' aria-current="true"':""}>${esc(t)} <small>${c}</small></a>`).join("")}</div><input class="ln-q" id="ln-q" type="search" placeholder="Search notes" aria-label="Search notes" value="${esc(LN.q)}">`:"";
 if(keep)$("#ln-q").focus();
}

function drawLnList(){
 const q=LN.q.trim().toLowerCase(),A=lnAll();
 const shown=A.filter(([n])=>(!LN.tag||n.tag===LN.tag)&&(!q||lnText(n).toLowerCase().includes(q)))
  .sort(([a],[b])=>String(b.created).localeCompare(String(a.created)));
 $("#ln-list").innerHTML=shown.length?shown.map(([n,local])=>lnCard(n,local)).join(""):`<p class="wf-small ln-empty">${A.length?"No notes match.":SY.loading?"Loading notes…":"No notes yet. Write the first one above."}</p>`;
}

const lnCard=(n,local)=>`<article class="ln-note${n.id===LN.editing?" editing":""}">
<div class="ln-meta">${n.tag?`<a class="wf-tag" href="${esc(lnTagHref(n.tag))}">${esc(n.tag)}</a>`:""}<time datetime="${esc(n.created)}">${esc(lnDate(n.created))}</time>${n.updated?`<span title="Edited ${esc(lnDate(n.updated))}">· edited</span>`:""}${local?`<span class="ln-only" title="Not in the repo yet">only in this browser</span>`:""}</div>
<div class="ln-body">${mdHTML(n.md)}</div>
${n.link?`<a class="ln-src" href="${esc(n.link)}" target="_blank" rel="noopener noreferrer">Source: ${esc(lnHost(n.link))}</a>`:""}
<div class="ln-acts"><button type="button" class="wf-btn" data-ln="edit" data-id="${esc(n.id)}">Edit</button><button type="button" class="wf-btn ln-del" data-ln="del" data-id="${esc(n.id)}"${LN.busy&&!local?" disabled":""}>Delete</button></div>
</article>`;

function lnMsg(t,bad){const m=$("#ln-msg");m.innerHTML=t;m.classList.toggle("bad",!!bad)}
/* While a change is on its way: one at a time, so the box and the list can't get ahead of the repo */
function lnBusy(on,t){
 LN.busy=on;$("#ln-save").disabled=on;
 if(t)lnMsg(t);
 document.querySelectorAll('#v-learned [data-ln="upload"],#v-learned .ln-del').forEach(b=>b.disabled=on);
}
/* Back to an empty "new note" box. The tag stays, so several notes on one topic go fast. */
function lnReset(){
 LN.editing=null;$("#ln-md").value="";$("#ln-link").value="";
 $("#ln-state").textContent="New note";$("#ln-save").textContent="Save";$("#ln-cancel").hidden=true;lnShow(false);
 writeLS(LN_DRAFT,null);
}
function lnShow(preview){
 LN.preview=preview;
 $("#ln-md").hidden=preview;$("#ln-prev").hidden=!preview;
 document.querySelectorAll("#ln-cap .ed-modeb").forEach(b=>b.setAttribute("aria-pressed",String((b.dataset.ln==="preview")===preview)));
 if(preview){const s=$("#ln-md").value;$("#ln-prev").innerHTML=s.trim()?mdHTML(s):'<p class="wf-small">Nothing to preview yet.</p>'}
}
/* The box as a draft in this browser, so a reload or a failed save loses nothing */
function lnKeepDraft(){
 const md=$("#ln-md").value,link=$("#ln-link").value;
 writeLS(LN_DRAFT,md.trim()||link.trim()||LN.editing?{md,tag:$("#ln-tag").value,link,editing:LN.editing}:null);
}
function lnRestoreDraft(){
 const d=readLS(LN_DRAFT);if(!d||typeof d!=="object")return;
 if(d.editing&&lnFind(d.editing)[0])lnEditMode(d.editing); // a note deleted meanwhile: the text stays, as a new note
 $("#ln-md").value=String(d.md||"");$("#ln-tag").value=String(d.tag||"");$("#ln-link").value=String(d.link||"");
}
function lnEditMode(id){
 const [n]=lnFind(id);LN.editing=id;
 $("#ln-state").textContent=`Editing the note from ${lnDate(n.created)}`;$("#ln-save").textContent="Update";$("#ln-cancel").hidden=false;
}
/* The note in the box, as it will be saved */
function lnFromBox(){
 const md=$("#ln-md").value,tag=$("#ln-tag").value.trim(),link=$("#ln-link").value.trim();
 if(!md.trim()){lnShow(false);lnMsg("Write something first.",1);$("#ln-md").focus();return null}
 if(link&&!isHttp(link)){lnMsg("The source link must start with http:// or https://.",1);$("#ln-link").focus();return null}
 const now=new Date().toISOString(),was=LN.editing&&lnFind(LN.editing)[0];
 const n={id:was?was.id:lnNewId(),md,created:was?was.created:now};
 if(tag)n.tag=tag;
 if(link)n.link=link;
 if(was)n.updated=now;
 return n;
}
/* Put a note in this browser's list (new, or replacing the one with its id) */
function lnKeepLocal(n){
 const L=learnedList(),i=L.findIndex(x=>x.id===n.id);
 if(i>=0)L[i]=n;else L.unshift(n);
 save();
}
function lnDone(t){lnReset();lnRedraw();lnMsg(t);$("#ln-md").focus()}
async function lnSave(){
 if(LN.busy)return;
 const n=lnFromBox();if(!n)return;
 const was=!!n.updated,local=was&&lnFind(n.id)[1];
 if(local||!syncCfg().url){ // a note kept in this browser stays there until you upload it
  lnKeepLocal(n);
  lnDone((was?"Updated":"Saved")+(syncCfg().url?" in this browser. Upload it to share it.":" in this browser only. Set up sync to share notes across devices."));
  return;
 }
 lnBusy(true,"Saving to the repo…");
 try{
  await sendChange(was?"update":"add",{note:n});
  lnBusy(false);lnDone(was?"Updated in the repo.":"Saved to the repo. Your other devices get it the next time they load the notes.");
 }catch(e){
  lnBusy(false);LN.failed=n;
  lnMsg(`Not saved: ${esc(e.message)} <button type="button" class="ln-link" data-ln="keep">Keep it in this browser for now</button>`,1);
  if(e.status===401)lnOpenSettings(true);
 }
}
function lnOpenSettings(pass){
 const d=$("#ln-set");d.open=true;d.scrollIntoView({behavior:"smooth",block:"center"});
 $(pass&&$("#ln-url").value?"#ln-pass":"#ln-url").focus({preventScroll:true});
}
async function lnSaveSettings(){
 const url=$("#ln-url").value.trim().replace(/\/+$/,""),pass=$("#ln-pass").value,remember=$("#ln-remember").checked;
 const m=(t,bad)=>{const e=$("#ln-setmsg");e.innerHTML=t;e.classList.toggle("bad",!!bad)};
 if(url&&!isHttp(url)){m("The address must start with https://.",1);return}
 setSyncCfg(url,pass,remember);
 if(!url){m("Saved. Without a Worker address, new notes stay in this browser.");lnRedraw();return}
 if(!pass){m("Saved. Type the passphrase too, or saving will ask for it.");lnLoad();return}
 m("Checking…");$("#ln-setsave").disabled=true;
 try{await sendChange("check",{});m("Connected: the passphrase works.");lnLoad()}
 catch(e){m(esc(e.message),1)}
 $("#ln-setsave").disabled=false;
}
function lnImport(text){
 let d;try{d=JSON.parse(text)}catch(e){lnMsg("That file isn't valid JSON: "+esc(e.message),1);return}
 const incoming=notesOf(d),P=learnedProblems(incoming);
 if(P.length){lnMsg("Nothing imported. "+problemList(P),1);return}
 const L=learnedList();let added=0,replaced=0;
 for(const n of clone(incoming)){const i=L.findIndex(x=>x.id===n.id);if(i>=0){L[i]=n;replaced++}else{L.push(n);added++}}
 save();drawLearned([LN.tag]);
 lnMsg(`Imported into this browser: ${added} new, ${replaced} replaced.${syncCfg().url?" Upload them to share them.":""}`);
}
const LN_ACT={
 write(){lnShow(false);$("#ln-md").focus()},
 preview(){lnShow(true)},
 edit(id){
  const [n]=lnFind(id);if(!n)return;
  lnEditMode(id);$("#ln-md").value=n.md;$("#ln-tag").value=n.tag||"";$("#ln-link").value=n.link||"";
  lnShow(false);lnMsg("");drawLnList();lnKeepDraft();
  $("#ln-cap").scrollIntoView({behavior:"smooth",block:"start"});$("#ln-md").focus({preventScroll:true});
 },
 cancel(){lnReset();lnMsg("");drawLnList()},
 async del(id){
  const [n,local]=lnFind(id);if(!n||LN.busy)return;
  if(!confirm(local?"Delete this note from this browser? This can't be undone.":"Delete this note from the repo, on every device? You can still find it in the repo's history."))return;
  if(local){const L=learnedList();L.splice(L.findIndex(x=>x.id===id),1);save();if(LN.editing===id)lnReset();lnRedraw();lnMsg("Deleted.");return}
  lnBusy(true,"Deleting…");
  try{await sendChange("delete",{id});lnBusy(false);if(LN.editing===id)lnReset();lnRedraw();lnMsg("Deleted from the repo.")}
  catch(e){lnBusy(false);lnMsg(`Not deleted: ${esc(e.message)}`,1);if(e.status===401)lnOpenSettings(true)}
 },
 keep(){
  const n=LN.failed;if(!n)return;LN.failed=null;
  lnKeepLocal(n);lnDone("Kept in this browser. Upload it when sync works again.");
 },
 async upload(){
  const L=learnedList();if(!L.length||LN.busy)return;
  const ids=new Set(L.map(n=>n.id));
  lnBusy(true,`Uploading ${L.length} note${L.length===1?"":"s"}…`);
  try{
   await sendChange("import",{notes:clone(L)});
   ED.learned=learnedList().filter(n=>!ids.has(n.id));save(); // notes written during the upload stay
   lnBusy(false);lnRedraw();lnMsg(`Uploaded ${ids.size} note${ids.size===1?"":"s"} to the repo.`);
  }catch(e){lnBusy(false);lnMsg(`Not uploaded: ${esc(e.message)}`,1);if(e.status===401)lnOpenSettings(true)}
 },
 reload(){lnLoad()},
 setup(){lnOpenSettings(false)},
 export(){download("learned.json",JSON.stringify({learned:lnAll().map(([n])=>n)},null,2)+"\n","application/json")}
};
registerView("learned",drawLearned);
