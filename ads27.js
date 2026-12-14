/* House ads: small cards at the top of the right event rail; on narrow screens, compact cards under the lead story. */
(function(){
var ADS=[
 {id:'bk78',url:'https://douggarceau.com/blizzard1978/',img:'https://douggarceau.com/blizzard-anniversary-cover.webp',shape:'book',
  k:'New book',title:'The Blizzard of ’78',sub:'The Definitive History of Rhode Island’s Greatest Snowstorm',d:'Coming February 6, 2027',alt:'Cover of The Blizzard of ’78'},
 {id:'asd',url:'https://amadeusschoolofdrums.com/',img:'/img/asd-drums.webp',shape:'art',
  k:'Drum lessons',title:'Amadeus School of Drums',sub:'Online drum lessons from beginner to advanced: grooves, reading, fills and drum set.',d:'amadeusschoolofdrums.com',alt:'White pearl drum set, Amadeus School of Drums'}
];
var css='.ad27{display:flex;gap:14px;align-items:center;text-decoration:none!important;color:#F3E9D2!important;background:linear-gradient(#1B3460,#12284A);border:1px solid rgba(243,233,210,.28);border-radius:14px;padding:12px;margin:0 0 16px;box-sizing:border-box}'+
'.ad27 img{width:74px;height:auto;object-fit:cover;border-radius:3px;box-shadow:0 8px 18px -8px #000;flex:none;display:block;background:#000}'+
'.ad27.book img{aspect-ratio:2/3}.ad27.sq img{aspect-ratio:1;border-radius:8px}'+
'.ad27.art{flex-direction:column;align-items:stretch;gap:10px}.ad27.art img{width:100%;aspect-ratio:16/10;border-radius:8px}'+
'.ad27 .k{display:block;font:700 10px/1.2 Geist,system-ui,sans-serif;letter-spacing:.16em;text-transform:uppercase;opacity:.75;margin-bottom:4px}'+
'.ad27 b{display:block;font:800 18px/1.15 "Playfair Display",Georgia,serif;margin-bottom:3px}'+
'.ad27 .s{display:block;font:13px/1.3 Georgia,serif;opacity:.85;margin-bottom:6px}'+
'.ad27 .d{display:block;font:700 12px/1.2 Geist,system-ui,sans-serif;color:#fff;overflow-wrap:anywhere}.ad27>span{min-width:0}'+
'.ad27:hover{border-color:rgba(243,233,210,.7)}'+
'.ads27m{max-width:560px;margin:14px auto}';
function card(a){var e=document.createElement('a');e.className='ad27 '+a.shape;e.dataset.ad=a.id;e.href=a.url;e.target='_blank';e.rel='noopener';
 e.innerHTML='<img src="'+a.img+'" alt="'+a.alt+'" loading="lazy" width="74"><span><span class="k">'+a.k+'</span><b>'+a.title+'</b><span class="s">'+a.sub+'</span><span class="d">'+a.d+'</span></span>';return e}
function box(){var w=document.createElement('div');w.className='ads27';ADS.forEach(function(a){w.appendChild(card(a))});return w}
function place(){
 if(!document.getElementById('ads27css')){var st=document.createElement('style');st.id='ads27css';st.textContent=css;document.head.appendChild(st)}
 var have=document.querySelector('.ads27');
 var rail=document.querySelector('#rails27 .c.r');var wide=rail&&rail.offsetParent!==null&&rail.getBoundingClientRect().width>0;
 if(wide){if(have&&have.parentNode===rail&&rail.firstChild===have)return;if(have)have.remove();var b=box();rail.insertBefore(b,rail.firstChild);return}
 var hero=document.getElementById('hero27');
 if(hero){if(have&&have.previousElementSibling===hero)return;if(have)have.remove();var m=box();m.classList.add('ads27m');hero.parentNode.insertBefore(m,hero.nextSibling)}
}
var t;function soon(){clearTimeout(t);t=setTimeout(place,150)}
function go(){place();try{new MutationObserver(soon).observe(document.body,{childList:true,subtree:true})}catch(_){}window.addEventListener('resize',soon)}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',go);else go();
})();
