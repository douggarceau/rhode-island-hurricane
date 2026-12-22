/* Rhode Island Crime Watch: the Seattle Crime Watch page (owner, Dec 21, 2026: "i want an exact copy of the seattle page crime watch"), made from it with Rhode Island's data. */
(()=>{'use strict';
const C=window.CW27C||{};
const cwPri=s=>{const r={school:4,scandal:3,official:2,brutality:1}[s&&s.top]||0;if(!r)return 0;let u=s.topUntil;if(!u){const d=new Date(String(s.date)+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+30);u=d.toISOString().slice(0,10)}return u>=new Date().toISOString().slice(0,10)?r:0};
/* Crime Watch (owner, Dec 17, 2026): stories, police statements and every report grouped by neighborhood. Data: data/crime-watch.json, data/crime.json, data/night-scene.json. */
let CWX=null;
const CWTOWNS='Barrington,Bristol,Burrillville,Central Falls,Charlestown,Coventry,Cranston,Cumberland,East Greenwich,East Providence,Exeter,Foster,Glocester,Hopkinton,Jamestown,Johnston,Lincoln,Little Compton,Middletown,Narragansett,New Shoreham,Newport,North Kingstown,North Providence,North Smithfield,Pawtucket,Portsmouth,Providence,Richmond,Scituate,Smithfield,South Kingstown,Tiverton,Warren,Warwick,West Greenwich,West Warwick,Westerly,Woonsocket'.split(',');
const cwxD=d=>{try{return new Date(d+'T12:00:00Z').toLocaleDateString('en-US',{timeZone:'UTC',month:'short',day:'numeric',year:'numeric'})}catch(_){return d}};
const cwxHood=h=>{h=(h||'').trim();if(!h||/^(rhode island|statewide|region|citywide)$/i.test(h))return'Statewide';return h};
async function cwxLoad(){
  const j=u=>fetch(u,{cache:'no-store'}).then(r=>r.ok?r.json():null).catch(()=>null);
  if(!CWX){const [w,c,n]=await Promise.all([j('data/crime-watch.json?'+Math.floor(Date.now()/6e5)),j('data/crime.json?'+Math.floor(Date.now()/6e5)),Promise.resolve(null)]);CWX={w:w||{stories:[],statements:[]},c:(c&&c.items)||[],n:(n&&n.items)||[]}}
  cwxPaint()}
const CWX_FALLBACK={src:'img/graphics/crime-watch-lights-police.svg',alt:'Crime Watch graphic: a red and a blue police light above the letters POLICE',credit:'Rhode Island Hurricane',graphic:true};
/* every crime item shows a photo, no exceptions (owner, Dec 21, 2026): crimephotos.js */
const cwxT=(p,x)=>window.CRPH?CRPH.thumb(p,x):'';
function cwxPhoto(p,v,x){if(v&&window.VID27&&VID27.ok(v)&&(!p||!p.src||!p.credit||p.graphic))return VID27.fig(v,'cwx-ph',cwxPhoto(p));if(!p||!p.src||!p.credit||(p.graphic&&window.CRPH&&x))p=window.CRPH?CRPH.pick(p,x||{}):CWX_FALLBACK;return `<figure class="cwx-ph"><img src="${esc(p.src)}" alt="${esc(p.alt||'')}" loading="lazy"><figcaption>${p.note?esc(p.note)+' ':''}${p.graphic?'Graphic: ':'Photo: '}${esc(p.credit)}${p.license?' · '+(p.license_url?`<a href="${esc(p.license_url)}" target="_blank" rel="noopener">${esc(p.license)}</a>`:esc(p.license)):''}${p.page?` · <a href="${esc(p.page)}" target="_blank" rel="noopener">source</a>`:''}</figcaption></figure>`}
function cwxStory(s){const st=s.statement;return `<article class="cwx-story" id="${esc(s.id||'')}"><details class="cwx-d"><summary>${cwxT(s.photo,{hood:s.area||s.hood,title:s.headline,kind:s.kind,key:s.id})}<span class="night-meta">${esc(cwxD(s.date))} · ${esc(s.area||s.hood||'Rhode Island')} · ${esc(s.kind||'Crime')}</span><b role="heading" aria-level="4">${esc(s.headline)}</b></summary><h4 hidden>${esc(s.headline)}</h4>${cwxPhoto(s.photo,null,{hood:s.area||s.hood,title:s.headline,kind:s.kind,key:s.id})}${(s.body||[]).map(p=>`<p>${esc(p)}</p>`).join('')}${st&&st.quote?`<blockquote class="cwx-q">“${esc(st.quote)}”<cite>${esc(st.who)}${st.url?` · <a href="${esc(st.url)}" target="_blank" rel="noopener">${esc(st.source||'source')}</a>`:''}</cite></blockquote>`:''}<p class="cwx-src">Sources: ${(s.sources||[]).map(x=>`<a href="${esc(x[1])}" target="_blank" rel="noopener">${esc(x[0])}</a>`).join(' · ')}</p>${window.CMT27?CMT27.block('cw-'+(s.id||'')):''}</details></article>`}
function cwxStmt(x){return `<div class="cwx-st">${cwxT(x.photo,{hood:x.area||x.hood,title:x.headline,key:x.url})}<div class="night-meta">${esc(x.area||x.hood||'Rhode Island')} · <time datetime="${esc(x.date)}">${esc(cwxD(x.date))}</time></div><a href="${esc(x.url)}" target="_blank" rel="noopener"><b>${esc(x.headline)}</b></a>${x.quote?`<blockquote class="cwx-q">“${esc(x.quote)}”<cite>${esc(x.who)} · ${esc(x.source||'')}</cite></blockquote>`:''}${x.summary?`<p>${esc(x.summary)}</p>`:''}${!x.quote?`<p class="cwx-src">${esc(x.who)} · <a href="${esc(x.url)}" target="_blank" rel="noopener">${esc(x.source||'source')}</a></p>`:''}</div>`}
function cwxRow(r){const inner=r.url.charAt(0)==='#';return `<a class="crrow" href="${inner?'#cw27':esc(r.url)}"${inner?` data-cwx-to="${esc(r.url.slice(1))}"`:' target="_blank" rel="noopener"'}>${cwxT(r.photo,{hood:r.place||r.hood,title:r.h,kind:r.tag,key:r.url})}<span class="crtag">${esc(r.tag)}</span><span><b>${esc(r.h)}</b><span class="m">${esc(cwxD(r.date))}${r.src?' · '+esc(r.src):''}</span></span></a>`}
function cwxPaint(){const q=id=>document.getElementById(id);if(!CWX||!q('cwxStories'))return;
  const today=new Intl.DateTimeFormat('sv-SE',{timeZone:'America/New_York'}).format(new Date());
  const S=(CWX.w.stories||[]).filter(s=>s.date<=today).sort((a,b)=>(cwPri(b)-cwPri(a))||b.date.localeCompare(a.date));
  const was=[...document.querySelectorAll('#cwxStories details[open]')].map(d=>d.parentNode.id);if(!q('cwxStories').querySelector('article'))try{const m=/[?&]cw=([\w-]+)/.exec(location.search+' '+performance.getEntriesByType('navigation')[0].name);if(m)was.push(m[1])}catch(_){}
  q('cwxStories').innerHTML=S.map(cwxStory).join('');was.forEach(id=>{const a=document.getElementById(id),d=a&&a.querySelector('details');if(d)d.open=true});
  const used=new Set();S.forEach(s=>(s.sources||[]).forEach(x=>used.add(x[1])));
  const news=[];const nseen=new Set();
  (CWX.w.headlines||[]).map(x=>Object.assign({hood:x.area,outlet:x.source},x)).concat(CWX.c).filter(x=>x.date<=today&&!['crash','fire'].includes(x.kind)).forEach(x=>news.push({photo:x.photo,place:x.hood,date:x.date,h:x.headline,url:x.url,tag:(CRK[x.kind]||CRK.other)[1],src:(x.outlet||'')+(x.hood&&cwxHood(x.hood)!=='Statewide'?' · '+x.hood:'')}));
  CWX.n.filter(x=>x.date<=today).forEach(x=>news.push({photo:x.photo,place:x.place,date:x.date,h:x.headline,url:x.url,tag:x.category||'Night scene',src:(x.source||'')+(x.place&&!/^seattle$/i.test(x.place)?' · '+x.place:'')}));
  const NL=news.filter(r=>r.url&&!used.has(r.url)&&!nseen.has(r.url)&&nseen.add(r.url)).sort((a,b)=>b.date.localeCompare(a.date));
  if(q('cwxNews'))q('cwxNews').innerHTML=NL.length?'<div class="cwx-nl">'+NL.map(cwxRow).join('')+'</div>':'';
  if(!S.length&&!NL.length)q('cwxStories').innerHTML='<p class="empty">No crime stories listed yet today.</p>';
  const bar=news.map(x=>x).concat(S.map(s=>({photo:s.photo,place:s.area,date:s.date,h:s.headline,url:'#'+s.id,tag:s.kind||'Story',src:'Crime Watch story'}))).filter(r=>/\b(bar|bars|pub|nightclub|club|lounge|tavern|concert)\b/i.test(r.h)).sort((a,b)=>b.date.localeCompare(a.date));
  if(q('cwxBars'))q('cwxBars').innerHTML=bar.length?'<div class="cwx-nl">'+bar.map(cwxRow).join('')+'</div>':'<p class="empty">No bar or club reports are listed.</p>';
  const P=(CWX.w.statements||[]).filter(s=>s.date<=today).sort((a,b)=>b.date.localeCompare(a.date));
  const R=(CWX&&CWX.w.radio||[]);if(q('cwxRadio'))q('cwxRadio').innerHTML=R.map(r=>`<a class="crrow cwx-plain" href="${esc(r[1])}" target="_blank" rel="noopener"><span class="crtag">Radio</span><span><b>${esc(r[0])}</b><span class="m">${esc(r[2]||'Broadcastify')}</span></span></a>`).join('');
  q('cwxStmts').innerHTML=P.map(cwxStmt).join('')||'<p class="empty">No new statements.</p>';
  const rows=[];const seen=new Set();const add=r=>{if(!r.url||seen.has(r.url+'|'+r.h))return;seen.add(r.url+'|'+r.h);rows.push(r)};
  S.forEach(s=>add({photo:s.photo,place:s.area,hood:cwxHood(s.area),date:s.date,h:s.headline,url:'#'+(s.id||''),tag:s.kind||'Story',src:'Crime Watch story'}));
  P.forEach(x=>add({photo:x.photo,place:x.area,hood:cwxHood(x.area),date:x.date,h:x.headline,url:x.url,tag:'Police',src:x.source}));
  (CWX.w.headlines||[]).map(x=>Object.assign({hood:x.area,outlet:x.source},x)).concat(CWX.c).forEach(x=>add({photo:x.photo,place:x.hood,hood:cwxHood(x.hood),date:x.date,h:x.headline,url:x.url,tag:(CRK[x.kind]||CRK.other)[1],src:x.outlet}));
  CWX.n.forEach(x=>add({photo:x.photo,place:x.place,hood:cwxHood(x.place),date:x.date,h:x.headline,url:x.url,tag:x.category||'Night scene',src:x.source}));
  const by={};rows.forEach(r=>(by[r.hood]=by[r.hood]||[]).push(r));
  const inT=(r,n)=>{let t=' '+String(r.hood).toLowerCase()+' ';CWTOWNS.filter(o=>o!==n&&o.includes(n)).forEach(o=>{t=t.split(o.toLowerCase()).join(' ')});return t.includes(n.toLowerCase())};
  const sel=q('cwxHood');const want=sel?sel.value:'';
  if(sel)sel.innerHTML='<option value="">All cities and towns</option>'+CWTOWNS.map(h=>`<option${h===want?' selected':''}>${esc(h)}</option>`).join('');
  q('cwxHoods').innerHTML=CWTOWNS.filter(h=>!want||h===want).map(h=>{const L=rows.filter(r=>inT(r,h)).sort((a,b)=>b.date.localeCompare(a.date));return `<details class="cwx-hood"${want?' open':''}><summary>${esc(h)}</summary>${L.length?L.map(cwxRow).join(''):'<p class="empty">No crime reports are listed.</p>'}</details>`}).join('')}
document.addEventListener('change',e=>{if(e.target&&e.target.id==='cwxHood')cwxPaint()});
document.addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('[data-cwx-to]');if(!a)return;e.preventDefault();e.stopPropagation();const t=document.getElementById(a.dataset.cwxTo);if(t&&t.querySelector('details'))t.querySelector('details').open=true;if(t)t.scrollIntoView({behavior:'smooth',block:'start'})},true);
function view(){setTimeout(()=>{try{cwFill();cwLoad()}catch(_){}cwxLoad();pvlLoad();if(/[?&](find|check|call|area|type)=/.test(location.search+' '+((performance.getEntriesByType('navigation')[0]||{}).name||''))){const d=document.getElementById('cwxMap');if(d){d.open=true;mapOpen()}}if(window.CRMAP_RI&&CRMAP_RI.mount)CRMAP_RI.mount()},0);try{cwSiren()}catch(_){}
  return `<div class="crw" id="cw27">
  <div class="cwx-top"><h2 class="room">Crime Watch</h2><a class="cwx-home" href="/">Front Page</a></div>
  <p class="cw27-presume cwx-presume">All arrested people are innocent until proven guilty in a court of law.</p>
  <div class="cwx-focus">
  <section class="cwx-sec" aria-labelledby="pvlH"><h3 id="pvlH">Providence Police Log</h3><p id="pvlNote">The city's police log, newest first. It is not a live 911 feed.</p><div id="pvlList"><p class="empty">Loading the police log.</p></div><button type="button" id="pvlMore" hidden>Show More</button></section>
  <section class="cwx-sec" aria-labelledby="cwxS"><h3 id="cwxS">Crime Stories</h3><div id="cwxStories"><p class="empty">Loading…</p></div></section>
  </div>
  <div class="cwx-more">
  <details class="cwx-sec cwx-fold" id="cwxMap"><summary>Crime Map, Search and Police Scanner</summary><div id="cwxMapSlot"></div></details>
  <details class="cwx-sec cwx-fold"><summary>Crimes by City or Town</summary>
   <div class="cwx-pick"><label for="cwxHood">City or town</label><select id="cwxHood"><option value="">All cities and towns</option></select></div>
   <div id="cwxHoods"><p class="empty">Loading…</p></div></details>
  <details class="cwx-sec cwx-fold"><summary>More Crime Headlines</summary><div id="cwxNews"></div></details>
  <details class="cwx-sec cwx-fold cwx-radio"><summary>Rhode Island Police Radio</summary><p class="jtemg"><b>Emergency services</b> 911 · Providence Police (non-emergency) <a href="tel:+14012723121">401-272-3121</a></p><div id="cwxRadio"></div></details>
  <details class="cwx-sec cwx-fold"><summary>Police Statements</summary><div id="cwxStmts"><p class="empty">Loading…</p></div></details>
  <details class="cwx-sec cwx-fold"><summary>Police Logs in Writing</summary><div class="cwx-nl"><a class="crrow cwx-plain" href="https://www.ri.gov/press/" target="_blank" rel="noopener"><span class="crtag">Log</span><span><b>Rhode Island State Police</b><span class="m">Statewide. Arrest releases by barracks, mixed with other state news.</span></span></a><a class="crrow cwx-plain" href="https://cranstonpoliceri.gov/arrestlogs/" target="_blank" rel="noopener"><span class="crtag">Log</span><span><b>Cranston</b><span class="m">Police arrest log.</span></span></a><a class="crrow cwx-plain" href="https://www.warwickpd.org/index.php/surveys-reports/wpd-arrest-log" target="_blank" rel="noopener"><span class="crtag">Log</span><span><b>Warwick</b><span class="m">Police arrest log, by month.</span></span></a><a class="crrow cwx-plain" href="https://www.tiverton.ri.gov/348/Arrest-Blotter" target="_blank" rel="noopener"><span class="crtag">Log</span><span><b>Tiverton</b><span class="m">Police arrest log, every two weeks.</span></span></a><a class="crrow cwx-plain" href="https://data.providenceri.gov/d/rz3y-pz8v" target="_blank" rel="noopener"><span class="crtag">Log</span><span><b>Providence</b><span class="m">Police case log.</span></span></a><a class="crrow cwx-plain" href="https://web.uri.edu/police/daily-activity-logs/" target="_blank" rel="noopener"><span class="crtag">Log</span><span><b>University of Rhode Island</b><span class="m">Campus police daily log.</span></span></a></div></details>
  <details class="cwx-sec cwx-fold"><summary>Bars, Clubs and Shows</summary><div id="cwxBars"></div></details>
  <details class="cwx-sec cwx-fold"><summary>Photo Credits</summary><div class="cwx-cred">${window.CRPH?CRPH.credits():''}</div></details>
  <div hidden><div class="crstat" id="cwStat" hidden></div><div id="cwSpd" hidden></div><div id="cwFire" hidden></div><span id="cwUp" hidden></span>
  <section class="box" style="--c:#fff"><div class="bh"><b>Statewide headlines</b></div><div id="cwNews"></div></section></div>
  </div>
  </div>`}
/* the Providence police log, written out at the top (owner, Dec 22, 2026: "i am still not seeing the providence 911 or police log feed") */
let PVL=null,PVN=10,PVB=0;
const pvCap=t=>String(t||'').toLowerCase().replace(/(^|[\s\/(\-])([a-z])/g,(m,a,b)=>a+b.toUpperCase());
function pvlPaint(){const L=document.getElementById('pvlList');if(!L||!PVL)return;const more=document.getElementById('pvlMore');
  if(!PVL.length){L.innerHTML='<p class="empty">The city file is not answering. <a href="https://data.providenceri.gov/d/rz3y-pz8v" target="_blank" rel="noopener">Open the city\'s police log</a></p>';more.hidden=true;return}
  L.innerHTML=PVL.slice(0,PVN).map(r=>{const d=new Date(r.t.slice(0,19)+'Z'),when=d.toLocaleString('en-US',{timeZone:'UTC',weekday:'short',month:'short',day:'numeric',hour:'numeric',minute:'2-digit'});
    return '<p style="margin:0;padding:10px 0;border-bottom:1px solid rgba(255,255,255,.16)"><b style="display:block">'+esc(r.k.join(', '))+'</b><span>'+esc(pvCap(r.loc)||'Location not listed')+' \u00b7 '+esc(when)+'</span></p>'}).join('');more.hidden=PVN>=PVL.length}
async function pvlLoad(){if(PVL&&PVL.length&&Date.now()-PVB<6e5)return pvlPaint();
  try{const rows=await fetch('https://data.providenceri.gov/resource/rz3y-pz8v.json?$select=case_number,location,arrest_date,offense_desc&$order=arrest_date%20DESC&$limit=600').then(r=>{if(!r.ok)throw 0;return r.json()});
    const M=new Map();rows.forEach(a=>{if(!a.arrest_date)return;const id=a.case_number||a.arrest_date+a.location;let r=M.get(id);if(!r){r={t:a.arrest_date,loc:a.location,k:[]};M.set(id,r)}const k=pvCap(a.offense_desc)||'Police record';if(!r.k.includes(k))r.k.push(k)});
    PVL=[...M.values()];PVB=Date.now()}catch(_){PVL=PVL||[]}pvlPaint()}
document.addEventListener('click',e=>{if(e.target&&e.target.id==='pvlMore'){PVN+=25;pvlPaint()}});
/* the map is built the first time its dropdown is opened, so it gets its real size */
function mapOpen(){const s=document.getElementById('cwxMapSlot');if(s&&!s.firstChild)s.innerHTML='<div id="crmapHost"></div>'}
document.addEventListener('toggle',e=>{if(e.target&&e.target.id==='cwxMap'&&e.target.open)mapOpen()},true);
window.vCrime=view;try{vCrime=view}catch(_){}
/* the top strip and masthead are off this page, as in Seattle. press.css sets them in a cascade layer, so only an inline rule wins */
const chrome=()=>{const on=!!document.getElementById('cw27');document.querySelectorAll('.nd-cap,.nd-top,header.mast,#nav,.clsbar').forEach(e=>{if(on){if(e.dataset.cwoff!=='1'){e.dataset.cwoff='1';e.style.setProperty('display','none','important')}}else if(e.dataset.cwoff==='1'){delete e.dataset.cwoff;e.style.removeProperty('display')}})};
new MutationObserver(chrome).observe(document.documentElement,{childList:true,subtree:true});
})();
