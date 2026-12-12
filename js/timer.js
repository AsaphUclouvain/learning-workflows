/* ============ Timer ============ */
const T={node:null,end:0,left:0,run:false,label:"",iv:null,ctx:null};
function startT(key,n,min){
 try{T.ctx=T.ctx||new (window.AudioContext||window.webkitAudioContext)()}catch(e){}
 if(T.node!==key||!T.left){T.left=min*60000}
 T.node=key;T.label=n.t;T.end=Date.now()+T.left;T.run=true;clearInterval(T.iv);T.iv=setInterval(tick,250);tick();drawPanel();
}
function pauseT(){T.left=Math.max(0,T.end-Date.now());T.run=false;clearInterval(T.iv);chip();drawPanel()}
function stopT(){T.run=false;T.left=0;T.node=null;clearInterval(T.iv);$("#chip").hidden=true;drawPanel()}
function tick(){const ms=T.end-Date.now();if(ms<=0){T.run=false;T.left=0;clearInterval(T.iv);beep();chip(true);return}chip()}
function fmt(ms){const s=Math.ceil(ms/1000);return Math.floor(s/60)+":"+String(s%60).padStart(2,"0")}
function chip(up){const c=$("#chip");c.hidden=false;c.classList.toggle("up",!!up);
 if(up){const [fid,nid]=T.node.split(":"),F=findFlow(fid),e=F&&F.edges.find(x=>x[0]===nid&&x[2]==="no");
  c.textContent=`Time's up: ${T.label}${e?" → if it didn't work: "+F.nodes.find(x=>x.id===e[1]).t:" → decide your next step"}`;}
 else c.textContent=`⏱ ${fmt(T.run?T.end-Date.now():T.left)} ${T.label}${T.run?"":" (paused)"}`;
 c.onclick=()=>{const [fid,nid]=T.node.split(":");location.hash=`#flow/${fid}/${nid}`};}
function beep(){try{const o=T.ctx.createOscillator(),g=T.ctx.createGain();o.frequency.value=660;o.connect(g);g.connect(T.ctx.destination);g.gain.setValueAtTime(.2,T.ctx.currentTime);g.gain.exponentialRampToValueAtTime(.001,T.ctx.currentTime+1.2);o.start();o.stop(T.ctx.currentTime+1.2)}catch(e){}if(navigator.vibrate)navigator.vibrate([200,100,200])}

