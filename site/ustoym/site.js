
(function(){
var h=document.querySelector('.hdr');function sc(){if(h&&!h.classList.contains('solid'))h.classList.toggle('sc',scrollY>30)}addEventListener('scroll',sc,{passive:true});sc();
var mn=document.querySelector('.mnav'),bu=document.querySelector('.burger');
if(bu){bu.addEventListener('click',function(){mn.classList.add('open');document.documentElement.style.overflow='hidden';mn.querySelector('a').focus()});
mn.querySelector('.mx').addEventListener('click',function(){mn.classList.remove('open');document.documentElement.style.overflow='';bu.focus()});}
document.querySelectorAll('.more>button').forEach(function(b){b.addEventListener('click',function(){var m=b.parentNode;m.classList.toggle('open');b.setAttribute('aria-expanded',m.classList.contains('open'))})});
document.addEventListener('click',function(e){document.querySelectorAll('.more.open').forEach(function(m){if(!m.contains(e.target))m.classList.remove('open')})});
document.querySelectorAll('.yt').forEach(function(y){y.addEventListener('click',function(){y.innerHTML='<iframe src="https://www.youtube-nocookie.com/embed/'+y.dataset.yt+'?autoplay=1" allow="autoplay; encrypted-media; fullscreen" allowfullscreen title="Видео"></iframe>'},{once:true})});
document.querySelectorAll('[data-lb]').forEach(function(a){a.addEventListener('click',function(e){e.preventDefault();var d=document.createElement('div');d.className='lb';d.setAttribute('role','dialog');d.setAttribute('aria-modal','true');d.innerHTML='<img alt=""><button type="button" aria-label="Закрыть">✕</button>';d.querySelector('img').src=a.getAttribute('href');var c=function(){d.remove();document.removeEventListener('keydown',k)},k=function(ev){if(ev.key==='Escape')c()};d.addEventListener('click',function(ev){if(ev.target!==d.querySelector('img'))c()});document.addEventListener('keydown',k);document.body.appendChild(d);d.querySelector('button').focus()})});
if('IntersectionObserver' in window&&!matchMedia('(prefers-reduced-motion: reduce)').matches){var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{rootMargin:'0px 0px -8% 0px'});document.querySelectorAll('.rv').forEach(function(el){io.observe(el)})}else document.querySelectorAll('.rv').forEach(function(el){el.classList.add('in')});
document.querySelectorAll('.tl-b.clamp').forEach(function(b){var t=document.createElement('button');t.type='button';t.className='tl-more';t.textContent='Показать всё';t.addEventListener('click',function(){var o=b.classList.toggle('open');t.textContent=o?'Свернуть':'Показать всё'});b.appendChild(t)});
var v=document.querySelector('.hero video');if(v){if(matchMedia('(prefers-reduced-motion: reduce)').matches){v.removeAttribute('autoplay');v.pause()}}
})();
