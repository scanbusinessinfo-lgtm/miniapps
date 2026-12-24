{
const $=i=>document.getElementById(i),put=(i,t)=>{const e=$(i);if(e)e.textContent=t},m=$('menu'),n=$('nav');
m.addEventListener('click',()=>m.setAttribute('aria-expanded',n.classList.toggle('open')));
/* Условия меняются здесь */
const RATE={sell:.75,buy:.95,bulk:.85,bulkFrom:100,bulkNominals:[500,1000],min:500,buyMin:1000,max:250000};
const f=$('calc');
if(f){
 const rub=x=>Math.round(x).toLocaleString('ru-RU')+' ₽',nom=$('nominal'),qty=$('qty')||{value:1};
 const key='ic-calc';try{const s=JSON.parse(sessionStorage.getItem(key));if(s){nom.value=s.v;qty.value=s.q}}catch(e){}
 const draw=()=>{
  const v=+nom.value,q=Math.max(1,Math.floor(+qty.value||1)),sell=f.mode.value==='sell',wholesale=RATE.bulkNominals.includes(v)&&q>=RATE.bulkFrom;
  let bad='';
  if(!(v>=RATE.min&&v<=RATE.max))bad='Укажите номинал от 500 до 250 000 ₽.';
  else if(!sell&&v<RATE.buyMin&&!wholesale)bad='Номинал меньше 1 000 ₽ продаём партией: 500 ₽ от 100 штук.';
  const sum=v*q*(sell?RATE.sell:wholesale?RATE.bulk:+f.dataset.buy||RATE.buy);
  put('nom',v>0?rub(v):'0 ₽');put('cnt',q>1?q.toLocaleString('ru-RU')+' шт.':'');
  $('cap').textContent=sell?'Вы получите до':'Вы заплатите';$('sum').textContent=bad?'по запросу':rub(sum);
  put('msg',bad||(sell?'Выкупаем до 75% номинала. Точную сумму менеджер назовёт до того, как вы отправите код.':'Ваша экономия '+rub(v*q-sum)+'. Наличие и цену менеджер подтвердит перед оплатой.'));
  const t=(sell?'Здравствуйте! Хочу продать сертификат Ozon.':'Здравствуйте! Хочу купить сертификат Ozon.')+' Номинал: '+rub(v)+', количество: '+q+'.';
  $('send').href='https://t.me/i_certificates?text='+encodeURIComponent(t);put('send',(sell?'Продать':'Купить')+($('strip')?' через Telegram':''));
  document.querySelectorAll('.chips button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.v===v));
  try{sessionStorage.setItem(key,JSON.stringify({v:nom.value,q:qty.value}))}catch(e){}
 };
 f.addEventListener('input',e=>{draw();if(e.target.name==='mode'){const s=$('strip');if(!s)return;s.classList.remove('go');void s.offsetWidth;s.classList.add('go')}});
 f.addEventListener('submit',e=>e.preventDefault());
 f.addEventListener('click',e=>{const b=e.target.closest('[data-v]');if(b){nom.value=b.dataset.v;draw()}});
 draw();
}
/* Появление при прокрутке. Без JS и при «уменьшении движения» всё видно сразу */
if('IntersectionObserver'in window&&!matchMedia('(prefers-reduced-motion:reduce)').matches){
 const list=[];
 document.querySelectorAll('.head,.tiles a,.trust>*,.two>*,.steps li,.help>div,.lots a,.revs blockquote,.note,.links a').forEach(e=>{
  if(e.getBoundingClientRect().top>innerHeight*.92&&!e.parentElement.closest('.rv')){e.classList.add('rv');list.push(e)}});
 const io=new IntersectionObserver(es=>{let k=0;es.forEach(({target:e,isIntersecting:v,boundingClientRect:r})=>{
  if(!v&&r.top>0)return;io.unobserve(e);e.style.setProperty('--d',Math.min(k++,5)*.09+'s');e.classList.add('in');
  setTimeout(()=>{e.classList.remove('rv','in');e.style.removeProperty('--d')},1600)})},{rootMargin:'0px 0px -7% 0px'});
 list.forEach(e=>io.observe(e));
}
/* Бегунок прокрутки */
{
 const THUMB='Озон',H=document.documentElement,t=document.createElement('div');
 t.id='thumb';t.setAttribute('aria-hidden','true');t.innerHTML='<span></span>';t.firstChild.textContent=THUMB;document.body.append(t);H.classList.add('sb');
 const room=()=>innerHeight-t.offsetHeight-84,max=()=>H.scrollHeight-innerHeight;let busy=0,grab=null;
 const place=()=>{busy=0;t.hidden=max()<40;if(!t.hidden)t.style.transform='translateY('+Math.min(1,Math.max(0,scrollY/max()))*room()+'px)'};
 const ask=()=>{if(!busy)busy=requestAnimationFrame(place)};
 addEventListener('scroll',ask,{passive:true});addEventListener('resize',ask);const size=new ResizeObserver(ask);size.observe(document.body);
 t.addEventListener('pointerdown',e=>{if(e.button)return;grab={y:e.clientY,s:scrollY};t.setPointerCapture(e.pointerId);t.classList.add('on');e.preventDefault()});
 t.addEventListener('pointermove',e=>{if(grab)scrollTo({top:grab.s+(e.clientY-grab.y)/room()*max(),behavior:'instant'})});
 const drop=()=>{grab=null;t.classList.remove('on')};t.addEventListener('pointerup',drop);t.addEventListener('pointercancel',drop);place();
}}
