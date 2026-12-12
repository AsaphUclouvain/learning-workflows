/* ============ Daily quote (refreshes per local day, in your browser) ============ */
const QK="wf-quote";
function today(){const d=new Date();return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")}
function showQuote(q,note){const el=$("#quote");el.querySelector("q").textContent=q.q;el.querySelector("p").innerHTML=`${q.link?`<a href="${esc(q.link)}">${esc(q.a)}</a>`:esc(q.a)}${note?" · "+esc(note):""} · <span>from the free Quotable API, attribution as it lists it, <a href="https://en.wikiquote.org/w/index.php?search=${encodeURIComponent(q.q)}">check it</a></span>`}
async function loadQuote(){
 const t=today();let c=null;try{c=JSON.parse(localStorage.getItem(QK))}catch(e){}
 if(c&&c.date===t){showQuote(c);return}
 const [y,m,d]=t.split("-").map(Number),day=Math.floor(Date.UTC(y,m-1,d)/864e5);
 try{
  const ctl=new AbortController();setTimeout(()=>ctl.abort(),8000);
  const r=await fetch(`https://api.quotable.kurokeita.dev/api/quotes?limit=10&page=${day%200+1}`,{signal:ctl.signal});
  if(!r.ok)throw new Error(r.status);const j=await r.json(),arr=j.data||[];if(!arr.length)throw new Error("empty");
  const x=arr[(day*7)%arr.length],q={date:t,q:x.content,a:x.author&&x.author.name||"Unknown",link:x.author&&x.author.link||""};
  try{localStorage.setItem(QK,JSON.stringify(q))}catch(e){}showQuote(q);
 }catch(e){
  if(c)showQuote(c,"offline, saved from "+c.date);
  else{const el=$("#quote");el.querySelector("q").textContent="You do not rise to the level of your goals. You fall to the level of your systems.";el.querySelector("p").innerHTML='James Clear, <a href="https://jamesclear.com/atomic-habits">Atomic Habits</a> · quote service unreachable, showing a saved one'}
 }
}
function scheduleMidnight(){const n=new Date(),nx=new Date(n.getFullYear(),n.getMonth(),n.getDate()+1,0,0,5);setTimeout(()=>{loadQuote();scheduleMidnight()},nx-n)}

