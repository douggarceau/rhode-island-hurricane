/* Rhode Island Music Directory, its own page at /?go=directory, as in Seattle (owner, Dec 21, 2026). Everything runs in the reader's browser: no scheduled task. */
(()=>{'use strict';
const CITY=window.CITY||{},CN=CITY.name||'';
const E=x=>String(x==null?'':x).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const flat=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/&/g,' and ').replace(/['’`]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
const key=s=>flat(s).replace(/^the /,'').replace(/ (tavern|saloon|seattle|studios?|recording( co)?|theatre|theater|lounge|cafe|and club)\b/g,'').replace(/ /g,'');
const web=u=>/^https?:\/\//.test(u||'')?u:'';
let data=null,q='';const open=new Set();
/* music places only: the churches, restaurants, clubs and other listings in data/directory.json are not shown here */
function load(){if(data)return data;
 return data=fetch('/data/directory.json',{cache:'no-cache'}).then(r=>{if(!r.ok)throw 0;return r.json()}).then(d=>{
  const L=(d.items||[]).filter(x=>x.c==='Entertainment venues'&&!x.cl).map(x=>({g:'Music Venues, Clubs and Theaters',n:x.n,w:web(x.w)||web(((x.s||[]).find(s=>web(s[1]))||[])[1]),m:x.a}));
  (window.RIBANDS&&RIBANDS.places||[]).forEach(x=>L.push({g:x[0],n:x[1],w:x[2]||'',m:x[3]||''}));
  const G=new Map();L.sort((a,b)=>flat(a.n).replace(/^the /,'').localeCompare(flat(b.n).replace(/^the /,''),'en',{numeric:true})).forEach(x=>{x.t=flat([x.n,x.m,x.g].join(' '));(G.get(x.g)||G.set(x.g,[]).get(x.g)).push(x)});
  return[...G].sort((a,b)=>a[0].localeCompare(b[0]));
 }).catch(e=>{data=null;throw e})}
const row=x=>'<li>'+(x.w?'<a href="'+E(x.w)+'" target="_blank" rel="noopener">'+E(x.n)+'</a>':'<b>'+E(x.n)+'</b>')+(x.m?'<span>'+E(x.m)+'</span>':'')+'</li>';
function paint(S){const out=S.querySelector('.d27-out');load().then(G=>{
  const w=flat(q).split(' ').filter(Boolean);let any=false;
  out.innerHTML=G.map(([t,L])=>{const R=w.length?L.filter(x=>w.every(y=>x.t.includes(y))):L;if(!R.length)return'';any=true;return'<details data-g="'+E(t)+'"'+(w.length||open.has(t)?' open':'')+'><summary>'+E(t)+'</summary><ul>'+R.map(row).join('')+'</ul></details>'}).join('');
  if(!any)out.innerHTML='<p>Nothing matches “'+E(q)+'”. Try part of a name.</p>';
 }).catch(()=>{out.innerHTML='<p>The directory did not load. Reload the page to try again.</p>'})}
function mount(host){if(!host||host.firstChild)return;
 host.innerHTML='<section id="dir27s" aria-labelledby="d27h"><h2 id="d27h">'+CN+' Music Directory</h2><input type="search" placeholder="Search a venue, club, theater, studio or station" aria-label="Search the music directory" autocomplete="off"><div class="d27-out"><p>Loading…</p></div></section>';
 const S=host.firstChild,i=S.querySelector('input');let t=0;i.value=q;i.addEventListener('input',()=>{clearTimeout(t);t=setTimeout(()=>{q=i.value.trim();paint(S)},120)});
 S.addEventListener('toggle',e=>{const g=e.target.dataset&&e.target.dataset.g;if(!g||q)return;if(e.target.open)open.add(g);else open.delete(g)},true);paint(S)}
function show(n){q=n||'';const i=document.querySelector('#dir27s input');if(i){i.value=q;paint(document.getElementById('dir27s'))}if(STATE.view!=='dir')go('dir')}
/* every old Business Directory button opens it here */
document.addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('#dirNb,.biz27,button[data-dir]');if(!a)return;e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();show('')},true);
window.DIR27={mount,show};
mount(document.getElementById('dirHost'));
})();
