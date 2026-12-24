{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
// меню
const top_=$('.top'),bg=$('.burger');
const menu=o=>{top_.classList.toggle('open',o);bg.setAttribute('aria-expanded',o)};
bg.onclick=()=>menu(!top_.classList.contains('open'));
$$('.top a').forEach(a=>a.addEventListener('click',()=>menu(false)));
addEventListener('keydown',e=>e.key==='Escape'&&menu(false));
// появление
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.12});
// сам элемент обрезан clip-path, поэтому наблюдаем за родителем
const io2=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){$$('.rv',e.target).concat(e.target).forEach(x=>x.classList.add('in'));io2.unobserve(e.target)}}),{threshold:.08});
$$('.draw,.steps').forEach(e=>io.observe(e));
$$('.rv').forEach(e=>io2.observe(e.parentElement));

const hero=$('.scene');
if(hero){
  // окно и погода
  const wb=$('#win'),wx=$$('[data-w]');
  const win=o=>{hero.classList.toggle('op',o);wb.textContent=o?'Закрыть окно':'Открыть окно'};
  wb.onclick=()=>win(!hero.classList.contains('op'));
  const wo=new IntersectionObserver(([e])=>{if(e.isIntersecting){setTimeout(()=>win(true),350);wo.disconnect()}},{threshold:.35});wo.observe(hero);
  const cv=$('#snow'),c=cv.getContext('2d');let fl=[],raf=0,vis=true;
  const size=()=>{cv.width=cv.clientWidth;cv.height=cv.clientHeight};
  const tick=()=>{raf=0;c.clearRect(0,0,cv.width,cv.height);if(!hero.classList.contains('s')||!vis)return;
    c.fillStyle='#fff';for(const f of fl){f.y+=f.v;f.x-=f.v*.75;if(f.y>cv.height){f.y=-6;f.x=Math.random()*cv.width*1.5}c.globalAlpha=f.a;c.beginPath();c.arc(f.x,f.y,f.r,0,7);c.fill()}
    if(!calm)raf=requestAnimationFrame(tick)};
  const go=()=>{if(!raf)raf=requestAnimationFrame(tick)};
  wx.forEach(b=>b.onclick=()=>{wx.forEach(x=>x.setAttribute('aria-pressed',x===b));hero.classList.remove('s','n');const w=b.dataset.w;if(w)hero.classList.add(w);
    if(w==='s'){size();fl=Array.from({length:170},()=>({x:Math.random()*cv.width*1.5,y:Math.random()*cv.height,r:1+Math.random()*2.6,v:1.4+Math.random()*3,a:.5+Math.random()*.5}));win(false)}else win(true);go()});
  const ho=new IntersectionObserver(([e])=>{vis=e.isIntersecting;if(vis)go()});ho.observe(hero);
  const dk=new IntersectionObserver(([e])=>$('.dock').classList.toggle('in',!e.isIntersecting));dk.observe($('.hero'));
  addEventListener('resize',()=>{size();go()});

  // услуги
  const sv=$$('.serv article');
  const act=a=>sv.forEach(x=>{x.classList.toggle('on',x===a);$('h3 button',x).setAttribute('aria-expanded',x===a)});
  sv.forEach(a=>{a.addEventListener('click',()=>act(a));if(matchMedia('(hover:hover) and (min-width:901px)').matches){let t;a.addEventListener('mouseenter',()=>t=setTimeout(()=>act(a),110));a.addEventListener('mouseleave',()=>clearTimeout(t))}});

  // дом по этапам
  const hs=$$('[data-house]'),picks=$$('[data-pick]');
  const step=(h,i)=>{const p=$$('.pic img',h),b=$$('li button',h);p.forEach((x,k)=>x.classList.toggle('on',k<=i));b.forEach((x,k)=>x.setAttribute('aria-pressed',k===i))};
  hs.forEach(h=>$$('li button',h).forEach((b,i)=>b.onclick=()=>step(h,i)));
  picks.forEach(b=>b.onclick=()=>{picks.forEach(x=>x.setAttribute('aria-pressed',x===b));hs.forEach(h=>h.hidden=h.dataset.house!==b.dataset.pick)});

  // галерея
  const N=innerWidth<700?16:30,all=$$('.g button'),flt=$$('[data-f]'),mb=$('#more');let cat='',lim=N;
  const list=()=>all.filter(b=>!cat||b.dataset.c===cat);
  const draw=anim=>{const l=list();all.forEach(b=>b.hidden=true);l.slice(0,lim).forEach((b,i)=>{b.hidden=false;if(anim&&!calm&&i<40)b.animate([{opacity:0,transform:'scale(.94)'},{opacity:1,transform:'none'}],{duration:480,delay:(i%12)*28,easing:'cubic-bezier(.22,.8,.24,1)',fill:'backwards'})});
    mb.hidden=l.length<=lim;mb.firstElementChild.textContent='Показать ещё, осталось '+(l.length-lim)};
  flt.forEach(b=>b.onclick=()=>{flt.forEach(x=>x.setAttribute('aria-pressed',x===b));cat=b.dataset.f;lim=N;draw(true)});
  mb.onclick=()=>{lim+=N*2;draw(false)};draw(false);
  // просмотр
  const lb=$('#lb'),li=$('img',lb),cap=$('#cap'),num=$('#num');let L=[],k=0;
  const show=i=>{k=(i+L.length)%L.length;const b=L[k];li.src=b.dataset.full;li.alt=$('img',b).alt;cap.textContent=li.alt;num.textContent=(k+1)+' из '+L.length;
    if(!calm)li.animate([{opacity:.2,transform:'scale(.985)'},{opacity:1,transform:'none'}],{duration:320,easing:'ease-out'});
    if(L.length>1)new Image().src=L[(k+1)%L.length].dataset.full};
  const open=(l,b)=>{L=l;lb.showModal();show(l.indexOf(b))};
  all.forEach(b=>b.onclick=()=>open(list(),b));const st=$$('.proj button');st.forEach(b=>b.onclick=()=>open(st,b));
  $('#prev').onclick=()=>show(k-1);$('#next').onclick=()=>show(k+1);$('#shut').onclick=()=>lb.close();
  lb.addEventListener('keydown',e=>{if(e.key==='ArrowLeft')show(k-1);if(e.key==='ArrowRight')show(k+1)});
  let x0=0;li.addEventListener('pointerdown',e=>{x0=e.clientX});li.addEventListener('pointerup',e=>{const d=e.clientX-x0;if(Math.abs(d)>40)show(k+(d<0?1:-1))});
  li.draggable=false;li.style.touchAction='pan-y pinch-zoom';

  // заявка
  const F=$('#req'),out=$('#msg'),wa=$('#wa'),mx=$('#mx'),ext=$('#ext');
  const O={'Балкон':['Что нужно сделать',['Остеклить','Расширить','Утеплить','Отделать под ключ','Объединить с комнатой']],'Окна':['Сколько окон',['1','2–3','4–6','Больше 6'],1],'Дом':['На каком вы этапе',['Есть участок','Есть проект','Есть фундамент','Нужно достроить'],1],'Ремонт квартиры':['Что ремонтируем',['Всю квартиру','Кухню','Санузел','Комнату','Нужен дизайн-проект']],'Алюминиевые витражи':['Где',['Фасад','Входная группа','Перегородка','Крыша, зенитный фонарь']],'Кровля, обшивка':['Что нужно',['Кровля','Обшивка фасада','Утепление','Забор']]};
  const save=()=>{try{localStorage.pos=JSON.stringify({w:F.what.value,o:$$('[name=opt]:checked').map(x=>x.value),p:F.place.value,m:F.name_.value,c:F.note.value})}catch{}};
  const opts=(on=[])=>{const [t,a,one]=O[F.what.value];ext.innerHTML=`<legend>${t}</legend><div class="opts">`+a.map(v=>`<label><input type="${one?'radio':'checkbox'}" name="opt" value="${v}"${on.includes(v)?' checked':''}><span>${v}</span></label>`).join('')+'</div>'};
  const text=()=>{const o=$$('[name=opt]:checked').map(x=>x.value.toLowerCase()).join(', '),p=F.place.value.trim(),n=F.name_.value.trim(),c=F.note.value.trim();
    const t=['Добрый день! Хочу рассчитать стоимость.','Работа: '+F.what.value+(o?' — '+o:''),p&&'Адрес или район: '+p,c&&'Подробнее: '+c,n&&'Меня зовут '+n+'.','Когда сможет приехать замерщик?'].filter(Boolean).join('\n');
    out.textContent=t;wa.href='https://wa.me/79247917171?text='+encodeURIComponent(t);return t};
  let d;try{d=JSON.parse(localStorage.pos)}catch{}
  if(d&&O[d.w]){F.what.value=d.w;F.place.value=d.p||'';F.name_.value=d.m||'';F.note.value=d.c||''}
  opts(d?.o||['Остеклить']);text();
  F.addEventListener('input',e=>{if(e.target.name==='what')opts();text();save()});F.addEventListener('submit',e=>e.preventDefault());
  mx.addEventListener('click',()=>{const s=$('#copied');navigator.clipboard?.writeText(text()).then(()=>{s.textContent='Текст скопирован. Вставьте его в чат Max.'},()=>{s.textContent='Скопируйте текст заявки и вставьте его в чат Max.'})});
  $$('[data-ask]').forEach(a=>a.addEventListener('click',()=>{F.what.value=a.dataset.ask;opts();text()}));

  // статьи открываются поверх страницы; без скрипта ссылка ведёт на саму статью
  const rd=$('#rd'),rb=$('#rb');
  const rdo=async e=>{if(e.ctrlKey||e.metaKey||e.button)return;e.preventDefault();e.stopPropagation();const u=e.currentTarget.getAttribute('href');
    try{const r=await fetch(u);if(!r.ok)throw 0;const p=new DOMParser().parseFromString(await r.text(),'text/html').querySelector('.art');$$('img',p).forEach(i=>i.setAttribute('src',i.getAttribute('src').replace(/^\.\.\//,'')));$$('a',p).forEach(l=>{const h=l.getAttribute('href').replace(/^\.\.\/(index\.html)?/,'');l.setAttribute('href',h||'#main');if(h.startsWith('#'))l.addEventListener('click',()=>rd.close());else if(l.dataset.reader!==undefined)l.addEventListener('click',rdo)});rb.replaceChildren(p);if(!rd.open)rd.showModal();rd.scrollTop=0}catch{location.href=u}};
  $$('.blog a,[data-reader]').forEach(a=>a.addEventListener('click',rdo));
  $('#rx').onclick=()=>rd.close();rd.addEventListener('click',e=>{if(e.target===rd)rd.close()});
  // активный пункт меню
  const no=new IntersectionObserver(es=>es.forEach(e=>{const a=$(`.top nav a[href="#${e.target.id}"]`);a&&a.classList.toggle('on',e.isIntersecting)}),{rootMargin:'-45% 0px -50%'});$$('section[id]').forEach(s=>no.observe(s));
}else $('.dock').classList.add('in');
}
