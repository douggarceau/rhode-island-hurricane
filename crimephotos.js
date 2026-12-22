/* A photo with every crime item, no exceptions (owner, Dec 21, 2026). Real, credited, licensed photos only.
   An item's own photo comes first. Without one: its neighborhood, then the courthouse for court news, then Seattle Police.
   Every file photo is captioned as a file photo, never as the scene. Runs in the reader's browser: nothing to do for new items. */
(()=>{'use strict';
const P=[
[
[
"police"
],
"https://thumb.wikimedia.org/wikipedia/commons/thumb/c/cb/RISD_police_cars_October_2025.jpg/",
"px-RISD_police_cars_October_2025.jpg",
"https://commons.wikimedia.org/wiki/File:RISD_police_cars_October_2025.jpg",
"4300streetcar",
"CC BY 4.0",
"https://creativecommons.org/licenses/by/4.0",
"police cars in Providence"
],
[
[
"police"
],
"https://thumb.wikimedia.org/wikipedia/commons/thumb/7/75/Police_cars_on_Thayer_Street.jpg/",
"px-Police_cars_on_Thayer_Street.jpg",
"https://commons.wikimedia.org/wiki/File:Police_cars_on_Thayer_Street.jpg",
"Kenneth C. Zirkel",
"CC BY-SA 4.0",
"https://creativecommons.org/licenses/by-sa/4.0",
"police cars on Thayer Street in Providence"
],
[
[
"court"
],
"https://thumb.wikimedia.org/wikipedia/commons/thumb/7/7d/H_18A_College_Hill_-_Providence_County_Superior_Courthouse_%281924-33%29_250_Benefit_Street_10_27_a.m._on_the_Church_Clock_with_South_Main_Street_in_the_Foreground_%283823716714%29.jpg/",
"px-thumbnail.jpg",
"https://commons.wikimedia.org/wiki/File:H_18A_College_Hill_-_Providence_County_Superior_Courthouse_%281924-33%29_250_Benefit_Street_10_27_a.m._on_the_Church_Clock_with_South_Main_Street_in_the_Foreground_%283823716714%29.jpg",
"Will Hart",
"CC BY 2.0",
"https://creativecommons.org/licenses/by/2.0",
"the Providence County Courthouse"
],
[
[
"state"
],
"https://thumb.wikimedia.org/wikipedia/commons/thumb/3/35/Rhode_Island_State_House_%282026%29-L1001135.jpg/",
"px-Rhode_Island_State_House_%282026%29-L1001135.jpg",
"https://commons.wikimedia.org/wiki/File:Rhode_Island_State_House_%282026%29-L1001135.jpg",
"Frank Schulenburg",
"CC BY-SA 4.0",
"https://creativecommons.org/licenses/by-sa/4.0",
"the Rhode Island State House"
],
[
[
"central falls"
],
"https://thumb.wikimedia.org/wikipedia/commons/thumb/4/48/Central_Street_School_from_southeast.jpg/",
"px-Central_Street_School_from_southeast.jpg",
"https://commons.wikimedia.org/wiki/File:Central_Street_School_from_southeast.jpg",
"Kenneth C. Zirkel",
"CC BY-SA 3.0",
"https://creativecommons.org/licenses/by-sa/3.0",
"a building in Central Falls"
],
[
[
"pawtucket"
],
"https://thumb.wikimedia.org/wikipedia/commons/thumb/b/ba/Downtown_Pawtucket_sign%2C_Rhode_Island.jpg/",
"px-Downtown_Pawtucket_sign%2C_Rhode_Island.jpg",
"https://commons.wikimedia.org/wiki/File:Downtown_Pawtucket_sign%2C_Rhode_Island.jpg",
"Kenneth C. Zirkel",
"CC BY-SA 4.0",
"https://creativecommons.org/licenses/by-sa/4.0",
"a downtown Pawtucket sign"
],
[
[
"west warwick"
],
"https://thumb.wikimedia.org/wikipedia/commons/thumb/e/ef/West_Warwick_Memorial.jpg/",
"px-West_Warwick_Memorial.jpg",
"https://commons.wikimedia.org/wiki/File:West_Warwick_Memorial.jpg",
"Marcbela",
"Public domain",
"",
"a monument in West Warwick"
],
[
[
"warwick"
],
"https://thumb.wikimedia.org/wikipedia/commons/thumb/5/5b/Warwick_Rhode_Island_City_Hall.jpg/",
"px-Warwick_Rhode_Island_City_Hall.jpg",
"https://commons.wikimedia.org/wiki/File:Warwick_Rhode_Island_City_Hall.jpg",
"Kenneth C. Zirkel",
"CC BY-SA 4.0",
"https://creativecommons.org/licenses/by-sa/4.0",
"Warwick City Hall"
],
[
[
"federal hill"
],
"https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c8/DePasquale_Fountain%2C_Providence.jpg/",
"px-DePasquale_Fountain%2C_Providence.jpg",
"https://commons.wikimedia.org/wiki/File:DePasquale_Fountain%2C_Providence.jpg",
"Kenneth C. Zirkel",
"CC BY-SA 3.0",
"https://creativecommons.org/licenses/by-sa/3.0",
"Federal Hill in Providence"
],
[
[
"olneyville"
],
"https://thumb.wikimedia.org/wikipedia/commons/thumb/c/ca/Providence_Dyeing_Bleaching_Calendring_Company%2C_Providence_RI.jpg/",
"px-Providence_Dyeing_Bleaching_Calendring_Company%2C_Providence_RI.jpg",
"https://commons.wikimedia.org/wiki/File:Providence_Dyeing_Bleaching_Calendring_Company%2C_Providence_RI.jpg",
"John Phelan",
"CC BY-SA 3.0",
"https://creativecommons.org/licenses/by-sa/3.0",
"a building in Olneyville"
],
[
[
"south providence",
"elmwood"
],
"https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b3/Broad_Street_%28Providence%29_Business_District.jpg/",
"px-Broad_Street_%28Providence%29_Business_District.jpg",
"https://commons.wikimedia.org/wiki/File:Broad_Street_%28Providence%29_Business_District.jpg",
"Kenneth C. Zirkel",
"CC BY 4.0",
"https://creativecommons.org/licenses/by/4.0",
"Broad Street in Providence"
],
[
[
"newport"
],
"https://thumb.wikimedia.org/wikipedia/commons/thumb/b/ba/Newport_%28Rhode_Island%2C_USA%29%2C_Thames_Street_--_2006_--_3117.jpg/",
"px-Newport_%28Rhode_Island%2C_USA%29%2C_Thames_Street_--_2006_--_3117.jpg",
"https://commons.wikimedia.org/wiki/File:Newport_%28Rhode_Island%2C_USA%29%2C_Thames_Street_--_2006_--_3117.jpg",
"Dietmar Rabich",
"CC BY-SA 4.0",
"https://creativecommons.org/licenses/by-sa/4.0",
"Thames Street in Newport"
],
[
[
"downtown"
],
"https://upload.wikimedia.org/wikipedia/commons/8/81/Providence_skyline_from_Providence_River.jpg",
"",
"https://commons.wikimedia.org/wiki/File:Providence_skyline_from_Providence_River.jpg",
"PA Uploader",
"CC0",
"https://creativecommons.org/publicdomain/zero/1.0/",
"downtown Providence"
],
[
[
"woonsocket"
],
"https://upload.wikimedia.org/wikipedia/commons/4/42/Downtown_Woonsocket.jpg",
"",
"https://commons.wikimedia.org/wiki/File:Downtown_Woonsocket.jpg",
"Marc N. Belanger",
"Public domain",
"",
"a street in Woonsocket"
],
[
[
"providence"
],
"https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a2/Providence_Rhode_Island_skyline_2017.jpg/",
"px-Providence_Rhode_Island_skyline_2017.jpg",
"https://commons.wikimedia.org/wiki/File:Providence_Rhode_Island_skyline_2017.jpg",
"Kenneth C. Zirkel",
"CC BY-SA 4.0",
"https://creativecommons.org/licenses/by-sa/4.0",
"the Providence skyline"
]
];
const E=x=>String(x==null?'':x).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const of=k=>P.filter(p=>p[0][0]===k);
const url=(p,w)=>p[2]?p[1]+w+p[2]:p[1];
const word=(t,k)=>new RegExp('(^|[^a-z])'+k+'($|[^a-z])','i').test(t);
const place=t=>{t=String(t||'');return t&&P.find(p=>!/^(police|court|state)$/.test(p[0][0])&&p[0].some(k=>word(t,k)))};
const hash=s=>{let h=7;for(const c of String(s))h=h*31+c.charCodeAt(0)>>>0;return h};
/* x: hood, title, kind, key */
function file(x){
 const t=x.title||'',c=/sentenc|charge|court|judge|trial|plead|guilty|prosecut|indict|jail|inmate/i.test((x.kind||'')+' '+t);
 let p=/north providence/i.test((x.hood||'')+' '+t)?null:place(x.hood)||place(t);
 if(!p&&c)p=of('court')[0];
 if(!p&&/rhode island state|statewide|state police/i.test((x.hood||'')+' '+t))p=of('state')[0];
 if(!p){const L=of('police');p=L[hash(x.key||t)%L.length]}
 return{src:url(p,1280),small:url(p,250),alt:p[7]+', a file photo',credit:p[4],license:p[5],license_url:p[6],page:p[3],note:'File photo: '+p[7]+'. This is not the scene.',file:true};
}
const real=p=>!!(p&&p.src&&p.credit&&!p.graphic);
const pick=(photo,x)=>real(photo)?photo:file(x);
const thumb=(photo,x)=>{const p=pick(photo,x);return'<img class="crph" src="'+E(p.small||p.src.replace(/([?&]width=)\d+/,'$1250'))+'" alt="'+E(p.alt||'')+'" title="'+E(p.credit+(p.license?', '+p.license:''))+'" width="96" height="64" loading="lazy">'};
const credits=()=>'<p>Small pictures beside the headlines are file photos of the neighborhood, the courthouse, the State House or police cars. They do not show the scene.</p><ul>'+P.map(p=>'<li>'+E(p[7])+': <a href="'+E(p[3])+'" target="_blank" rel="noopener">'+E(p[4])+'</a>, <a href="'+E(p[6])+'" target="_blank" rel="noopener">'+E(p[5])+'</a></li>').join('')+'</ul>';
/* a picture that does not load is replaced by the police lights graphic */
document.addEventListener('error',e=>{const i=e.target;if(!i||i.tagName!=='IMG'||i.dataset.crx||!i.matches('.crph,.cwx-ph img,.crfile img'))return;i.dataset.crx=1;i.src='/img/graphics/crime-watch-lights-police.svg';i.alt='Police lights graphic'},true);
window.CRPH={pick,file,thumb,credits,real};
})();
