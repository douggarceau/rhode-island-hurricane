/* Politics (owner directive, Dec 17, 2026). Shared by the editions.
   Site settings: window.POL27C = {home, tz, after, jt}
   Data: data/politics.json {asof, stories:[...], openStories:[...]}
   Order (owner, Dec 17, 2026): (1) scandals and police or government officials arrested and charged ("top": true),
   then, on Jamestown, official announcements from the Police Department, Fire, Town Council and Town Hall ("official": true),
   then city or town council stories ("council": true), then the rest. Newest first within each group. */
(function(){
var C=window.POL27C||{};var D=null,loading=null;
function E(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function today(){try{return new Intl.DateTimeFormat('sv-SE',{timeZone:C.tz||'America/New_York'}).format(new Date())}catch(e){return new Date().toISOString().slice(0,10)}}
function fd(d){try{return new Date(d+'T12:00:00Z').toLocaleDateString('en-US',{timeZone:'UTC',month:'short',day:'numeric',year:'numeric'})}catch(e){return d}}
function rank(s){return s.top?0:s.official?1:s.council?2:3}
function order(L){return L.slice().sort(function(a,b){return rank(a)-rank(b)||b.date.localeCompare(a.date)})}
function load(){if(D)return Promise.resolve(D);if(loading)return loading;
  var j=function(u){return fetch(u,{cache:'no-store'}).then(function(r){return r.ok?r.json():null}).catch(function(){return null})};
  var t=Math.floor(Date.now()/6e5);
  loading=Promise.all([j('data/politics.json?'+t),C.jt?j('data/crime-watch.json?'+t):null]).then(function(a){
    var p=a[0]||{},w=a[1]||{},td=today();
    D={stories:order((p.stories||[]).filter(function(s){return s.date<=td})),
       cw:(w.stories||[]).filter(function(s){return s.date<=td}).sort(function(x,y){return y.date.localeCompare(x.date)}),
       stmts:(w.statements||[]).filter(function(s){return s.date<=td})};
    return D});
  return loading}
function photo(s){var p=s.photo;if(!p||!p.src)return '';
  return '<figure class="pol27-ph"><img src="'+E(p.src)+'" alt="'+E(p.alt||'')+'" loading="lazy"><figcaption>'+(p.graphic?'Graphic: ':'Photo: ')+E(p.credit||C.home||'')+(p.license?' · '+(p.license_url?'<a href="'+E(p.license_url)+'" target="_blank" rel="noopener">'+E(p.license)+'</a>':E(p.license)):'')+(p.page?' · <a href="'+E(p.page)+'" target="_blank" rel="noopener">source</a>':'')+'</figcaption></figure>'}
function byId(id){return D.stories.filter(function(x){return x.id===id})[0]}
function story(s){
  return '<article class="pol27-story" id="pol27-'+E(s.id)+'"><div class="pol27-meta">'+E(s.kind||'Politics')+' · <time datetime="'+E(s.date)+'">'+E(fd(s.date))+'</time></div><h3>'+E(s.headline)+'</h3>'+photo(s)+
    (s.body||[]).map(function(p){return '<p>'+E(p)+'</p>'}).join('')+
    '<p class="pol27-src">Sources: '+(s.sources||[]).map(function(x){return '<a href="'+E(x[1])+'" target="_blank" rel="noopener">'+E(x[0])+'</a>'}).join(' · ')+'</p>'+
    ((s.follows&&s.follows.length)?'<p class="pol27-src">Earlier coverage: '+s.follows.map(function(id){var e=byId(id);return e?'<a href="#pol27" data-pol27-to="pol27-'+E(id)+'">'+E(e.headline)+' ('+E(fd(e.date))+')</a>':''}).filter(Boolean).join(' · ')+'</p>':'')+(window.CMT27?CMT27.block('pol-'+s.id):'')+'</article>'}
function paint(){var el=document.getElementById('pol27S');if(!el||!D)return;el.innerHTML=D.stories.map(story).join('')||'<p class="pol27-empty">No politics stories listed yet.</p>'}
var vP=function(){setTimeout(function(){load().then(paint)},0);
  return '<div class="pol27" id="pol27"><h2 class="room">Politics</h2><div id="pol27S">'+(D?D.stories.map(story).join(''):'<p class="pol27-empty">Loading…</p>')+'</div></div>'};
window.vPolitics=vP;
function goStory(id,view){try{go(view)}catch(e){}var n=0,iv=setInterval(function(){var t=document.getElementById(id);if(t||++n>40){clearInterval(iv);if(t)t.scrollIntoView({behavior:'smooth',block:'start'})}},100)}
document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('[data-pol27-to],[data-pol27-go]');if(!a)return;e.preventDefault();e.stopPropagation();
  var id=a.getAttribute('data-pol27-to')||a.getAttribute('data-pol27-go');var t=document.getElementById(id);
  if(t&&a.hasAttribute('data-pol27-to'))t.scrollIntoView({behavior:'smooth',block:'start'});else goStory(id,a.getAttribute('data-pol27-view')||'politics')},true);
/* Politics tab in the top row, after News */
function tab(){var n=document.getElementById('nav');if(!n||!n.querySelector('.nb27'))return false;var c=n.querySelector('.pol27t');
  if(!c){c=document.createElement('button');c.type='button';c.className='nb27 pol27t';c.dataset.k='politics';c.textContent='Politics';
    c.onclick=function(){n.classList.remove('open27');try{go('politics')}catch(e){}};
    var ref=n.querySelector('.nb27[data-k="'+(C.after||'news')+'"]');if(ref&&ref.nextSibling)n.insertBefore(c,ref.nextSibling);else n.appendChild(c)}
  var v='';try{v=STATE.view}catch(e){}if(v==='politics'){c.setAttribute('aria-current','page');n.querySelectorAll('.nb27[aria-current]:not(.pol27t)').forEach(function(x){x.removeAttribute('aria-current')})}else c.removeAttribute('aria-current');return true}
setInterval(tab,300);document.addEventListener('DOMContentLoaded',tab);
/* Jamestown order (owner, Dec 17, 2026): official announcements from the Jamestown Police Department, Jamestown Fire,
   the Town Council and Town Hall first; politics second; Crime Watch third. Newest first within each. Front page and News. */
if(C.jt){
  var row=function(r){return '<button type="button" class="pol27-row" data-pol27-go="'+E(r.to)+'" data-pol27-view="'+E(r.view)+'"><span class="pol27-tag">'+E(r.tag)+'</span><span><b>'+E(r.h)+'</b><small>'+E(fd(r.date))+(r.src?' · '+E(r.src):'')+'</small></span></button>'};
  var link=function(r){return '<a class="pol27-row" href="'+E(r.url)+'" target="_blank" rel="noopener"><span class="pol27-tag">'+E(r.tag)+'</span><span><b>'+E(r.h)+'</b><small>'+E(fd(r.date))+(r.src?' · '+E(r.src):'')+'</small></span></a>'};
  var block=function(){if(!D)return '';
    var off=[];D.stories.forEach(function(s){if(s.official)off.push({date:s.date,h:s.headline,html:row({to:'pol27-'+s.id,view:'politics',tag:s.office||'Town Hall',h:s.headline,date:s.date,src:s.kind})})});
    D.stmts.forEach(function(x){if(/jamestown (police|fire)/i.test((x.who||'')+' '+(x.headline||'')))off.push({date:x.date,h:x.headline,html:link({url:x.url,tag:/fire/i.test(x.who+' '+x.headline)?'Jamestown Fire':'Jamestown Police',h:x.headline,date:x.date,src:x.source})})});
    off.sort(function(a,b){return b.date.localeCompare(a.date)});
    var pol=D.stories.filter(function(s){return !s.official}).slice(0,4);
    var seen={};pol.forEach(function(s){seen[s.headline]=1});var cw=D.cw.filter(function(s){return !seen[s.headline]}).slice(0,3);
    return '<section class="pol27-jt" aria-label="Jamestown official announcements, politics and Crime Watch">'+
      '<div class="pol27-jtc"><h3 class="pol27-h">Official Announcements</h3>'+(off.length?off.slice(0,6).map(function(o){return o.html}).join(''):'<p class="pol27-empty">No official announcements listed.</p>')+'</div>'+
      '<div class="pol27-jtc"><h3 class="pol27-h">Politics</h3>'+pol.map(function(s){return row({to:'pol27-'+s.id,view:'politics',tag:s.kind||'Politics',h:s.headline,date:s.date})}).join('')+'</div>'+
      (cw.length?'<div class="pol27-jtc"><h3 class="pol27-h">Crime Watch</h3>'+cw.map(function(s){return '<button type="button" class="pol27-row" data-cw27-go="cw27-'+E(s.id)+'"><span class="pol27-tag">'+E(s.kind||'Crime')+'</span><span><b>'+E(s.headline)+'</b><small>'+E(fd(s.date))+'</small></span></button>'}).join('')+'</div>':'')+
      '</section>'};
  var wrap=function(name,view){var f=window[name];if(typeof f!=='function')return;var g=function(){var h=f.apply(this,arguments);if(!D){load().then(function(){try{if(STATE.view===view)render()}catch(e){}});return h}return block()+h};
    window[name]=g;try{if(name==='vCover')vCover=g;else if(name==='vStories')vStories=g}catch(e){}};
  wrap('vStories','stories');
  /* The News view is redrawn by the theme after render, so place the block at its top when missing. */
  /* Front page: the block goes above the theme's top-story hero. */
  setInterval(function(){var v='';try{v=STATE.view}catch(e){}if(v!=='front'||!D)return;var m=document.getElementById('main27')||document.getElementById('coverSlot');if(!m)return;
    var hero=document.getElementById('hero27');var have=m.querySelector('.pol27-jt');var want=hero&&hero.parentNode===m?hero:m.firstElementChild;
    if(have&&have.nextElementSibling===want)return;if(have)have.remove();var d=document.createElement('div');d.innerHTML=block();var el=d.firstElementChild;if(!el)return;
    if(want)m.insertBefore(el,want);else m.appendChild(el)},300);
  setInterval(function(){var v='';try{v=STATE.view}catch(e){}if(v!=='stories'||!D)return;var w=document.getElementById('view');if(!w||w.querySelector('.pol27-jt'))return;
    var n=w.querySelector('#news27')||w.firstElementChild;var d=document.createElement('div');d.innerHTML=block();var el=d.firstElementChild;if(!el)return;
    if(n&&n.id==='news27'){var h=n.querySelector('h1,h2');if(h&&h.nextElementSibling&&h.nextElementSibling.classList.contains('cnt'))h=h.nextElementSibling;if(h)h.insertAdjacentElement('afterend',el);else n.insertBefore(el,n.firstChild)}else w.insertBefore(el,w.firstChild)},300);
  load().then(function(){try{if(STATE.view==='stories')render()}catch(e){}})}
var S=':root:not(#_):not(#t1):not(#t2):not(#t3):not(#t4):not(#t5):not(#t6):not(#t7)';
var css=S+' #nav .pol27t{display:inline-flex!important;align-items:center}'+
 '.pol27-story{padding:0 0 18px;margin:0 0 18px;border-bottom:1px solid rgba(127,127,127,.25)}.pol27-story h3{font:700 22px/1.25 var(--display,Georgia,serif);margin:4px 0 10px}.pol27-story p{margin:0 0 10px;line-height:1.55}'+
 '.pol27-meta{font:600 11px/1.3 var(--lb,system-ui,sans-serif);letter-spacing:.08em;text-transform:uppercase;opacity:.75}'+
 '.pol27-ph{margin:0 0 12px}.pol27-ph img{display:block;width:100%;height:auto;max-height:420px;object-fit:cover;border:1px solid rgba(127,127,127,.25)}.pol27-ph figcaption{font:400 11px/1.4 var(--lb,system-ui,sans-serif);opacity:.7;margin-top:4px}'+
 '.pol27-src{font-size:12px;opacity:.85}.pol27-src a{text-decoration:underline}.pol27-empty{opacity:.7;font-style:italic}'+
 '.pol27-jt{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:14px 22px;margin:0 0 18px}.pol27-h{font:700 13px/1.2 var(--lb,system-ui,sans-serif);letter-spacing:.14em;text-transform:uppercase;margin:0 0 6px;padding-bottom:6px;border-bottom:1px solid rgba(127,127,127,.35)}'+
 '.pol27-row{display:grid;grid-template-columns:auto minmax(0,1fr);gap:10px;align-items:start;width:100%;text-align:left;background:none;border:0;border-bottom:1px solid rgba(127,127,127,.2);padding:8px 2px;color:inherit;font:inherit;cursor:pointer;text-decoration:none}.pol27-row b{display:block;font-weight:600}.pol27-row small{display:block;opacity:.7;font-size:12px;margin-top:2px}'+
 '@media (max-width:600px){.pol27-row{grid-template-columns:minmax(0,1fr);gap:4px;padding:7px 2px}.pol27-row .pol27-tag{justify-self:start}.pol27-jt{gap:10px}}'+
 '.pol27-tag{font:700 10px/1 var(--lb,system-ui,sans-serif);letter-spacing:.1em;text-transform:uppercase;padding:4px 6px;border:1px solid rgba(127,127,127,.5);border-radius:3px;white-space:nowrap}';
var st=document.createElement('style');st.id='pol27css';st.textContent=css;(document.head||document.documentElement).appendChild(st);
window.POL27={load:load,tab:tab,order:order};
})();
