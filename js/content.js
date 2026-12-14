/* ============ Page content: Resources, Grow and site texts ============
   Each page reads its content from a config file (config/*.config.js) unless
   the user saved an edited copy in this browser (ED.res, ED.growPage, ED.site). */
const resConfig=()=>ED.res||RESOURCES_CONFIG;
const growConfig=()=>ED.growPage||GROW_CONFIG;
const siteConfig=()=>ED.site||SITE_CONFIG;

/* Resource cards by id, for flow steps (their resource list and examples popup) */
let resIndexOf=null,resIndex={};
function RES(){
 const C=resConfig();if(resIndexOf===C)return resIndex;
 resIndex={};for(const s of C.sections||[])for(const c of s.cards||[])if(c&&c.id)resIndex[c.id]=c;
 resIndexOf=C;return resIndex;
}

/* Text with **bold** and [links](https://...); [text](https://... "source") is a source badge */
const fmtText=t=>esc(t).replace(/\*\*(.+?)\*\*/g,"<b>$1</b>");
function rich(s){
 s=String(s??"");let out="",last=0,m;
 const re=/\[([^\]]+)\]\((https?:\/\/[^\s"]+?)(?:\s+"([^"]*)")?\)(?=$|[\s.,;:!?)])/g;
 while((m=re.exec(s))){out+=fmtText(s.slice(last,m.index))+`<a${m[3]==="source"?' class="src"':""} href="${esc(m[2])}">${fmtText(m[1])}</a>`;last=re.lastIndex}
 return out+fmtText(s.slice(last));
}

/* ---- checks, so a saved typo shows a message instead of a broken page ---- */
const isObj=x=>x&&typeof x==="object"&&!Array.isArray(x);
const isStr=x=>typeof x==="string";
const strList=x=>Array.isArray(x)&&x.every(isStr);
function editorProblems(C,P){if(C.editor!=null&&!(isObj(C.editor)&&isStr(C.editor.heading||"")&&isStr(C.editor.intro||"")))P.push("editor must be {heading, intro}.")}
function resourcesProblems(C){
 const P=[];if(!isObj(C)||!Array.isArray(C.sections))return["It must be an object with a sections list."];
 const ids=new Set();
 C.sections.forEach((s,i)=>{const at=`Section ${i+1}${s&&s.heading?` "${s.heading}"`:""}`;
  if(!isObj(s)){P.push(`${at}: must be an object.`);return}
  if(!isStr(s.heading))P.push(`${at}: heading must be text.`);
  if(s.intro!=null&&!isStr(s.intro))P.push(`${at}: intro must be text.`);
  if(s.layout==="cards"){
   if(!Array.isArray(s.fields)||!s.fields.every(f=>isObj(f)&&isStr(f.key)&&(f.type==null||f.type==="links")))P.push(`${at}: fields must be a list of {key, label, note, muted, type}.`);
   if(!Array.isArray(s.cards))P.push(`${at}: cards must be a list.`);
   else s.cards.forEach((c,j)=>{if(!isObj(c)){P.push(`${at}, card ${j+1}: must be an object.`);return}
    if(c.id!=null){if(!isStr(c.id)||!c.id)P.push(`${at}, card ${j+1}: id must be text.`);else if(ids.has(c.id))P.push(`${at}, card ${j+1}: id "${c.id}" is used twice.`);else ids.add(c.id)}
    for(const f of Array.isArray(s.fields)?s.fields:[])if(c[f.key]!=null&&(f.type==="links"?!(Array.isArray(c[f.key])&&c[f.key].every(l=>isObj(l)&&isStr(l.name))):!isStr(c[f.key])))P.push(`${at}, card ${j+1}: ${f.key} must be ${f.type==="links"?"a list of {name, url, note}":"text"}.`);
    for(const k of ["links","tools"])if(c[k]!=null&&!(Array.isArray(c[k])&&c[k].every(l=>isObj(l)&&isStr(l.name))))P.push(`${at}, card ${j+1}: ${k} must be a list of {name, url, note}.`)});
  }else if(s.layout==="table"){
   if(!strList(s.columns))P.push(`${at}: columns must be a list of text.`);
   if(!Array.isArray(s.rows)||!s.rows.every(strList))P.push(`${at}: rows must be a list of lists of text.`);
  }else P.push(`${at}: layout must be cards or table.`);
 });
 editorProblems(C,P);return P;
}
function growProblems(C){
 const P=[];if(!isObj(C)||!Array.isArray(C.sections))return["It must be an object with a sections list."];
 C.sections.forEach((s,i)=>{const at=`Section ${i+1}${s&&s.heading?` "${s.heading}"`:""}`;
  if(!isObj(s)){P.push(`${at}: must be an object.`);return}
  if(!isStr(s.heading))P.push(`${at}: heading must be text.`);
  if(s.intro!=null&&!isStr(s.intro))P.push(`${at}: intro must be text.`);
  if(s.cards!=null&&!(Array.isArray(s.cards)&&s.cards.every(c=>isObj(c)&&isStr(c.title)&&["badge","text","note"].every(k=>c[k]==null||isStr(c[k]))&&(c.badgeStyle==null||["high","moderate","low"].includes(c.badgeStyle)))))P.push(`${at}: cards must be a list of {title, badge, badgeStyle (high, moderate or low), text, note}.`);
  if(s.list!=null&&!strList(s.list))P.push(`${at}: list must be a list of text.`);
 });
 editorProblems(C,P);return P;
}
function siteProblems(C){
 const P=[];if(!isObj(C))return["It must be an object."];
 for(const k of ["pageTitle","title","kicker","updated","lede","footer"])if(C[k]!=null&&!isStr(C[k]))P.push(`${k} must be text.`);
 if(!isObj(C.home))P.push("home must be an object.");else{for(const k of ["stuck","stuckFlow","flowsHeading","notesHeading"])if(C.home[k]!=null&&!isStr(C.home[k]))P.push(`home.${k} must be text.`);if(C.home.notes!=null&&!strList(C.home.notes))P.push("home.notes must be a list of text.")}
 if(!isObj(C.flowBanner)||!isStr(C.flowBanner.confirmed||"")||!isStr(C.flowBanner.draft||""))P.push("flowBanner must be {confirmed, draft}.");
 if(!isObj(C.sources)||!strList(C.sources.items||[]))P.push("sources must be {heading, items}.");
 if(C.learned!=null&&!(isObj(C.learned)&&isStr(C.learned.heading||"")&&isStr(C.learned.intro||"")&&isStr(C.learned.workerUrl||"")))P.push("learned must be {heading, intro, workerUrl}.");
 editorProblems(C,P);return P;
}

/* Copies saved by older versions of the site (or broken ones) go back to the config file */
function loadContent(){
 if(ED.res&&!Array.isArray(ED.res.sections))ED.res=migrateOldResources(ED.res);
 if(ED.res&&resourcesProblems(ED.res).length){console.warn("Saved resources have problems; using the config file.");ED.res=null}
 if(ED.growPage&&growProblems(ED.growPage).length){console.warn("Saved Grow page has problems; using the config file.");ED.growPage=null}
 if(ED.site&&siteProblems(ED.site).length){console.warn("Saved site texts have problems; using the config file.");ED.site=null}
 save();
}
/* The first version saved resources as {id: {t, when, use, links, tools, rows}}. */
function migrateOldResources(old){
 if(!isObj(old))return null;
 const C=clone(RESOURCES_CONFIG),seen=new Set();
 for(const s of C.sections){
  for(const c of s.cards||[]){const o=old[c.id];if(!isObj(o))continue;seen.add(c.id);
   if(isStr(o.t))c.title=o.t;for(const k of ["when","use","limits","links","tools"])if(o[k]!==undefined)c[k]=o[k]}
  if(s.layout==="table"&&isObj(old.os)){seen.add("os");if(isStr(old.os.t))s.heading=old.os.t;if(Array.isArray(old.os.rows))s.rows=old.os.rows}
 }
 const extra=Object.keys(old).filter(k=>!seen.has(k)&&isObj(old[k]));
 if(extra.length)C.sections[0].cards.push(...extra.map(k=>{const o=old[k],c={id:k,title:o.t||k};for(const f of ["when","use","limits","links","tools"])if(o[f]!==undefined)c[f]=o[f];return c}));
 return JSON.stringify(C)===JSON.stringify(RESOURCES_CONFIG)?null:C;
}
