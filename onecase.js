/* Rhode Island (owner, Dec 22, 2026): one case, one listing, and no crime on the front page.
   Every reader of the crime files gets only the newest story of a case; other reports of the same case
   (data/crime-watch.json openCases[].match) are left out of the lists. */
(function(){
const real=window.fetch.bind(window),J=u=>real(u,{cache:'no-store'}).then(r=>r.json());
let rules;
function trim(w){const S=w.stories||[],old=new Set(S.flatMap(s=>s.follows||[]));
  const C=(w.openCases||[]).filter(c=>c.match&&S.some(s=>(c.storyIds||[]).includes(s.id))).map(c=>new RegExp(c.match,'i'));
  const src=new Set(S.flatMap(s=>(s.sources||[]).map(x=>x[1])));
  const keep=x=>!src.has(x.url)&&!C.some(r=>r.test(x.headline||''));
  return{keep,w:Object.assign({},w,{stories:S.filter(s=>!old.has(s.id)),headlines:(w.headlines||[]).filter(keep),statements:(w.statements||[]).filter(keep)})}}
window.fetch=function(u,o){const s=String(u&&u.url||u),m=/(^|\/)data\/(crime-watch|crime)\.json(\?|$)/.exec(s);
  if(!m)return real(u,o);
  return real(u,o).then(async r=>{if(!r.ok)return r;const d=await r.clone().json();let out;
    if(m[2]==='crime-watch')out=trim(d).w;
    else{rules=rules||J('/data/crime-watch.json?'+Math.floor(Date.now()/6e5)).then(trim);const t=await rules.catch(()=>null);out=t?Object.assign({},d,{items:(d.items||[]).filter(t.keep)}):d}
    return new Response(JSON.stringify(out),{status:200,headers:{'content-type':'application/json'}})}).catch(()=>real(u,o))};
/* tabs match Seattle (owner, Dec 22, 2026) */
const css=document.createElement('style'),R=':root'+':not(#_)'.repeat(9)+' #nav ';
css.textContent=':root'+':not(#_)'.repeat(9)+' #nav:not(.open27) .nb27[data-k="music"]{display:inline-flex!important}#news27 .ln27{display:none!important}'+['.nb27[data-k="politics"]','.nb27[data-k="tech"]','.nb27[data-k="explore"]','.pol27t','.ent27t','.more27'].map(x=>R+x).join(',')+'{display:none!important}'+R+'.nb27[data-k="crime watch"],'+R+'.cw27t{order:6!important}';
document.head.appendChild(css);
const OFF='#coverSlot .cvside>.sea-h:not(.ent27h):not(.nat),#coverSlot .cvside>.sea-g:not(.ent27fg),#coverSlot .cvcrime,.crime-spr';
const hide=()=>document.querySelectorAll(OFF).forEach(e=>{if(e.style.display!=='none'||e.style.getPropertyPriority('display')!=='important')e.style.setProperty('display','none','important')});
new MutationObserver(hide).observe(document.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:['style','class']});
})();
