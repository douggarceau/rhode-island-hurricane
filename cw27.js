/* Crime Watch (owner directive, Dec 17, 2026). Shared by the city editions.
   Site settings: window.CW27C = {tz, area, allAreas, wide, stmt, news, newsTitle, cover, dept, home}
   Data: data/crime-watch.json {stories, headlines, statements, radio} and the existing data/crime.json. */
(function(){
var C=window.CW27C||{};var D=null,loading=null;
function E(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function today(){try{return new Intl.DateTimeFormat('sv-SE',{timeZone:C.tz||'America/New_York'}).format(new Date())}catch(e){return new Date().toISOString().slice(0,10)}}
function fd(d){try{return new Date(d+'T12:00:00Z').toLocaleDateString('en-US',{timeZone:'UTC',month:'short',day:'numeric',year:'numeric'})}catch(e){return d}}
/* Owner's News and Crime Watch priority (Dec 17, 2026): story field "top" = school (1), scandal (2), official (3, arrest of a politician or police officer), brutality (4). Pinned while current: until "topUntil", or 30 days after the story date. */
function pri(s){var r={school:4,scandal:3,official:2,brutality:1}[s&&s.top]||0;if(!r)return 0;var u=s.topUntil;if(!u){var d=new Date(s.date+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+30);u=d.toISOString().slice(0,10)}return u>=today()?r:0}
function area(h){h=String(h||'').trim();return !h||new RegExp('^('+(C.wide||'citywide')+')$','i').test(h)?(C.wideLabel||'Citywide'):h}
function load(){if(D)return Promise.resolve(D);if(loading)return loading;
  var j=function(u){return fetch(u,{cache:'no-store'}).then(function(r){return r.ok?r.json():null}).catch(function(){return null})};
  var t=Math.floor(Date.now()/6e5);
  loading=Promise.all([j('data/crime-watch.json?'+t),j('data/crime.json?'+t)]).then(function(a){
    var w=a[0]||{},c=(a[1]&&a[1].items)||[];var td=today();
    D={w:w,stories:(w.stories||[]).filter(function(s){return s.date<=td}).sort(function(x,y){return (pri(y)-pri(x))||y.date.localeCompare(x.date)}),
       heads:(w.headlines||[]).concat(c.map(function(x){return {date:x.date,headline:x.headline,url:x.url,area:x.hood,source:x.outlet,kind:x.kind}})),
       stmts:(w.statements||[]).filter(function(s){return s.date<=td}).sort(function(x,y){return y.date.localeCompare(x.date)})};
    return D});
  return loading}
/* no picture: a local news outlet's video of the same incident (story field "video", drawn by vid27.js), then the lights graphic */
function photo(s){var p=s.photo;return s.video&&window.VID27&&VID27.ok(s.video)&&(!p||!p.src||!p.credit||p.graphic)?VID27.fig(s.video,'cw27-ph',pic(s)):pic(s)}
function pic(s){var p=s.photo;
  if(!p||!p.src||!p.credit)p={src:'img/graphics/crime-watch-lights-'+String(s.dept||C.dept||'police').toLowerCase()+'.svg',alt:'Crime Watch graphic: a red and a blue police light above the letters '+(s.dept||C.dept||''),credit:C.home||'',graphic:true};
  return '<figure class="cw27-ph"><img src="'+E(p.src)+'" alt="'+E(p.alt||'')+'" loading="lazy"><figcaption>'+(p.graphic?'Graphic: ':'Photo: ')+E(p.credit)+(p.license?' · '+(p.license_url?'<a href="'+E(p.license_url)+'" target="_blank" rel="noopener">'+E(p.license)+'</a>':E(p.license)):'')+(p.page?' · <a href="'+E(p.page)+'" target="_blank" rel="noopener">source</a>':'')+'</figcaption></figure>'}
function story(s){var st=s.statement;
  return '<article class="cw27-story" id="cw27-'+E(s.id)+'"><div class="cw27-meta">'+E(s.kind||'Crime')+' · '+E(area(s.area))+' · <time datetime="'+E(s.date)+'">'+E(fd(s.date))+'</time></div><h3>'+E(s.headline)+'</h3>'+photo(s)+
    (s.body||[]).map(function(p){return '<p>'+E(p)+'</p>'}).join('')+
    (st&&st.quote?'<blockquote class="cw27-q">“'+E(st.quote)+'”<cite>'+E(st.who)+(st.url?' · <a href="'+E(st.url)+'" target="_blank" rel="noopener">'+E(st.source||'source')+'</a>':'')+'</cite></blockquote>':'')+
    '<p class="cw27-src">Sources: '+(s.sources||[]).map(function(x){return '<a href="'+E(x[1])+'" target="_blank" rel="noopener">'+E(x[0])+'</a>'}).join(' · ')+'</p>'+
    ((s.follows&&s.follows.length&&D)?'<p class="cw27-src">Earlier coverage: '+s.follows.map(function(id){var e=D.stories.filter(function(x){return x.id===id})[0];return e?'<a href="#cw27" data-cw27-to="cw27-'+E(id)+'">'+E(e.headline)+' ('+E(fd(e.date))+')</a>':''}).filter(Boolean).join(' · ')+'</p>':'')+(window.CMT27?CMT27.block('cw-'+s.id):'')+'</article>'}
function row(r){var inner=String(r.url||'').charAt(0)==='#';
  return '<a class="cw27-row" href="'+(inner?'#cw27':E(r.url))+'"'+(inner?' data-cw27-to="'+E(r.url.slice(1))+'"':' target="_blank" rel="noopener"')+'><span class="cw27-tag">'+E(r.tag||'Crime')+'</span><span><b>'+E(r.h)+'</b><small>'+E(fd(r.date))+(r.src?' · '+E(r.src):'')+(r.area?' · '+E(r.area):'')+'</small></span></a>'}
function headRows(skipUrls){var seen={},out=[];
  D.heads.forEach(function(x){if(!x.url||seen[x.url]||(skipUrls&&skipUrls[x.url])||x.date>today())return;seen[x.url]=1;out.push({date:x.date,h:x.headline,url:x.url,tag:x.kind?x.kind.charAt(0).toUpperCase()+x.kind.slice(1):'Crime',src:x.source,area:x.area?area(x.area):''})});
  return out.sort(function(a,b){return b.date.localeCompare(a.date)})}
function used(){var u={};D.stories.forEach(function(s){(s.sources||[]).forEach(function(x){u[x[1]]=1})});return u}
function paint(){var q=function(id){return document.getElementById(id)};if(!D||!q('cw27S'))return;
  q('cw27S').innerHTML=D.stories.map(story).join('')||'<p class="cw27-empty">No crime stories listed yet.</p>';
  var H=headRows(used());q('cw27H').innerHTML=H.length?H.map(row).join(''):'';
  var rows=[],seen={};function add(r){var k=r.url+'|'+r.h;if(!r.url||seen[k])return;seen[k]=1;rows.push(r)}
  D.stories.forEach(function(s){add({area:area(s.area),date:s.date,h:s.headline,url:'#cw27-'+s.id,tag:s.kind||'Story',src:'Crime Watch story'})});
  D.stmts.forEach(function(x){add({area:area(x.area),date:x.date,h:x.headline,url:x.url,tag:'Police',src:x.source})});
  D.heads.forEach(function(x){if(x.date<=today())add({area:area(x.area),date:x.date,h:x.headline,url:x.url,tag:x.kind?x.kind.charAt(0).toUpperCase()+x.kind.slice(1):'Crime',src:x.source})});
  var by={};rows.forEach(function(r){(by[r.area]=by[r.area]||[]).push(r)});
  var wl=C.wideLabel||'Citywide';var hs=Object.keys(by).sort(function(a,b){return a===wl?1:b===wl?-1:a.localeCompare(b)});
  var sel=q('cw27A');var want=sel?sel.value:'';
  if(sel)sel.innerHTML='<option value="">'+E(C.allAreas||'All areas')+'</option>'+hs.map(function(h){return '<option value="'+E(h)+'"'+(h===want?' selected':'')+'>'+E(h)+'</option>'}).join('');
  q('cw27N').innerHTML=hs.filter(function(h){return !want||h===want}).map(function(h){return '<details class="cw27-hood"'+(want?' open':'')+'><summary>'+E(h)+'</summary>'+by[h].sort(function(a,b){return b.date.localeCompare(a.date)}).map(function(r){var c=Object.assign({},r);c.area='';return row(c)}).join('')+'</details>'}).join('')||'<p class="cw27-empty">No reports listed.</p>';
  q('cw27P').innerHTML=D.stmts.map(function(x){return '<div class="cw27-st"><div class="cw27-meta">'+E(area(x.area))+' · <time datetime="'+E(x.date)+'">'+E(fd(x.date))+'</time></div><a href="'+E(x.url)+'" target="_blank" rel="noopener"><b>'+E(x.headline)+'</b></a>'+(x.quote?'<blockquote class="cw27-q">“'+E(x.quote)+'”<cite>'+E(x.who)+' · '+E(x.source||'')+'</cite></blockquote>':'')+(x.summary?'<p>'+E(x.summary)+'</p>':'')+(!x.quote?'<p class="cw27-src">'+E(x.who||'')+(x.who?' · ':'')+'<a href="'+E(x.url)+'" target="_blank" rel="noopener">'+E(x.source||'source')+'</a></p>':'')+'</div>'}).join('')||'<p class="cw27-empty">No new statements.</p>';
  var R=(D.w.radio||[]);q('cw27R').innerHTML=R.length?R.map(function(r){return '<a class="cw27-row" href="'+E(r[1])+'" target="_blank" rel="noopener"><span class="cw27-tag">Radio</span><span><b>'+E(r[0])+'</b><small>'+E(r[2]||'Broadcastify')+'</small></span></a>'}).join(''):'<p class="cw27-empty">No public police radio feed listed.</p>'}
function newsList(){return '<section class="cw27-sec"><div id="cw27NS">'+(D?D.stories.map(function(s){return story(s).replace('id="cw27-','id="cw27n-')}).join(''):'<p class="cw27-empty">Loading…</p>')+'</div><div class="cw27-nl" id="cw27NH">'+(D?headRows(used()).map(row).join(''):'')+'</div></section>'}
/* Crime Watch view */
var vC=function(){setTimeout(function(){try{if(typeof cwFill==='function')cwFill();if(typeof cwLoad==='function')cwLoad()}catch(e){}load().then(paint)},0);try{if(typeof cwSiren==='function')cwSiren()}catch(e){}
  return '<div class="crw cw27" id="cw27"><h2 class="room">Crime Watch</h2><p class="cw27-presume">All arrested people are innocent until proven guilty in a court of law.</p>'+
   '<section class="cw27-sec cw27-first"><h3 class="cw27-h">Crime Stories</h3><div id="cw27S"><p class="cw27-empty">Loading…</p></div><div class="cw27-nl" id="cw27H"></div></section>'+
   '<section class="cw27-sec"><h3 class="cw27-h">By '+E(C.area||'Neighborhood')+'</h3><div class="cw27-pick"><label for="cw27A">'+E(C.area||'Neighborhood')+'</label><select id="cw27A"><option value="">'+E(C.allAreas||'All areas')+'</option></select></div><div id="cw27N"><p class="cw27-empty">Loading…</p></div></section>'+
   '<section class="cw27-sec"><h3 class="cw27-h">'+E(C.stmt||'Police Statements')+'</h3><div id="cw27P"><p class="cw27-empty">Loading…</p></div></section>'+
   '<section class="cw27-sec"><h3 class="cw27-h">Police Radio</h3><div id="cw27R"></div></section>'+
   (C.legacy===false?'':'<details class="cw27-more"><summary>More crime headlines</summary><div class="crstat" id="cwStat" hidden></div><div id="cwSpd" hidden></div><div id="cwFire" hidden></div><span id="cwUp" hidden></span><div id="cwNews"></div></details>')+
   '</div>'};
window.vCrime=vC;try{vCrime=vC}catch(e){}
/* News tab shows Crime Watch stories (Tech keeps its own list) */
if(C.news&&typeof window.vStories==='function'){var vS0=window.vStories;var vS=function(){var t=document.querySelector('#nav .nb27[data-k="tech"][aria-current]');if(t)return vS0();
  if(!D)load().then(function(){try{if(STATE.view==='stories')render()}catch(e){}});
  return '<div id="news27" class="cw27-news"><h2 class="room">'+E(C.newsTitle||'News')+'</h2>'+newsList()+'</div>'};
  window.vStories=vS;try{vStories=vS}catch(e){}}
/* Homepage News block lists Crime Watch stories */
if(C.cover&&typeof window.vCover==='function'){var vV0=window.vCover;var vV=function(I){var h=vV0(I);if(!D||!D.stories.length)return h;
  var b=D.stories.slice(0,7).map(function(s){return '<button type="button" data-cw27-go="cw27-'+E(s.id)+'" style="--sc:#D7263D"><small>Crime Watch</small><b>'+E(s.headline)+'</b></button>'}).join('');
  return h.replace(/<div class="sea-g">[\s\S]*?<\/div>(\s*<div class="sea-h nat">)/,'<div class="sea-g">'+b+'</div>$1')};
  window.vCover=vV;try{vCover=vV}catch(e){}
  load().then(function(){try{if(STATE.view==='front')render()}catch(e){}})}
document.addEventListener('change',function(e){if(e.target&&e.target.id==='cw27A')paint()});
function goStory(id){try{go('crime')}catch(e){}var n=0,iv=setInterval(function(){var t=document.getElementById(id);if(t||++n>40){clearInterval(iv);if(t)t.scrollIntoView({behavior:'smooth',block:'start'})}},100)}
document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('[data-cw27-to],[data-cw27-go]');if(!a)return;e.preventDefault();e.stopPropagation();
  var id=a.getAttribute('data-cw27-to')||a.getAttribute('data-cw27-go');var t=document.getElementById(id);if(t&&a.hasAttribute('data-cw27-to'))t.scrollIntoView({behavior:'smooth',block:'start'});else goStory(id)},true);
/* Crime Watch tab, far left, with a small red and blue police light */
function tab(){var n=document.getElementById('nav');if(!n||!n.querySelector('.nb27'))return false;var c=n.querySelector('.cw27t');
  if(!c){c=document.createElement('button');c.type='button';c.className='nb27 cw27t';c.dataset.k='crime';c.innerHTML='<span class="cw27l" aria-hidden="true"></span>Crime Watch';
    c.onclick=function(){n.classList.remove('open27');try{go('crime')}catch(e){var o=n.querySelector('[data-go="crime"]');if(o)o.click()}};n.insertBefore(c,n.firstChild)}
  var v='';try{v=STATE.view}catch(e){}if(v==='crime'){c.setAttribute('aria-current','page');n.querySelectorAll('.nb27[aria-current]:not(.cw27t)').forEach(function(x){x.removeAttribute('aria-current')})}else c.removeAttribute('aria-current');return true}
setInterval(tab,300);document.addEventListener('DOMContentLoaded',tab);
/* Sites whose News is not Crime Watch (Jamestown): priority stories still go to the top of News and the homepage News block */
function topIns(){if(!C.topNews||C.news||!D)return;var P=D.stories.filter(function(s){return pri(s)>0});if(!P.length)return;var v='';try{v=STATE.view}catch(e){}var host=document.getElementById('view');if(!host)return;
  if(v==='stories'&&!document.querySelector('#nav .nb27[data-k="tech"][aria-current]')&&!host.querySelector('#cw27top')){var x=document.createElement('section');x.id='cw27top';x.className='cw27-sec cw27-top';
    x.innerHTML='<h3 class="cw27-h">Crime Watch</h3>'+P.map(function(s){return story(s).replace('id="cw27-','id="cw27t-')}).join('');var h=host.querySelector('#news27>.cnt')||host.querySelector('#news27>h1')||host.querySelector('#news27>h2')||host.querySelector('h2.room');if(h)h.insertAdjacentElement('afterend',x);else host.insertBefore(x,host.firstChild)}
  if(v==='front'){var g=document.querySelector('#coverSlot .sea-g')||document.querySelector('.sea-g');if(g&&!g.querySelector('.cw27-topg'))g.insertAdjacentHTML('afterbegin',P.slice(0,3).map(function(s){return '<button type="button" class="cw27-topg" data-cw27-go="cw27-'+E(s.id)+'" style="--sc:#D7263D"><small>Crime Watch</small><b>'+E(s.headline)+'</b></button>'}).join(''))}}
if(C.topNews){load();setInterval(topIns,400)}
var S=':root:not(#_):not(#t1):not(#t2):not(#t3):not(#t4):not(#t5):not(#t6):not(#t7)';
var css=S+' #nav .cw27t{order:-1!important;display:inline-flex!important;align-items:center;gap:7px}'+
 S+' #nav .cw27t .cw27l{width:8px;height:8px;border-radius:50%;flex:none;background:#1F66D1;animation:cw27l 1.2s steps(1,end) infinite}'+
 '@keyframes cw27l{0%{background:#D7263D;box-shadow:0 0 5px rgba(215,38,61,.7)}50%{background:#1F66D1;box-shadow:0 0 5px rgba(31,102,209,.7)}}'+
 '@media (prefers-reduced-motion:reduce){'+S+' #nav .cw27t .cw27l{animation:none;background:linear-gradient(90deg,#D7263D 50%,#1F66D1 50%)}}'+
 '.cw27-sec{margin:0 0 22px}.cw27-h{font:700 13px/1.2 var(--lb,system-ui,sans-serif);letter-spacing:.14em;text-transform:uppercase;margin:0 0 10px;padding-bottom:6px;border-bottom:1px solid rgba(255,255,255,.16)}'+
 '.cw27-story{padding:0 0 18px;margin:0 0 18px;border-bottom:1px solid rgba(255,255,255,.12)}.cw27-story h3{font:700 22px/1.25 var(--display,Georgia,serif);margin:4px 0 10px}.cw27-story p{margin:0 0 10px;line-height:1.55}'+
 '.cw27-meta{font:600 11px/1.3 var(--lb,system-ui,sans-serif);letter-spacing:.08em;text-transform:uppercase;opacity:.75}'+
 '.cw27-ph{margin:0 0 12px}.cw27-ph img{display:block;width:100%;max-height:420px;object-fit:cover;border:1px solid rgba(255,255,255,.12)}.cw27-ph figcaption{font:400 11px/1.4 var(--lb,system-ui,sans-serif);opacity:.7;margin-top:4px}'+
 '.cw27-q{margin:8px 0 10px;padding:6px 0 6px 12px;border-left:3px solid rgba(255,255,255,.5);font-style:italic}.cw27-q cite{display:block;font-style:normal;font-size:12px;opacity:.75;margin-top:4px}'+
 '.cw27-presume{font-size:13px;line-height:1.4;opacity:.8;margin:6px 0 18px;font-style:normal;font-weight:400;text-transform:none;letter-spacing:0}.cw27-src{font-size:12px;opacity:.8}.cw27-src a,.cw27-st a{text-decoration:underline}'+
 '.cw27-row{display:grid;grid-template-columns:auto minmax(0,1fr);gap:10px;align-items:start;padding:8px 2px;border-bottom:1px solid rgba(255,255,255,.08);color:inherit;text-decoration:none}.cw27-row b{display:block;font-weight:600}.cw27-row small{display:block;opacity:.7;font-size:12px;margin-top:2px}'+
 '.cw27-tag{font:700 10px/1 var(--lb,system-ui,sans-serif);letter-spacing:.1em;text-transform:uppercase;padding:4px 6px;border:1px solid rgba(255,255,255,.35);border-radius:3px;white-space:nowrap}'+
 '.cw27-pick{display:flex;gap:8px;align-items:center;margin:0 0 8px}.cw27-pick select{background:#111;color:#fff;border:1px solid rgba(255,255,255,.3);border-radius:4px;padding:7px 8px;max-width:100%}'+
 '.cw27-hood{border-bottom:1px solid rgba(255,255,255,.1)}.cw27-hood>summary{cursor:pointer;padding:9px 2px;font-weight:600}.cw27-st{padding:8px 0;border-bottom:1px solid rgba(255,255,255,.08)}.cw27-st p{margin:4px 0}'+
 '.cw27-more>summary{cursor:pointer;padding:9px 2px;font-weight:600}.cw27-empty{opacity:.7;font-style:italic}'+
 '#view>.legal-note[data-v="crime"]{display:none!important}';
var st=document.createElement('style');st.id='cw27css';st.textContent=css;(document.head||document.documentElement).appendChild(st);
window.CW27={load:load,tab:tab};
})();
