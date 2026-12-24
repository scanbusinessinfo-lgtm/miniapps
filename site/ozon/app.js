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
  const sum=v*q*(sell?RATE.sell:wholesale?RATE.bulk:RATE.buy);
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
}}
