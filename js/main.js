/* ============ Start-up and page-wide buttons ============ */

/* All edits (timers, notes, resources, flows, Learned notes kept in this browser) in one file */
$("#exp").onclick=()=>download("my-workflow-edits.json",JSON.stringify(ED,null,1),"application/json");
$("#imp").onchange=e=>{const f=e.target.files[0];if(!f)return;e.target.value="";f.text().then(t=>{try{ED=Object.assign(blankEdits(),JSON.parse(t));loadContent();loadFlows();EDIT=null;applySite();route()}catch(x){alert("That file isn't valid.")}})};
$("#rst").onclick=()=>{if(confirm("Reset all your edits: timers, notes, flows, the Learned notes kept only in this browser (notes in the repo stay), and the Resources, Grow and site texts? Export edits first if you want to keep them.")){ED=blankEdits();save();loadFlows();EDIT=null;applySite();route()}};

/* Flow JSON on the home page */
$("#flowimp").onchange=e=>{const f=e.target.files[0];if(!f)return;e.target.value="";f.text().then(t=>{const id=importFlows(t);if(id)location.hash="#flow/"+encodeURIComponent(id)})};
$("#flowexp").onclick=()=>exportFlows(activeFlowsConfig(),"flows.json");

$("#zo").onclick=()=>setZoom(-1);$("#zi").onclick=()=>setZoom(1);$("#zr").onclick=()=>setZoom("fit");
$("#headcats").innerHTML=CAT_ORDER.filter(k=>k!=="start").map(k=>catChip(k)).join("");
loadFlows();loadContent();applySite();route();loadQuote();scheduleMidnight();
