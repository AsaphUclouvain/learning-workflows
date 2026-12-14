/* ============ Learned notes: where they live and how they sync ============
   Shared notes live in data/learned.json in the repo, as {"learned": [note]}.
   The page reads them from the sync Worker (worker/learned-sync.js), which
   reads the file on GitHub, so a note saved on the phone shows on the laptop
   at the next load. Without a Worker (or when it can't be reached) the page
   reads the copy GitHub Pages serves, which can be a few minutes behind.
   The last list read is kept in this browser (LN_CACHE), so the page shows it
   at once, and still has it offline.
   Changes go to the Worker with your passphrase; the Worker commits the file.
   Notes in ED.learned are kept only in this browser: written before sync
   existed, imported from a file, or kept there when a save failed. The page
   offers to upload them.
   The Worker address and passphrase are saved under their own key, not in ED,
   so "Export edits" never puts the passphrase in a file. */
/* Checks for a list of notes (an imported file, the repo file, the cache): name the note and the problem */
const isHttp=u=>/^https?:\/\/\S+$/i.test(u);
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

const LN_CACHE="wf-learned-cache-v1",LN_SYNC="wf-learned-sync-v1",LN_DRAFT="wf-learned-draft-v1";
const readLS=k=>{try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}};
const writeLS=(k,v)=>{try{v==null?localStorage.removeItem(k):localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
/* notes: the shared list; at, from: when and where it was read ("worker" or "site");
   error: why the last load failed (the list shown is the cached one);
   warn: why the Worker was skipped when the site's copy was read instead;
   pass: the passphrase for this visit when it isn't remembered */
const SY={notes:[],at:null,from:"",error:"",warn:"",loading:false,pass:""};
{const c=readLS(LN_CACHE);if(c&&Array.isArray(c.notes)&&!learnedProblems(c.notes).length)Object.assign(SY,{notes:c.notes,at:c.at,from:c.from})}
const sharedNotes=()=>SY.notes;

/* Worker address (this browser's, else learned.workerUrl in the site config) and passphrase */
function syncCfg(){
 const s=readLS(LN_SYNC)||{},C=siteConfig().learned||{};
 return {url:String(s.url||C.workerUrl||"").trim().replace(/\/+$/,""),pass:s.pass||SY.pass,remember:!!s.pass};
}
function setSyncCfg(url,pass,remember){
 SY.pass=pass;
 writeLS(LN_SYNC,{url,...(remember&&pass?{pass}:{})});
}

function setShared(notes,from){
 SY.notes=notes;SY.at=new Date().toISOString();SY.from=from;
 writeLS(LN_CACHE,{notes,at:SY.at,from});
}

/* GET (body null) or POST to the Worker's /notes. Throws an Error with a message for the page. */
async function workerCall(url,body){
 let r;
 try{r=await fetch(url+"/notes",body?{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)}:{cache:"no-store"})}
 catch(e){throw new Error("Couldn't reach the sync Worker. You may be offline, or its address is wrong.")}
 let d=null;try{d=await r.json()}catch(e){}
 if(!r.ok)throw Object.assign(new Error((d&&d.error)||`The sync Worker answered ${r.status}.`),{status:r.status});
 if(!d||typeof d!=="object")throw new Error("The sync Worker sent something that isn't JSON.");
 return d;
}

const notesOf=d=>Array.isArray(d)?d:d&&d.learned;
/* Read the shared notes: Worker first, else the site's copy. Keeps the old list on failure. */
async function loadShared(){
 const {url}=syncCfg(),why=[];
 SY.loading=true;
 const tries=[];
 if(url)tries.push(["worker",async()=>(await workerCall(url,null)).notes]);
 if(location.protocol!=="file:")tries.push(["site",async()=>{const r=await fetch("data/learned.json",{cache:"no-cache"});if(!r.ok)throw new Error(`data/learned.json answered ${r.status}.`);return notesOf(await r.json())}]);
 else why.push("The page is opened from disk, so it can't read data/learned.json.");
 for(const [from,get] of tries){
  try{
   const notes=await get(),P=learnedProblems(notes);
   if(P.length)throw new Error("The notes file has problems: "+P[0]);
   setShared(notes,from);SY.warn=why.join(" ");SY.error="";SY.loading=false;return true;
  }catch(e){why.push(e.message)}
 }
 SY.error=why.join(" ");SY.warn="";SY.loading=false;return false;
}

/* Send one change (add, update, delete, import, check) and keep the list the Worker answers with */
async function sendChange(op,extra){
 const {url,pass}=syncCfg();
 if(!url)throw new Error("Set the Worker address in Sync settings first.");
 if(!pass)throw Object.assign(new Error("Type your passphrase in Sync settings first."),{status:401});
 const d=await workerCall(url,{passphrase:pass,op,...extra});
 if(Array.isArray(d.notes)){setShared(d.notes,"worker");SY.error=SY.warn=""}
 return d;
}
