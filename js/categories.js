/* Step categories: one colour and one symbol per kind of step, the same in every flow */
const CATS={
start:{n:"Start / finish",i:'<path d="M8 5l11 7-11 7z"/>'},
understand:{n:"Understand",i:'<path d="M2.5 12s3.5-6.5 9.5-6.5 9.5 6.5 9.5 6.5-3.5 6.5-9.5 6.5S2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.8"/>'},
think:{n:"Think it through",i:'<path d="M11 5.5a3 3 0 0 0-5.6 1.2A3 3 0 0 0 3.8 12a3 3 0 0 0 1.8 5 3 3 0 0 0 5.4 1.2z"/><path d="M13 5.5a3 3 0 0 1 5.6 1.2 3 3 0 0 1 1.6 5.3 3 3 0 0 1-1.8 5 3 3 0 0 1-5.4 1.2z"/><path d="M11 5.5v13M13 5.5v13M6.5 10.5h2M15.5 13.5h2"/>'},
decide:{n:"Decide",i:'<path d="M9.2 9a2.9 2.9 0 1 1 4 2.7c-.8.4-1.2 1-1.2 1.9v.6"/><path d="M12 17.6v.2"/>'},
plan:{n:"Plan & record",i:'<rect x="5.5" y="4.5" width="13" height="16" rx="2"/><path d="M9.5 4.5V3h5v1.5M9 10h6M9 13.5h6M9 17h3.5"/>'},
code:{n:"Implement",i:'<rect x="4" y="5" width="16" height="11" rx="1.6"/><path d="M2.5 19.5h19M10.3 8.6 8 10.6l2.3 2M13.7 8.6l2.3 2-2.3 2"/>'},
check:{n:"Test & edge cases",i:'<path d="M12 3.2l7.5 3v5.6c0 4.6-3.2 7.8-7.5 9-4.3-1.2-7.5-4.4-7.5-9V6.2z"/><path d="M8.6 12.2l2.4 2.4 4.4-4.6"/>'},
lookup:{n:"Look it up",i:'<circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l5.5 5.5"/>'},
ai:{n:"Ask AI",i:'<path d="M11 3.5l1.9 5.1 5.1 1.9-5.1 1.9-1.9 5.1-1.9-5.1L4 10.5l5.1-1.9z"/><path d="M18 15l.9 2.1 2.1.9-2.1.9-.9 2.1-.9-2.1-2.1-.9 2.1-.9z"/>'},
link:{n:"Go to another flow",i:'<path d="M5 12h13M13 6.5l5.5 5.5-5.5 5.5"/>'}};
const CAT_ORDER=["start","understand","think","decide","plan","code","check","lookup","ai","link"];
/* A step's category: the one set in the config, else one that fits its type */
const TYPE_CAT={start:"start",end:"start",decide:"decide",res:"lookup",book:"lookup",src:"lookup",ai:"ai",link:"link"};
function catOf(fid,n){return n.cat||TYPE_CAT[n.k]||"think"}
const catIcon=k=>`<svg viewBox="0 0 24 24" aria-hidden="true">${CATS[k].i}</svg>`;
const catChip=(k,mini)=>`<span class="wf-cat cat-${k}${mini?" mini":""}"${mini?` title="${CATS[k].n}"`:""}>${catIcon(k)}${mini?"":CATS[k].n}</span>`;
