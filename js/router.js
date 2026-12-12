/* ============ Routing ============
   The address is #<view>/<arg>/<arg>. Each page registers itself with
   registerView(name, render): render gets the args after the view name.
   To add a page: add <section class="wf-view" id="v-<name>" hidden> and a
   nav link with data-v="<name>" to index.html, then a js/views/<name>.js
   that calls registerView, loaded before js/main.js. */
const VIEWS={};
function registerView(name,render){VIEWS[name]=render}
function route(){
 const p=(location.hash||"#home").slice(1).split("/").map(decodeURIComponent);
 const v=VIEWS[p[0]]?p[0]:"home";
 document.querySelectorAll(".wf-view").forEach(s=>s.hidden=s.id!=="v-"+v);
 document.querySelectorAll(".wf-nav a").forEach(a=>{if(a.dataset.v===v)a.setAttribute("aria-current","page");else a.removeAttribute("aria-current")});
 hideTip();
 VIEWS[v](p.slice(1));
}
window.addEventListener("hashchange",route);
