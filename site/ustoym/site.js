
(function(){
var h=document.querySelector('.hdr');function sc(){if(h&&!h.classList.contains('solid'))h.classList.toggle('sc',scrollY>30)}addEventListener('scroll',sc,{passive:true});sc();
var mn=document.querySelector('.mnav'),bu=document.querySelector('.burger');
if(bu){bu.addEventListener('click',function(){mn.classList.add('open');document.documentElement.style.overflow='hidden';mn.querySelector('a').focus()});
mn.querySelector('.mx').addEventListener('click',function(){mn.classList.remove('open');document.documentElement.style.overflow='';bu.focus()});}
document.querySelectorAll('.more>button').forEach(function(b){b.addEventListener('click',function(){var m=b.parentNode;m.classList.toggle('open');b.setAttribute('aria-expanded',m.classList.contains('open'))})});
document.addEventListener('click',function(e){document.querySelectorAll('.more.open').forEach(function(m){if(!m.contains(e.target))m.classList.remove('open')})});
document.querySelectorAll('.yt').forEach(function(y){y.addEventListener('click',function(){y.innerHTML='<iframe src="https://www.youtube-nocookie.com/embed/'+y.dataset.yt+'?autoplay=1" allow="autoplay; encrypted-media; fullscreen" allowfullscreen title="Видео"></iframe>'},{once:true})});
document.querySelectorAll('[data-lb]').forEach(function(a){a.addEventListener('click',function(e){e.preventDefault();var d=document.createElement('div');d.className='lb';d.setAttribute('role','dialog');d.setAttribute('aria-modal','true');d.innerHTML='<img alt=""><button type="button" aria-label="Закрыть">✕</button>';d.querySelector('img').src=a.getAttribute('href');var c=function(){d.remove();document.removeEventListener('keydown',k)},k=function(ev){if(ev.key==='Escape')c()};d.addEventListener('click',function(ev){if(ev.target!==d.querySelector('img'))c()});document.addEventListener('keydown',k);document.body.appendChild(d);d.querySelector('button').focus()})});
var RM=matchMedia('(prefers-reduced-motion: reduce)').matches;if(RM||!('IntersectionObserver' in window))document.documentElement.classList.remove('js');
if('IntersectionObserver' in window&&!RM){
var SEL='.sec-h,.blk>.kick,.blk>.h2,.blk>.sub-h,.blk>.rt,.blk>.cap,.blk>.author,.fig,.card,.g-it,.tl-i,.stat,.person,.vcard,.doc,.ql a,.hs,.bento a,.cgrid>div,.feat>div,.tbl,.yt,.vid,.vscreen,.vsw,.vlink,.notice>div:first-child,.tg,.split>div,.blk>.btns,.z-h,.z-p,.z-img,.empty,.art>.h2,.art>.rt,.art>.btns';
var els=[].slice.call(document.querySelectorAll('main '+SEL.split(',').join(',main ')));
els=els.filter(function(e){return !e.closest('.hero')&&!(e.parentElement&&e.parentElement.closest(SEL))});
var grp=new Map();els.forEach(function(e){var p=e.parentElement;var i=grp.get(p)||0;grp.set(p,i+1);e.classList.add('rv');if(/card|g-it|stat|person|vcard|doc|pcard|bento|cgrid|feat/.test(e.className+' '+(p.className||'')))e.classList.add('rv-s');e.style.setProperty('--d',Math.min(i,7)*0.07+'s')});
var io=new IntersectionObserver(function(es){es.forEach(function(x){if(x.isIntersecting){x.target.classList.add('in');io.unobserve(x.target)}})},{rootMargin:'0px 0px -10% 0px',threshold:0.06});
els.forEach(function(e){io.observe(e)});document.querySelectorAll('.tl').forEach(function(t){io.observe(t)});
document.querySelectorAll('.tl-i').forEach(function(t){if(!t.classList.contains('rv')){t.classList.add('rv');io.observe(t)}});
}
document.querySelectorAll('.tl-b.clamp').forEach(function(b){var t=document.createElement('button');t.type='button';t.className='tl-more';t.textContent='Показать всё';t.addEventListener('click',function(){var o=b.classList.toggle('open');t.textContent=o?'Свернуть':'Показать всё'});b.appendChild(t)});
var v=document.querySelector('.hero video');if(v&&RM){v.removeAttribute('autoplay');v.pause()}
})();
