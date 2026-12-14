/* ============ State: helpers and what this browser has saved ============
   ED holds every edit the user makes in the page:
     min    timer minutes per step     "flow:step" -> minutes
     notes  notes per step             "flow:step" -> text
     res    edited Resources page      null = config/resources.config.js
     growPage  edited Grow page        null = config/grow.config.js
     site   edited site texts          null = config/site.config.js
     grow   your notes from books (the notes box on Grow)
     flows  edited flows (config shape) null = config/flows.config.js
     flowsSaved  when the flows were last saved in this browser
     learned  Learned notes kept only in this browser (not in the repo yet), a list of
              {id, md, tag?, link?, created, updated?} (md is raw markdown).
              The shared notes, the sync settings and the draft have their own keys:
              see js/learnedsync.js. */
const LS="wf-edits-v1";
const blankEdits=()=>({min:{},notes:{},res:null,grow:"",growPage:null,site:null,flows:null,flowsSaved:null,learned:[]});
let ED=blankEdits();
try{Object.assign(ED,JSON.parse(localStorage.getItem(LS))||{})}catch(e){}
const save=()=>{try{localStorage.setItem(LS,JSON.stringify(ED))}catch(e){}};
const esc=s=>String(s??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const $=s=>document.querySelector(s);
const clone=x=>JSON.parse(JSON.stringify(x));
/* A list of problems from a check, as HTML for a message (the first 15) */
const problemList=P=>`<b>Fix these first:</b><ul>${P.slice(0,15).map(x=>`<li>${esc(x)}</li>`).join("")}${P.length>15?`<li>and ${P.length-15} more</li>`:""}</ul>`;
/* Save a text file to the user's downloads */
function download(name,text,type){const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([text],{type}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}
let cur={flow:"stuck",node:null,edge:null},trail=[];
