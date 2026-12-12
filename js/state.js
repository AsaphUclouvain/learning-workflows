/* ============ State: helpers and what this browser has saved ============
   ED holds every edit the user makes in the page:
     min    timer minutes per step     "flow:step" -> minutes
     notes  notes per step             "flow:step" -> text
     res    edited Resources page      null = config/resources.config.js
     growPage  edited Grow page        null = config/grow.config.js
     site   edited site texts          null = config/site.config.js
     grow   your notes from books (the notes box on Grow)
     flows  edited flows (config shape) null = config/flows.config.js
     flowsSaved  when the flows were last saved in this browser */
const LS="wf-edits-v1";
const blankEdits=()=>({min:{},notes:{},res:null,grow:"",growPage:null,site:null,flows:null,flowsSaved:null});
let ED=blankEdits();
try{Object.assign(ED,JSON.parse(localStorage.getItem(LS))||{})}catch(e){}
const save=()=>{try{localStorage.setItem(LS,JSON.stringify(ED))}catch(e){}};
const esc=s=>String(s??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const $=s=>document.querySelector(s);
const clone=x=>JSON.parse(JSON.stringify(x));
/* Save a text file to the user's downloads */
function download(name,text,type){const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([text],{type}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}
let cur={flow:"stuck",node:null,edge:null},trail=[];
