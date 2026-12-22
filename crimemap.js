/* Crime Watch log, map and search for Rhode Island Hurricane, from the Seattle Crime Watch template
   (owner, Dec 21, 2026: the same setup as Seattle). Everything runs in the reader's browser: no scheduled
   job, no data file to keep up. No public live 911 feed exists for Rhode Island, so this shows the
   Providence Police case log and says so. Never call it a 911 or live call stream.
   Sources: data.providenceri.gov "Providence Police Case Log - Past 180 days" (rz3y-pz8v); street blocks are
   placed with URI/RIGIS road centerlines; neighborhood outlines in data/pvd-neighborhoods.geojson
   (codeforamerica/click_that_hood). Names, officers and the arrest file are never read. */
(function(){
'use strict';
const LOG='https://data.providenceri.gov/resource/rz3y-pz8v.json?$select=case_number,location,arrest_date,offense_desc,statute_desc&$order=arrest_date%20DESC&$limit=';
const ROADS='https://maps.edc.uri.edu/arcgis/rest/services/Atlas_TRANS/TIGER_Roads_2005/MapServer/0/query?f=json&returnGeometry=false&orderByFields=OBJECTID&outFields=FENAME,FETYPE,FEDIRP,FRADDL,TOADDL,FRADDR,TOADDR,FRLAT,FRLONG,TOLAT,TOLONG&where=';
const LIB='/lib/maplibre/maplibre-gl',CITY=[[-71.474,41.772],[-71.372,41.861]],STATE_BOX=[[-71.89,41.31],[-71.11,42.02]],HOUR=36e5,DAY=864e5,TZ='America/New_York',SITE='https://rhodeislandhurricane.com/';
const E=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const cap=s=>String(s||'').toLowerCase().replace(/(^|[\s/(\-])([a-z])/g,(m,a,b)=>a+b.toUpperCase());
/* police wording -> plain words. v = violent crime, t = theft and burglary, d = other crime, o = other police records. Every record is listed. */
const W=[[/MURDER|MANSLAUGHTER|HOMICIDE/i,'Homicide','v'],[/ASSAULT, AGGRAVATED/i,'Serious assault','v'],[/ASSAULT, THREAT|INTIMIDAT/i,'Threats','v'],[/ASSAULT/i,'Assault','v'],[/ROBBERY/i,'Robbery','v'],[/SEX|RAPE|FONDL|MOLEST/i,'Sex offense','v'],[/KIDNAP|ABDUCT/i,'Kidnapping','v'],[/WEAPON/i,'Weapons','v'],
 [/BURGLARY|BREAKING/i,'Burglary','t'],[/MOTOR VEHICLE THEFT/i,'Stolen car','t'],[/FROM MOTOR VEHICLE/i,'Theft from a car','t'],[/THEFT OF MV PARTS/i,'Car parts stolen','t'],[/SHOPLIFT/i,'Shoplifting','t'],[/LARCENY|STOLEN|EMBEZZ/i,'Theft','t'],
 [/REQUEST FOR ASSIST|ASSISTANCE/i,'Request for assistance','o'],[/LOST/i,'Lost property','o'],[/TOWED/i,'Car towed','o'],[/ALARM/i,'Alarm','o'],[/FOUND|MISSING/i,'','o'],[/SUSPICIOUS/i,'Suspicious person','o'],[/ANIMAL BITE/i,'Animal bite','o']];
const plain=t=>{const s=String(t||'').replace(/\\/g,' / ').replace(/Tresspass/i,'Trespass').replace(/Embezzel/i,'Embezzl').trim();const w=W.find(x=>x[0].test(s));return w?[w[1]||s,w[2]]:[s||'Police record','d']};
const law=s=>{const t=String(s||'').trim();if(!t||/^no violation/i.test(t))return'';const l=t.toLowerCase();return l.charAt(0).toUpperCase()+l.slice(1)};

/* ---- time: the file gives Rhode Island clock time with no zone ---- */
const wall=t=>new Date(t).toLocaleString('sv-SE',{timeZone:TZ}).replace(' ','T');
const stamp=s=>{const u=Date.parse(String(s).slice(0,19)+'Z');return u-(Date.parse(wall(u)+'Z')-u)};
const clock=t=>new Date(t).toLocaleTimeString('en-US',{timeZone:TZ,hour:'numeric',minute:'2-digit'});
const day=t=>new Date(t).toLocaleDateString('en-US',{timeZone:TZ,month:'short',day:'numeric'});
const full_=t=>new Date(t).toLocaleString('en-US',{timeZone:TZ,weekday:'long',month:'long',day:'numeric',hour:'numeric',minute:'2-digit'});

/* ---- streets: block and corner to a point ---- */
const TY={STREET:'ST',AVENUE:'AVE',AV:'AVE',ROAD:'RD',BOULEVARD:'BLVD',BLV:'BLVD',DRIVE:'DR',PLACE:'PL',COURT:'CT',LANE:'LN',TERRACE:'TER',SQUARE:'SQ',PARKWAY:'PKWY',CIRCLE:'CIR',HIGHWAY:'HWY'};
const SUF=/^(ST|AVE|RD|BLVD|DR|PL|CT|LN|TER|SQ|PKWY|CIR|HWY|WAY)$/,DIR={N:'N',NORTH:'N',S:'S',SOUTH:'S',E:'E',EAST:'E',W:'W',WEST:'W'};
let SEG=null;
function find(name){if(!SEG)return null;let w=String(name||'').toUpperCase().replace(/[.,#]/g,' ').split(/\s+/).filter(Boolean).map(x=>TY[x]||x),type='',dir='';
 if(w.length>1&&SUF.test(w[w.length-1]))type=w.pop();
 let L=SEG.get(w.join(' '));if(!L&&w.length>1&&DIR[w[0]]){dir=DIR[w[0]];L=SEG.get(w.slice(1).join(' '))}if(!L)return null;
 const t=type?L.filter(s=>s[0]===type):L;const M=t.length?t:L,d=dir?M.filter(s=>s[1]===dir):M;return d.length?d:M}
const num=v=>{const n=parseInt(v,10);return isNaN(n)?null:n};
function placeBlock(name,n){const L=find(name);if(!L)return null;let best=null,bd=1e9;for(const s of L){const a=[s[2],s[3],s[4],s[5]].filter(v=>v!==null);if(!a.length)continue;const lo=Math.min(...a),hi=Math.max(...a),mid=n+50,d=mid<lo?lo-mid:mid>hi?mid-hi:0;if(d<bd){bd=d;best=s}}
 if(!best||bd>150)return null;return[(best[7]+best[9])/2,(best[6]+best[8])/2]}
function placeCorner(a,b){const A=find(a),B=find(b);if(!A||!B)return null;let best=null,bd=.0012;const ends=L=>L.flatMap(s=>[[s[7],s[6]],[s[9],s[8]]]);const Q=ends(B);for(const p of ends(A))for(const q of Q){const d=Math.abs(p[0]-q[0])+Math.abs(p[1]-q[1]);if(d<bd){bd=d;best=p}}return best}
function placeOf(loc){const s=String(loc||'').trim();if(!s)return null;let m=/^(\d+)\s+Block\s+(.+)$/i.exec(s);if(m)return placeBlock(m[2],+m[1]);const x=s.split('&');if(x.length===2)return placeCorner(x[0],x[1]);m=/^(\d+)\s+(.+)$/.exec(s);return m?placeBlock(m[2],Math.floor(+m[1]/100)*100):null}
const whereText=loc=>{const s=String(loc||'').trim().replace(/\s+/g,' ');if(!s)return'Location not listed';const x=s.split('&');if(x.length===2)return cap(x[0].trim())+' and '+cap(x[1].trim());const m=/^(\d+)\s+Block\s+(.+)$/i.exec(s);return m?(+m[1]?m[1]:'First')+' block of '+cap(m[2]):cap(s)};
async function roads(){let S=null;try{S=JSON.parse(localStorage.getItem('ri-seg1')||'null')}catch(_){}
 if(!S){const base=ROADS+encodeURIComponent("(COUSUBL=59000 OR COUSUBR=59000) AND FENAME<>' '"),J=await Promise.all(Array.from({length:10},(_,i)=>get(base+'&resultOffset='+i*1000)));S={};
  for(const j of J){if(j.error)throw new Error('roads');for(const f of j.features||[]){const a=f.attributes,k=String(a.FENAME).trim().toUpperCase();if(!k)continue;(S[k]=S[k]||[]).push([String(a.FETYPE).trim().toUpperCase(),String(a.FEDIRP).trim().toUpperCase(),num(a.FRADDL),num(a.TOADDL),num(a.FRADDR),num(a.TOADDR),a.FRLAT/1e6,a.FRLONG/1e6,a.TOLAT/1e6,a.TOLONG/1e6])}}
  try{localStorage.setItem('ri-seg1',JSON.stringify(S))}catch(_){}}
 SEG=new Map(Object.entries(S))}

/* ---- state ---- */
const S={town:'',hood:'',type:'all',open:'',q:'',me:null,alert:false,read:false,d3:false,days:7};
const keep=(k,v)=>{try{if(v===undefined)return localStorage.getItem('ri-lc-'+k)||'';v?localStorage.setItem('ri-lc-'+k,v):localStorage.removeItem('ri-lc-'+k)}catch(_){return''}};
S.hood=keep('hood');{const t=keep('type');if(['crime','v','t'].includes(t))S.type=t}
let root=null,recs=[],hoods=null,map=null,ready=false,pop=null,checked=0,lastOk=0,failed=0,isFull=false,started=false,backY=0,shown=[],tabNow='live',playing=0;
let still=false;try{still=matchMedia('(prefers-reduced-motion:reduce)').matches}catch(_){}
const $=s=>root.querySelector(s);
const get=u=>fetch(u).then(r=>{if(!r.ok)throw new Error(r.status);return r.json()});
function inside(x,y,g){let c=false;for(const p of g.type==='Polygon'?[g.coordinates]:g.coordinates)for(const R of p)for(let i=0,j=R.length-1;i<R.length;j=i++){const a=R[i],b=R[j];if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])c=!c}return c}
const hoodAt=(x,y)=>{const f=hoods&&hoods.features.find(f=>inside(x,y,f.geometry));return f?f.properties.name:''};
const hoodNames=()=>hoods?hoods.features.map(f=>f.properties.name).sort():[];
const feet=(a,b)=>a.x==null||b.x==null?Infinity:Math.hypot((a.y-b.y)*364000,(a.x-b.x)*272000),far=f=>f<1000?Math.max(50,Math.round(f/50)*50)+' feet':(f/5280).toFixed(1)+' miles';
function locate(r){if(r.done||!SEG)return;r.done=1;const p=placeOf(r.loc);if(p){r.x=p[0];r.y=p[1];r.hood=hoodAt(p[0],p[1])}}
/* one row for each police case; a case with several charges lists them together */
function group(rows){const M=new Map();for(const a of rows){const id=String(a.case_number||a.arrest_date+a.location),t=stamp(a.arrest_date);if(!t)continue;let r=M.get(id);if(!r){r={id,t,loc:a.location||'',where:whereText(a.location),kinds:[],laws:[],g:'o',x:null,y:null,hood:''};M.set(id,r)}
  const [w,g]=plain(a.offense_desc);if(!r.kinds.includes(w))r.kinds.push(w);if('vtdo'.indexOf(g)<'vtdo'.indexOf(r.g)){r.g=g;r.kinds.splice(r.kinds.indexOf(w),1);r.kinds.unshift(w)}const l=law(a.statute_desc);if(l&&!r.laws.includes(l))r.laws.push(l)}
 return [...M.values()].map(r=>{r.what=r.kinds.join(', ');r.note=r.laws.join('. ');r.words=(r.what+' '+r.note+' '+r.where+' '+r.loc+' case '+r.id).toLowerCase();return r}).sort((a,b)=>b.t-a.t)}
async function load(){try{const first=!recs.length,rows=await get(LOG+(first?20000:400));if(!Array.isArray(rows)||!rows.length)throw new Error('empty');const n=group(rows),had=new Set(recs.map(r=>r.id));
  if(first)recs=n;else{const add=n.filter(r=>!had.has(r.id));add.forEach(r=>{r.fresh=1;locate(r)});recs=add.concat(recs.map(r=>{r.fresh=0;return r})).sort((a,b)=>b.t-a.t);if(add.length)ring(add)}
  lastOk=Date.now();failed=0}catch(_){failed=1}checked=Date.now();if(SEG)recs.forEach(locate);paint();beat()}

/* ---- the live list and map ---- */
/* every city and town (owner, Dec 21, 2026: "its supposed to show every town"): data/ri-towns.geojson (Census boundaries) and the Crime Watch reports filed under each */
let TOWNS=null,REPORTS=[];
const townNames=()=>TOWNS?TOWNS.features.map(f=>f.properties.name).sort():[];
const midOf=f=>{const b=box(f.geometry.coordinates);return [(b[0][0]+b[1][0])/2,(b[0][1]+b[1][1])/2]};
const townsIn=h=>{let t=' '+String(h||'').toLowerCase()+' ',out=[];townNames().sort((a,b)=>b.length-a.length).forEach(n=>{const k=n.toLowerCase();if(t.includes(k)){out.push(n);t=t.split(k).join(' ')}});return out};
async function loadTowns(){const j=u=>get(u).catch(()=>null);const [g,w,c]=await Promise.all([j('/data/ri-towns.geojson'),j('/data/crime-watch.json?'+Math.floor(Date.now()/6e5)),j('/data/crime.json?'+Math.floor(Date.now()/6e5))]);TOWNS=g;
 const seen=new Set(),add=(h,d,u,src,hood)=>{if(!h||!u||seen.has(u+h))return;seen.add(u+h);REPORTS.push({h,d,u,src,towns:townsIn(hood)})};
 ((w&&w.stories)||[]).forEach(x=>add(x.headline,x.date,'/?cw='+x.id,'Crime Watch story',x.area));
 ((w&&w.headlines)||[]).forEach(x=>add(x.headline,x.date,x.url,x.source,x.area));
 ((c&&c.items)||[]).forEach(x=>add(x.headline,x.date,x.url,x.outlet,x.hood));
 ((w&&w.statements)||[]).forEach(x=>add(x.headline,x.date,x.url,x.source,x.area));
 REPORTS.sort((a,b)=>b.d.localeCompare(a.d))}
const reportHTML=r=>`<a class="lc-row g-d" href="${E(r.u)}"${r.u.charAt(0)==='/'?'':' target="_blank" rel="noopener"'}><time>${E(day(Date.parse(r.d+'T12:00:00Z')))}</time><span><b>${E(r.h)}</b><span>${E(r.towns.join(', ')||'Statewide')}${r.src?' \u00b7 '+E(r.src):''}</span></span><i aria-hidden="true">\u203a</i></a>`;
function townOptions(){const sel=$('[data-f=town]');if(!TOWNS||sel.options.length>1)return;sel.innerHTML='<option value="">All cities and towns</option>'+townNames().map(n=>`<option${n===S.town?' selected':''}>${E(n)}</option>`).join('')}
const inType=(r,t)=>t==='all'||(t==='crime'?r.g!=='o':r.g===t);
const pass=r=>r.t>Date.now()-S.days*DAY&&(!S.hood||r.hood===S.hood)&&(!S.me||feet(r,S.me)<5280)&&inType(r,S.type)&&(!S.q||S.q.split(/\s+/).every(w=>(r.words+' '+r.hood.toLowerCase()).includes(w)));
function beat(){const el=root&&root.querySelector('.lc-rt');if(!el)return;el.classList.toggle('off',!lastOk||!!failed);const n=Math.max(0,Math.round((Date.now()-checked)/1e3));el.querySelector('.lc-ck').textContent='Checked '+(n<90?n+(n===1?' second':' seconds'):Math.round(n/60)+' minutes')+' ago'}
function more(r){const near=recs.filter(o=>o.id!==r.id&&Date.now()-o.t<30*DAY&&feet(o,r)<500).slice(0,7),L=[`<dt>Logged by police</dt><dd>${E(full_(r.t))}</dd>`,`<dt>Police case number</dt><dd>${E(r.id)}</dd>`,r.note?`<dt>Law listed</dt><dd>${E(r.note)}</dd>`:'',r.x==null?'':`<dt>Other records within about 500 feet, past 30 days</dt><dd>${near.length?near.map(o=>E(o.what+', '+day(o.t))).join('<br>'):'None'}</dd>`];
 return `<dl>${L.join('')}</dl><p class="lc-links"><button type="button" data-check="${E(r.id)}">Check this block</button><a href="https://www.broadcastify.com/listen/feed/40425" target="_blank" rel="noopener">Listen to Rhode Island police and fire radio</a>${r.x==null?'':`<a href="https://www.google.com/maps/search/?api=1&query=${r.y.toFixed(5)},${r.x.toFixed(5)}" target="_blank" rel="noopener">Open in Maps</a>`}<button type="button" data-share="${E(r.id)}">Copy Link</button></p>`}
const rowHTML=r=>`<button type="button" class="lc-row g-${r.g}${r.fresh?' new':''}" data-id="${E(r.id)}" aria-expanded="${S.open===r.id}"><time>${E(day(r.t))}<br>${E(clock(r.t))}</time><span><b>${E(r.what)}</b><span>${E(r.where)}, Providence${S.me?'. '+far(feet(r,S.me))+' from you':''}</span>${r.note?`<em>${E(r.note)}</em>`:''}</span><i aria-hidden="true">${S.open===r.id?'\u2212':'+'}</i></button>${S.open===r.id?`<div class="lc-more">${more(r)}</div>`:''}`;
function paint(){if(!root)return;townOptions();if(playing)return;const pvd=!S.town||S.town==='Providence';shown=pvd?recs.filter(pass):[];
 $('.lc-stat').textContent=lastOk?(recs.length?'Newest police record '+day(recs[0].t)+', '+clock(recs[0].t):'No records'):failed?'The city file is not answering. Trying again.':'Loading';
 const q=S.q?S.q.split(/\s+/):[],reps=REPORTS.filter(r=>(!S.town||r.towns.includes(S.town))&&q.every(w=>(r.h+' '+r.towns.join(' ')).toLowerCase().includes(w)));
 const log=shown.slice(0,300).map(rowHTML).join(''),top_=reps.map(reportHTML).join('');
 const none=S.town&&!pvd?`<p class="empty">No crime reports are listed for ${E(S.town)}.</p>`:`<p class="empty">${lastOk?'No records match here.':failed?'The city file is not answering. Trying again.':'Loading the police log.'}</p>`;
 const L=$('.lc-list'),top=L.scrollTop;L.innerHTML=(S.town==='Providence'?log+top_:top_+log)||none;L.scrollTop=top;draw(shown)}
const FC=f=>({type:'FeatureCollection',features:f}),pt=(c,p)=>({type:'Feature',geometry:{type:'Point',coordinates:c},properties:p||{}});
const age=t=>Math.min(24,Math.max(0,(Date.now()-t)/HOUR/7));
function draw(L,at){if(!ready)return;map.getSource('c').setData(FC(L.filter(r=>r.x!=null).slice(0,1500).reverse().map(r=>pt([r.x,r.y],{id:r.id,v:r.g==='v'?1:0,h:at?Math.min(24,Math.max(0,(at-r.t)/HOUR/3)):age(r.t)}))))}
const box=g=>{const b=[[180,90],[-180,-90]],w=c=>{if(typeof c[0]==='number'){b[0][0]=Math.min(b[0][0],c[0]);b[0][1]=Math.min(b[0][1],c[1]);b[1][0]=Math.max(b[1][0],c[0]);b[1][1]=Math.max(b[1][1],c[1])}else c.forEach(w)};w(g);return b};
function zoomTown(){if(!ready||!TOWNS)return;map.setFilter('hood',['==',['get','name'],S.town]);const f=TOWNS.features.find(f=>f.properties.name===S.town);map.fitBounds(f?box(f.geometry.coordinates):STATE_BOX,{padding:f?26:8,maxZoom:13,duration:still?0:900})}
function zoomHood(){if(!ready)return;map.setFilter('hood',['==',['get','name'],S.hood]);const f=S.hood&&hoods.features.find(f=>f.properties.name===S.hood);map.fitBounds(S.me?[[S.me.x-.02,S.me.y-.0145],[S.me.x+.02,S.me.y+.0145]]:f?box(f.geometry.coordinates):CITY,{padding:f?26:8,maxZoom:15,duration:still?0:900})}
function style(tj){const z=(...a)=>['interpolate',['exponential',1.5],['zoom'],...a],B=['Noto Sans Bold'],R=['Noto Sans Regular'];
 const T=TOWNS||FC([]),has=n=>REPORTS.some(r=>r.towns.includes(n));
 const src={hoods:{type:'geojson',data:T},names:{type:'geojson',data:FC(T.features.map(f=>pt(midOf(f),{name:f.properties.name,k:has(f.properties.name)?0:1})))},c:{type:'geojson',data:FC([])},me:{type:'geojson',data:FC([])}};
 if(tj)src.base={type:'vector',tiles:tj.tiles,maxzoom:tj.maxzoom||14,attribution:'<a href="https://www.openmaptiles.org/" target="_blank" rel="noopener">© OpenMapTiles</a> <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">© OpenStreetMap contributors</a>'};
 const road=(id,cls,col,w,min)=>({id,type:'line',source:'base','source-layer':'transportation',minzoom:min||0,filter:['in',['get','class'],['literal',cls]],layout:{'line-cap':'round','line-join':'round'},paint:{'line-color':col,'line-width':w}});
 const L=[{id:'bg',type:'background',paint:{'background-color':'#122440'}}];
 if(tj)L.push({id:'water',type:'fill',source:'base','source-layer':'water',paint:{'fill-color':'#060E1B'}},road('r4',['minor','service'],'#20385C',z(12,.3,16,5),12),road('r3',['tertiary','secondary'],'#29466F',z(10,.4,16,8),11),road('r2',['primary','trunk'],'#33547F',z(9,.5,16,10)),road('r1',['motorway'],'#41658F',z(8,.8,16,12)),
  {id:'b3',type:'fill-extrusion',source:'base','source-layer':'building',minzoom:13,layout:{visibility:'none'},paint:{'fill-extrusion-color':'#2B4C7C','fill-extrusion-height':['coalesce',['get','render_height'],6],'fill-extrusion-base':['coalesce',['get','render_min_height'],0],'fill-extrusion-opacity':.9}});
 L.push({id:'townfill',type:'fill',source:'hoods',paint:{'fill-color':'#8FB8EA','fill-opacity':0}},{id:'hoodline',type:'line',source:'hoods',paint:{'line-color':'rgba(143,184,234,.5)','line-width':1}},{id:'hood',type:'line',source:'hoods',filter:['==',['get','name'],''],paint:{'line-color':'#fff','line-width':1.8}});
 const names={id:'pn',type:'symbol',source:'names',maxzoom:14,layout:{'text-field':['get','name'],'text-font':B,'text-size':z(8,9,12,15),'text-max-width':6,'text-padding':1,'symbol-sort-key':['get','k']},paint:{'text-color':'#fff','text-halo-color':'#0A1628','text-halo-width':1.5}};
 if(tj)L.push({id:'rn',type:'symbol',source:'base','source-layer':'transportation_name',minzoom:13,layout:{'text-field':['get','name'],'text-font':R,'text-size':z(13,10,17,14),'symbol-placement':'line'},paint:{'text-color':'#B9C9DE','text-halo-color':'#0A1628','text-halo-width':1.4}});
 const a=(x,y,w)=>['interpolate',['linear'],['get','h'],0,x,1,x,3,y,24,w],col=['case',['==',['get','v'],1],'#FFFFFF','#8FB8EA'];
 L.push({id:'glow',type:'circle',source:'c',filter:['<=',['get','h'],3],paint:{'circle-color':col,'circle-blur':1,'circle-radius':a(20,12,8),'circle-opacity':a(.6,.25,0)}},
  {id:'dot',type:'circle',source:'c',paint:{'circle-color':col,'circle-radius':['interpolate',['linear'],['zoom'],10,a(5,4,2.8),15,a(10,8,6.5)],'circle-opacity':a(1,.9,.55),'circle-stroke-color':'#0A1628','circle-stroke-width':.8}},
  {id:'me',type:'circle',source:'me',paint:{'circle-color':'#fff','circle-stroke-color':'#3F7BD0','circle-stroke-width':4,'circle-radius':6}},names);
 return {version:8,glyphs:'https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf',sources:src,layers:L}}
const lib=()=>window.maplibregl?Promise.resolve():new Promise((ok,no)=>{const c=document.createElement('link');c.rel='stylesheet';c.href=LIB+'.css';document.head.appendChild(c);const s=document.createElement('script');s.src=LIB+'.js';s.onload=ok;s.onerror=no;document.head.appendChild(s)});
async function build(){const [tj]=await Promise.all([get('https://tiles.openfreemap.org/planet').catch(()=>null),lib(),hoodsReady]);const el=$('.lc-map');el.innerHTML='';
 map=new maplibregl.Map({container:el,style:style(tj),bounds:STATE_BOX,fitBoundsOptions:{padding:8},maxBounds:[[-73,40.7],[-70,42.6]],minZoom:7,maxZoom:17,cooperativeGestures:true,dragRotate:false,pitchWithRotate:false,attributionControl:{compact:false}});
 map.touchZoomRotate.disableRotation();map.addControl(new maplibregl.NavigationControl({showCompass:false}),'top-right');
 map.on('load',()=>{ready=true;paint();if(S.town)zoomTown()});
 map.on('click',e=>{const f=map.queryRenderedFeatures([[e.point.x-8,e.point.y-8],[e.point.x+8,e.point.y+8]],{layers:['dot']});if(f.length){const id=f[f.length-1].properties.id;if(S.open!==id)toggle(id);return}
  const t=map.queryRenderedFeatures(e.point,{layers:['townfill']});if(t.length){S.town=t[0].properties.name;S.open='';const sel=$('[data-f=town]');sel.value=S.town;$('.lc-list').scrollTop=0;if(pop)pop.remove();paint();zoomTown()}});
 map.on('mouseenter','dot',()=>map.getCanvas().style.cursor='pointer');map.on('mouseleave','dot',()=>map.getCanvas().style.cursor='')}
function show(r){if(!map)return;if(pop)pop.remove();if(r.x==null)return;pop=new maplibregl.Popup({maxWidth:'210px',className:'lc-pop',offset:12,closeButton:false,focusAfterOpen:false,closeOnClick:false}).setLngLat([r.x,r.y]).setHTML(`<b>${E(r.what)}</b><span>${E(r.where)}</span><span>${E(day(r.t)+', '+clock(r.t))}</span>`).addTo(map)}
function toggle(id){const r=recs.find(x=>x.id===id);if(!r)return;S.open=S.open===id?'':id;paint();if(S.open){if(ready&&r.x!=null)map.flyTo({center:[r.x,r.y],zoom:14.5,duration:still?0:900});show(r);const L=$('.lc-list'),e=root.querySelector(`.lc-row[data-id="${CSS.escape(id)}"]`);if(e)L.scrollTo({top:e.offsetTop-L.offsetTop,behavior:still?'auto':'smooth'})}else if(pop)pop.remove()}

/* ---- map options ---- */
const say=t=>{const m=$('.lc-msg');m.textContent=t;m.hidden=!t};
function nearOff(){S.me=null;const b=$('[data-a=me]');b.textContent='Near Me';b.setAttribute('aria-pressed','false');if(ready)map.getSource('me').setData(FC([]))}
function near(){say('');if(S.me){nearOff();paint();zoomHood();return}if(!navigator.geolocation){say('This browser does not share its location.');return}say('Finding your location.');
 navigator.geolocation.getCurrentPosition(p=>{const x=p.coords.longitude,y=p.coords.latitude;if(!hoodAt(x,y)){say('Your location is outside Providence, the only city with a public police log here.');return}S.me={x,y};S.hood='';keep('hood','');$('[data-f=hood]').value='';const b=$('[data-a=me]');b.textContent='Within 1 Mile';b.setAttribute('aria-pressed','true');paint();say('These are the records within 1 mile of you. Your location stays in this browser.');if(ready){map.getSource('me').setData(FC([pt([x,y])]));zoomHood()}},()=>say('Location is turned off for this site in your browser.'),{maximumAge:6e4,timeout:1e4})}
let audio=null;
function tone(){try{audio=audio||new (window.AudioContext||window.webkitAudioContext)();const o=audio.createOscillator(),g=audio.createGain();o.frequency.value=880;g.gain.value=.08;o.connect(g);g.connect(audio.destination);o.start();o.stop(audio.currentTime+.25)}catch(_){}}
function talk(L){if(!window.speechSynthesis)return;L.forEach(r=>speechSynthesis.speak(new SpeechSynthesisUtterance(`${r.what}. ${r.where}${', Providence'}. ${day(r.t)}, ${clock(r.t)}.`)))}
function ring(add){const N=add.filter(pass);if(!N.length)return;if(S.read)talk(N.slice(0,4));if(S.alert){tone();say(`New record: ${N[0].what}, ${N[0].where}.`)}}
function alertMe(){S.alert=!S.alert;const b=$('[data-a=alert]');b.textContent=S.alert?'Alerts On':'Alert Me';b.setAttribute('aria-pressed',String(S.alert));if(!S.alert){say('');return}tone();say('You will hear this tone when the city adds new records, while this page is open.')}
function readOn(){const b=$('[data-a=read]');if(!window.speechSynthesis){say('This browser has no voice to read with.');return}S.read=!S.read;b.textContent=S.read?'Stop Reading':'Read Aloud';b.setAttribute('aria-pressed',String(S.read));speechSynthesis.cancel();if(S.read)talk(shown.slice(0,5))}
function three(){if(!ready){say('The map is still loading.');return}S.d3=!S.d3;const b=$('[data-a=d3]');b.textContent=S.d3?'Flat Map':'3D View';b.setAttribute('aria-pressed',String(S.d3));if(map.getLayer('b3'))map.setLayoutProperty('b3','visibility',S.d3?'visible':'none');
 if(S.d3){map.dragRotate.enable();map.touchZoomRotate.enableRotation();map.easeTo({pitch:60,zoom:Math.max(map.getZoom(),14),duration:still?0:1200})}else{map.dragRotate.disable();map.touchZoomRotate.disableRotation();map.easeTo({pitch:0,bearing:0,duration:still?0:700});setTimeout(zoomHood,still?0:750)}}
function replayEnd(){cancelAnimationFrame(playing);playing=0;$('.lc-clock').hidden=true;$('[data-a=replay]').textContent='Replay the Week';paint()}
function replay(){if(playing){replayEnd();return}if(pop)pop.remove();S.open='';const L=recs.filter(pass).reverse(),end=Date.now(),start=end-7*DAY,t0=performance.now();$('[data-a=replay]').textContent='Stop Replay';
 let last=0;const run=ts=>{const at=start+(ts-t0)/45e3*7*DAY;if(at>=end){replayEnd();return}playing=requestAnimationFrame(run);if(ts-last<180)return;last=ts;const M=L.filter(r=>r.t<=at);draw(M,at);$('.lc-list').innerHTML=M.slice(-20).reverse().map(rowHTML).join('');const c=$('.lc-clock');c.hidden=false;c.textContent=new Date(at).toLocaleString('en-US',{timeZone:TZ,weekday:'short',month:'short',day:'numeric',hour:'numeric'})};playing=requestAnimationFrame(run)}
function full(on){if(on===isFull)return;if(on)tab('live');isFull=on;const b=$('[data-a=full]'),h=document.getElementById('crmapHost');if(on){backY=scrollY;document.body.appendChild(root)}else if(h)h.appendChild(root);
 root.classList.toggle('full',on);document.documentElement.classList.toggle('lc-lock',on);b.textContent=on?'Close Full Page':'Full Page';b.setAttribute('aria-pressed',String(on));if(!on)scrollTo(0,backY);b.focus({preventScroll:true});if(map){on?map.cooperativeGestures.disable():map.cooperativeGestures.enable();map.resize();zoomHood()}}
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&isFull)full(false)});
const csv=(L,name)=>{const q=v=>'"'+String(v==null?'':v).replace(/^[=+\-@]/,"'$&").replace(/"/g,'""')+'"',R=[['Rhode Island time','Offense','Law listed','Block','Neighborhood','Police case number','Source']].concat(L.map(r=>[wall(r.t).replace('T',' ').slice(0,16),r.what,r.note,r.where,r.hood,r.id,'Providence Police Case Log']));const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+R.map(x=>x.map(q).join(',')).join('\r\n')],{type:'text/csv'}));a.download=name+'-'+wall(Date.now()).slice(0,10)+'.csv';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),5e3)};
async function copy(u,b,was){try{await navigator.clipboard.writeText(u);b.textContent='Copied'}catch(_){prompt('Copy this link',u)}setTimeout(()=>{b.textContent=was},2500)}
function mic(){const b=$('[data-a=mic]'),R=window.SpeechRecognition||window.webkitSpeechRecognition;if(!R){say('This browser cannot listen. Type the search instead.');return}const r=new R();r.lang='en-US';b.textContent='Listening';r.onresult=e=>{const t=e.results[0][0].transcript.trim();$('[data-f=q]').value=t;S.q=t.toLowerCase().replace(/[.?!]$/,'');paint()};r.onend=()=>{b.textContent='Speak'};r.onerror=()=>say('Nothing was heard. Press Speak and try again.');try{r.start()}catch(_){b.textContent='Speak'}}

/* ---- Search Old Crimes: the whole 180-day log ---- */
const TYPES=[['all','Every police record'],['crime','All crime'],['v','Violent crime'],['t','Theft and burglary']];
const F={type:'crime',kind:'',hood:'',street:'',month:'',limit:50,hits:[]};
const months=()=>[...new Set(recs.map(r=>wall(r.t).slice(0,7)))].sort().reverse();
const mName=m=>new Date(m+'-15T12:00:00Z').toLocaleDateString('en-US',{timeZone:'UTC',month:'long',year:'numeric'});
const opt=(L,v)=>L.map(x=>`<option value="${E(x[0])}"${x[0]===v?' selected':''}>${E(x[1])}</option>`).join('');
function searchOpen(){const h=$('#lcp-db');if(!recs.length){h.innerHTML='<div class="cs"><p>Loading the police log.</p></div>';setTimeout(()=>{if(tabNow==='db')searchOpen()},600);return}
 const kinds=[...new Set(recs.flatMap(r=>r.kinds))].sort(),first=recs[recs.length-1].t;
 h.innerHTML=`<div class="cs"><p class="cs-in">Search every Providence police case from ${E(day(first))} to now. The city keeps 180 days in this file.</p><div class="cs-sel"><label>1. What crime<select data-s="type">${opt(TYPES,F.type)}<optgroup label="One offense">${opt(kinds.map(k=>['k:'+k,k]),F.kind?'k:'+F.kind:'')}</optgroup></select></label><label>2. Street (optional)<input type="search" data-s="street" value="${E(F.street)}" placeholder="Broad St" autocomplete="off"></label></div>
 <p class="cs-years"><b>3. What month</b><button type="button" data-m="" aria-pressed="${!F.month}">All 180 days</button>${months().map(m=>`<button type="button" data-m="${m}" aria-pressed="${F.month===m}">${E(mName(m))}</button>`).join('')}</p>
 <p class="cs-kinds"><button type="button" class="g" data-s-go>Show the Crimes</button></p><div class="cs-out" role="status"></div></div>`;search()}
function search(){const out=$('#lcp-db .cs-out');if(!out)return;const st=F.street.trim().toLowerCase();F.hits=recs.filter(r=>(F.kind?r.kinds.includes(F.kind):inType(r,F.type))&&(!F.hood||r.hood===F.hood)&&(!F.month||wall(r.t).slice(0,7)===F.month)&&(!st||st.split(/\s+/).every(w=>r.words.includes(w))));
 out.innerHTML=`<p class="cs-on"><b>${F.hits.length.toLocaleString('en-US')} ${F.hits.length===1?'police case':'police cases'}</b></p><div class="cs-list">${F.hits.slice(0,F.limit).map(r=>`<div class="cs-row${r.g==='v'?' v':''}"><time>${E(day(r.t))}<br>${E(clock(r.t))}</time><span><b>${E(r.what)}</b><span>${E(r.where)}, Providence</span></span><em>Case ${E(r.id)}</em></div>`).join('')||'<p class="empty">Nothing matches. Choose fewer limits.</p>'}</div><p class="cs-foot">${F.hits.length>F.limit?'<button type="button" data-s-more>Show More</button>':''}<button type="button" data-s-csv>Download These Results</button></p><p class="lc-src">Source: <a href="https://data.providenceri.gov/d/rz3y-pz8v" target="_blank" rel="noopener">Providence Police Case Log</a>. A police record is not proof of a crime or of guilt.</p>`}

/* ---- Check an Address and Compare Neighborhoods ---- */
const P={a:'',r:'700',h1:'College Hill',h2:'Federal Hill'};
function checkOpen(at){const h=$('#lcp-check');h.innerHTML=`<form class="cm-form cm-addr"><label>Providence street, block or corner<input type="search" data-c="a" value="${E(P.a)}" placeholder="200 Broad St, or Broad St and Public St" autocomplete="off"></label><label>Within<select data-c="r">${opt([['700','500 feet'],['1320','a quarter mile'],['2640','half a mile']],P.r)}</select></label><button type="submit">Check</button></form><div class="cm-out" role="status"><p class="empty">Type a Providence address to see the police cases around it.</p></div>`;
 if(at)checkAt(at);else if(P.a)check()}
function check(){const raw=P.a.trim().replace(/\s+and\s+/i,' & ');if(!raw)return;const p=placeOf(raw);if(!p){$('#lcp-check .cm-out').innerHTML=`<p class="empty">${SEG?'That street was not found. Try a number and a street, such as 200 Broad St.':'The street list is still loading. Press Check again in a moment.'}</p>`;return}checkAt({x:p[0],y:p[1],name:P.a.trim()})}
function checkAt(at){const L=recs.filter(r=>feet(r,at)<=+P.r),crime=L.filter(r=>r.g!=='o'),m={};L.forEach(r=>{m[r.kinds[0]]=(m[r.kinds[0]]||0)+1});
 $('#lcp-check .cm-out').innerHTML=`<h4>${E(at.name)}</h4><p class="cm-big"><b>${crime.length.toLocaleString('en-US')}</b> crime ${crime.length===1?'case':'cases'} within ${({700:'500 feet',1320:'a quarter mile',2640:'half a mile'})[P.r]} in 180 days</p>${L.length?`<table><thead><tr><th scope="col">What was logged</th><th scope="col">Cases</th></tr></thead><tbody>${Object.entries(m).sort((a,b)=>b[1]-a[1]).map(x=>`<tr><th scope="row">${E(x[0])}</th><td>${x[1]}</td></tr>`).join('')}</tbody></table><h4>Newest first</h4><div class="cm-list">${L.slice(0,25).map(r=>`<p><time>${E(day(r.t)+', '+clock(r.t))}</time><span><b>${E(r.what)}</b> ${E(r.where)}</span></p>`).join('')}</div>`:''}`}
function compareOpen(){const h=$('#lcp-compare'),N=hoodNames().map(x=>[x,x]);if(!SEG||!recs.length){h.innerHTML='<p class="empty">Loading the police log.</p>';setTimeout(()=>{if(tabNow==='compare')compareOpen()},600);return}
 const side=n=>{const L=recs.filter(r=>r.hood===n),m={};L.forEach(r=>{if(r.g!=='o')m[r.kinds[0]]=(m[r.kinds[0]]||0)+1});return m},A=side(P.h1),B=side(P.h2),sum=m=>Object.values(m).reduce((a,b)=>a+b,0),K=[...new Set(Object.keys(A).concat(Object.keys(B)))].sort((a,b)=>(B[b]||0)+(A[b]||0)-(B[a]||0)-(A[a]||0));
 h.innerHTML=`<div class="cm-form"><label>First neighborhood<select data-v="h1">${opt(N,P.h1)}</select></label><label>Second neighborhood<select data-v="h2">${opt(N,P.h2)}</select></label></div><table class="cm-ct"><thead><tr><th scope="col">Crime cases, 180 days</th><th scope="col">${E(P.h1)}</th><th scope="col">${E(P.h2)}</th></tr></thead><tbody><tr><th scope="row">All crime</th><td>${sum(A)}</td><td>${sum(B)}</td></tr>${K.map(k=>`<tr><th scope="row">${E(k)}</th><td>${A[k]||0}</td><td>${B[k]||0}</td></tr>`).join('')}</tbody></table><p class="lc-src">A higher count does not mean a higher risk: neighborhoods differ in size and in how many people pass through.</p>`}

/* ---- the section ---- */
const TABS=[['live','Police Log'],['db','Search Old Crimes'],['check','Check an Address'],['records','Police Radio and Records']];
function tab(k,arg){tabNow=k;if(playing)replayEnd();root.querySelectorAll('[data-tab]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.tab===k)));$('[data-more]').value=/live|db/.test(k)?'':k;TABS.forEach(t=>{$('#lcp-'+t[0]).hidden=t[0]!==k});
 if(k==='db')searchOpen();else if(k==='check')checkOpen(arg);else if(k==='compare')compareOpen();else if(k==='live'&&map)map.resize()}
const SCAN=[['40425','Listen: Police and Fire'],['46767','Listen: Bristol Police'],['33869','Listen: Providence Fire'],['47842','Listen: Warwick Public Safety']];
function shell(){const d=document.createElement('section');d.id='livecalls';d.setAttribute('aria-labelledby','lcH');
 d.innerHTML=`<div class="lc-head"><h3 id="lcH">Rhode Island Crime Map</h3><p class="lc-stat" role="status">Loading</p></div>
 <p class="lc-rt"><b><i class="lc-dot" aria-hidden="true"></i>UPDATING</b><span>Crime reports for every city and town, with the Providence police case log for the past 7 days, checked every 5 minutes. Providence is the only one with a public police log. It is not a stream of 911 calls.</span><span class="lc-ck" aria-hidden="true"></span></p>
 <div class="lc-scan" role="group" aria-labelledby="lcScan"><b id="lcScan">Police Scanner</b>${SCAN.map(x=>`<a href="https://www.broadcastify.com/listen/feed/${x[0]}" target="lc-scan-${x[0]}" data-scan>${x[1]}</a>`).join('')}<a href="https://www.broadcastify.com/listen/stid/44/publicsafety" target="_blank" rel="noopener">More Rhode Island channels</a><span>Opens the Broadcastify player in a small window; press play there. Encrypted police channels cannot be heard.</span></div>
 <div class="lc-tabs" role="group" aria-label="Crime Watch tools">${TABS.slice(0,2).map(t=>`<button type="button" aria-pressed="${t[0]==='live'}" data-tab="${t[0]}">${t[1]}</button>`).join('')}<select data-more aria-label="More tools"><option value="">More Tools</option>${TABS.slice(2).map(t=>`<option value="${t[0]}">${t[1]}</option>`).join('')}</select></div>
 <div class="lc-pane" id="lcp-live"><div class="lc-bar"><input type="search" data-f="q" placeholder="Search street or crime" aria-label="Search the police log by street or crime" autocomplete="off"><select data-f="town" aria-label="City or town"><option value="">All cities and towns</option></select><select data-f="type" aria-label="Type of record">${opt(TYPES,S.type)}</select></div>
 <p class="lc-links lc-pvd"><button type="button" data-a="pvd">Providence Police Log</button></p>
 <p class="lc-msg" role="status" hidden></p>
 <div class="lc-main"><output class="lc-clock" hidden></output><div class="lc-map" aria-label="Map of Rhode Island cities and towns, with Providence police cases"><p class="empty">Loading the map.</p></div><div class="lc-list" tabindex="0" aria-label="Crime reports and police cases, newest first"></div></div>
 <p class="lc-key"><span><i class="kv"></i>Violent crime</span><span><i class="kt"></i>Other records</span><span>Glowing: newest.</span></p>
 <details class="lc-opt"><summary>More map options</summary><div class="lc-tools"><button type="button" data-a="me" aria-pressed="false">Near Me</button><button type="button" data-a="alert" aria-pressed="false">Alert Me</button><button type="button" data-a="mic">Speak</button><button type="button" data-a="read" aria-pressed="false">Read Aloud</button><button type="button" data-a="d3" aria-pressed="false">3D View</button><button type="button" data-a="replay">Replay the Week</button><button type="button" data-a="full" aria-pressed="false">Full Page</button></div>
 <p class="lc-links lc-foot"><button type="button" data-a="csv">Download This List</button><button type="button" data-a="view">Copy Link to This View</button></p>
 <p class="lc-src">Source: <a href="https://data.providenceri.gov/d/rz3y-pz8v" target="_blank" rel="noopener">Providence Police Case Log</a>, City of Providence, by block. Map points are estimated from the block. The police log covers Providence only. Town outlines: U.S. Census Bureau.</p></details></div>
 <div class="lc-pane" id="lcp-db" hidden></div><div class="lc-pane cmx" id="lcp-check" hidden></div><div class="lc-pane cmx" id="lcp-compare" hidden></div>
 <div class="lc-pane" id="lcp-records" hidden><section class="lc-rec" aria-labelledby="lcRec"><h4 id="lcRec">Police Radio and Public Records</h4>
 <p><a href="https://www.broadcastify.com/listen/stid/44/publicsafety" target="_blank" rel="noopener">Live police and fire radio</a><span>Rhode Island feeds on Broadcastify. Some channels are encrypted and cannot be heard.</span></p>
 <p><a href="https://publicportal.courts.ri.gov/PublicPortal" target="_blank" rel="noopener">Court Case Search</a><span>Rhode Island Judiciary public portal.</span></p>
 <p><a href="https://doc.ri.gov/family-visitors/inmate-search" target="_blank" rel="noopener">Incarceration Search</a><span>Rhode Island Department of Corrections.</span></p>
 <p><a href="https://risp.ri.gov/safety/sexoffenders.php" target="_blank" rel="noopener">Sex Offender Registry</a><span>Rhode Island State Police.</span></p>
 <p class="lc-recn">These open each agency\u2019s own page. A charge or a court record is not proof of guilt. Registry information must not be used to threaten or harass anyone.</p></section></div>`;
 d.addEventListener('submit',e=>{e.preventDefault();P.a=d.querySelector('[data-c=a]').value;check()});
 let qt=0;d.addEventListener('input',e=>{const k=e.target.dataset;if(k.f==='q'){clearTimeout(qt);qt=setTimeout(()=>{S.q=e.target.value.trim().toLowerCase();S.open='';$('.lc-list').scrollTop=0;paint()},200)}else if(k.s==='street'){F.street=e.target.value;F.limit=50;clearTimeout(qt);qt=setTimeout(search,250)}else if(k.c==='a')P.a=e.target.value});
 d.addEventListener('change',e=>{const k=e.target.dataset,v=e.target.value;if('more' in k){if(v)tab(v);return}
  if(k.f&&k.f!=='q'){if(k.f==='hood'&&S.me)nearOff();S[k.f]=v;if(k.f!=='town')keep(k.f,v);S.open='';if(pop)pop.remove();$('.lc-list').scrollTop=0;paint();if(k.f==='town')zoomTown()}
  else if(k.s==='type'){if(v.startsWith('k:'))F.kind=v.slice(2);else{F.kind='';F.type=v}F.limit=50;search()}else if(k.s==='hood'){F.hood=v;F.limit=50;search()}
  else if(k.c==='r'){P.r=v;check()}else if(k.v){P[k.v]=v;compareOpen()}});
 d.addEventListener('click',e=>{const s=e.target.closest('a[data-scan]');if(s){if(e.ctrlKey||e.metaKey||e.shiftKey)return;const w=window.open(s.href,s.target,'popup,width=520,height=640');if(w){e.preventDefault();w.opener=null;w.focus()}return}
  const b=e.target.closest('[data-id],[data-a],[data-tab],[data-share],[data-check],[data-m],[data-s-go],[data-s-more],[data-s-csv]');if(!b)return;const k=b.dataset;
  if(k.tab)tab(k.tab);else if(k.id){if(playing)replayEnd();toggle(k.id)}else if(k.share)copy(SITE+'?go=crime&case='+encodeURIComponent(k.share),b,'Copy Link');else if(k.check){const r=recs.find(x=>x.id===k.check);if(r&&r.x!=null){if(isFull)full(false);P.a=r.where;tab('check',{x:r.x,y:r.y,name:r.where});root.scrollIntoView({block:'start'})}}
  else if(k.m!==undefined){F.month=k.m;F.limit=50;d.querySelectorAll('[data-m]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));search()}else if('sGo' in k){F.limit=50;search()}else if('sMore' in k){F.limit+=100;search()}else if('sCsv' in k)csv(F.hits,'providence-crime-search')
  else if(k.a==='me')near();else if(k.a==='pvd'){S.town='Providence';S.open='';$('[data-f=town]').value=S.town;$('.lc-list').scrollTop=0;paint();zoomTown()}else if(k.a==='alert')alertMe();else if(k.a==='mic')mic();else if(k.a==='read')readOn();else if(k.a==='d3')three();else if(k.a==='replay')replay();else if(k.a==='full')full(!isFull);else if(k.a==='csv')csv(shown,'providence-police-log');else if(k.a==='view')copy(SITE+'?go=crime'+(S.town?'&area='+encodeURIComponent(S.town):'')+(S.type!=='all'?'&type='+S.type:''),b,'Copy Link to This View')});
 return d}
const came=location.search;let hoodsReady=null;
function start(){if(started)return;started=true;
 {const q=new URLSearchParams(came);if(q.get('area'))S.town=q.get('area');if(q.get('type'))S.type=q.get('type');root.querySelector('[data-f=type]').value=S.type;S.want=q.get('case')||''}
 hoodsReady=get('/data/pvd-neighborhoods.geojson').then(j=>{hoods=j}).catch(()=>{});
 const first=load(),towns=loadTowns().then(paint);
 Promise.all([hoodsReady,first,roads().catch(()=>{say('Map points could not be loaded. The list has every record.')})]).then(()=>{recs.forEach(r=>{r.done=0;locate(r)});paint();if(tabNow!=='live')tab(tabNow);if(S.want){const r=recs.find(x=>x.id===S.want);S.want='';if(r){S.days=181;toggle(r.id)}}});
 towns.then(build).catch(()=>{$('.lc-map').innerHTML='<p class="empty">The map cannot be drawn in this browser. The list has every record.</p>'});
 setInterval(()=>{if(!document.hidden&&root.isConnected)load()},3e5);setInterval(()=>{if(!document.hidden&&root.isConnected)beat()},1000)}

/* ---- put it on the Crime Watch page (cw27.js draws the page), with the Front Page link and folded story rows ---- */
function mount(){const host=document.querySelector('#cw27 #crmapHost');if(!host||host.firstChild)return;
 if(!root)root=shell();if(!isFull){host.appendChild(root);if(map)setTimeout(()=>map.resize(),30)}start()}
const css='#cw27 .cwx-top{display:flex;align-items:baseline;justify-content:space-between;gap:16px}#cw27 .cwx-home{flex:none;color:#fff;font:600 16px/1.4 "Libre Franklin",system-ui,sans-serif;text-decoration:underline;text-underline-offset:4px}'+
 '#cw27 #cw27S .cw27-story{padding:0;margin:0}#cw27 #cw27S .cw27-story h3{position:relative;cursor:pointer;padding:0 30px 12px 0;margin:2px 0 0;font-size:19px}#cw27 #cw27S .cw27-story .cw27-meta{padding-top:12px}'+
 '#cw27 #cw27S .cw27-story h3::after{content:"+";position:absolute;right:6px;top:0;font:600 22px/1 system-ui,sans-serif;color:#C9D6E6}#cw27 #cw27S .cw27-story.open h3::after{content:"\\2212"}#cw27 #cw27S .cw27-story:not(.open)>:not(h3):not(.cw27-meta){display:none}';
const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
const flip=a=>a.classList.toggle('open');
document.addEventListener('click',e=>{const h=e.target.closest&&e.target.closest('#cw27S .cw27-story h3');if(h)flip(h.parentNode);const to=e.target.closest&&e.target.closest('[data-cw27-to]');if(to){const t=document.getElementById(to.dataset.cw27To);if(t)t.classList.add('open')}},true);
document.addEventListener('keydown',e=>{const h=e.target.closest&&e.target.closest('#cw27S .cw27-story h3');if(h&&(e.key==='Enter'||e.key===' ')){e.preventDefault();flip(h.parentNode)}});
/* a direct link could draw the old Crime Watch page before cw27.js had loaded: draw it again once */
let redo=0;const fresh=()=>{try{if(STATE.view==='crime'&&!document.getElementById('cwxStories')&&redo<3){redo++;render()}}catch(_){}};
addEventListener('load',fresh);setTimeout(fresh,0);setTimeout(fresh,1500);
new MutationObserver(()=>{mount();document.querySelectorAll('#cw27S .cw27-story h3:not([tabindex])').forEach(h=>{h.tabIndex=0;h.setAttribute('role','button')})}).observe(document.documentElement,{childList:true,subtree:true});
mount();
window.CRMAP_RI={mount,_t:()=>({recs,SEG,shown})};
})();
