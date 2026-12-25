{
const d=document;d.documentElement.classList.add('js');
const g=d.getElementById('grid'),ALL='all*';let cur='',cards=[];
const btn=d.getElementById('showall');
function layout(v){v.forEach((c,i)=>{c.classList.toggle('w',i%4===0||i%4===3);c.classList.toggle('full',i===v.length-1&&i%2===0)})}
function setFilter(f){cur=f;cards=[...g.querySelectorAll('.card')];const all=f===ALL;g.classList.toggle('fold',f==='');
 cards.forEach(c=>c.hidden=!!f&&!all&&c.dataset.c!==f);btn.hidden=f!=='';
 d.querySelectorAll('#filt button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.f===(all?'':f)));
 if(f==='')cards.forEach(c=>{c.classList.toggle('w',c.dataset.w==='1');c.classList.remove('full')});else layout(cards.filter(c=>!c.hidden))}
if(g){d.querySelectorAll('#filt button').forEach(b=>b.onclick=()=>setFilter(b.dataset.f));btn.onclick=()=>setFilter(ALL);
 const top=d.getElementById('allbtn');if(top)top.onclick=()=>setFilter(ALL)}
const gal=d.getElementById('gal');
if(gal)d.querySelectorAll('.arr button').forEach(b=>b.onclick=()=>gal.scrollBy({left:b.dataset.d*Math.min(gal.clientWidth*.8,900),behavior:'smooth'}));
const ck=d.getElementById('ck');let ok=false;try{ok=localStorage.getItem('ck')}catch{}
if(ck){ck.hidden=!!ok;ck.querySelector('button').onclick=()=>{ck.hidden=true;try{localStorage.setItem('ck',1)}catch{}}}
d.querySelectorAll('.burger a').forEach(a=>a.addEventListener('click',()=>a.closest('details').open=false));

/* Живые данные из админки. HTML страниц собран заранее; если в админке что-то меняли, обновляем его здесь. */
const me=d.currentScript&&d.currentScript.src;
if(me){
const B=new URL('..',me).pathname,SB='https://roqmejclibyyjlnxshzu.supabase.co',SK='eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJvcW1lamNsaWJ5eWpsbnhzaHp1Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODYxMzQ5OTcsImV4cCI6MjEwMTcxMDk5N30.Y4FhKvSa8b515buVumv3UTzX6mLti1aEmbrL38Jnvuc',IC={"mount": "M2 19 9 6l4 7 2-3 7 9z", "jeep": "M3 16V9l2-4h10l3 5 3 1v5h-2M9 16h6M3 16h1M11 5v5M4 10h14M9 16a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0M20 16a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0", "boat": "M3 14h18l-3 5H6zM6 14V9h8l3 5M9 9V5M2 22c2 0 2-1 4-1s2 1 4 1 2-1 4-1 2 1 4 1 2-1 4-1", "heli": "M4 4h14M11 4v4M3 11h5M8 8h5a7 7 0 0 1 7 7v1H11a3 3 0 0 1-3-3zM14 8v5h5.500M8 20h12M12 16v4M17 16v4", "snow": "M12 2v20M3.500 7l17 10M20.500 7l-17 10M9 3l3 3 3-3M9 21l3-3 3 3", "cal": "M4 6h16v14H4zM4 10h16M8 3v4M16 3v4", "tag": "M3 12V4h8l10 10-7 7zM7.500 8h.01", "arr": "M4 12h16M14 6l6 6-6 6", "users": "M9 11a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7M2 20c0-4 3-6 7-6s7 2 7 6M16 4.500a3.500 3.500 0 0 1 0 6.500M18 14.500c2.500.7 4 2.600 4 5.500", "spring": "M4 20c0-3 4-5 8-5s8 2 8 5M8 11c-2-2 2-4 0-7M12 11c-2-2 2-4 0-7M16 11c-2-2 2-4 0-7", "check": "M4 12.500 9.500 18 20 6", "menu": "M4 8h16M4 16h16", "wa": "M4 20l1.300-4A8.500 8.500 0 1 1 8.500 19zM9 8.500c0 4 2.500 6.500 6.500 6.500l.5-2-2.200-1-1 1c-1.300-.6-2.200-1.500-2.800-2.800l1-1-1-2.200z"},CATS={"all": {"name": "Всесезонные туры", "slug": "vsesezonnye-tury", "season": "Круглый год"}, "summer": {"name": "Летние туры", "slug": "letnie-tury", "season": "Лето"}, "sea": {"name": "Морские прогулки", "slug": "morskie-progulki", "season": ""}, "winter": {"name": "Зимние туры", "slug": "zimnie-tury", "season": "Зима"}, "heli": {"name": "Вертолётные экскурсии", "slug": "vertoletnye-ekskursii", "season": "Зима"}},FIRST=["vsesezonnye-tury/halaktyrskiy-plyazh", "letnie-tury/avachinskiy-vulkan", "morskie-progulki/ostrov-starichkov", "vertoletnye-ekskursii/dolina-geyzerov", "vsesezonnye-tury/karymshinskie-istochniki"],GEAR=["небольшой рюкзак", "трекинговая обувь", "запасная обувь (можно кроссовки)", "ветрозащитная и водоотталкивающая ветровка (куртка)", "тёплая кофта, шапочка, перчатки (если на вершине начнётся сильный холодный ветер)", "солнцезащитные очки", "средства от солнечных ожогов и от комаров", "защитный крем от обветривания кожи", "гигиеническая помада", "фото- и видеоаппаратура"];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ic=n=>`<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${IC[n]}"/></svg>`;
const rub=p=>String(p).replace(/\B(?=(\d{3})+$)/g,'\u00a0')+'\u00a0₽';
const price=t=>t.price?rub(t.price)+(t.price_note?' '+esc(t.price_note):''):'Цена по запросу';
const url=t=>t.path?B+t.path+'/':B+'tur/?id='+encodeURIComponent(t.id);
const src=u=>/^https:\/\//.test(u||'')?u:B+(u||'assets/img/dzhipy-stone-travel-1600.webp');
const img=(u,alt,sz)=>{const s=src(u),two=/-1600\.webp$/.test(s)&&!/^https/.test(s);return`<img src="${esc(s)}"${two?` srcset="${esc(s.replace('-1600.','-640.'))} 640w, ${esc(s)} 1300w" sizes="${sz}"`:''} alt="${esc(alt)}" style="object-position:50% 40%">`};
const KI={'Джип-тур':'jeep','Восхождение':'mount','Морская прогулка':'boat','Вертолётная экскурсия':'heli'};
const when=t=>[t.duration,CATS[t.section].season].filter(Boolean).join(', ').replace(/^(.+), (.)/,(m,a,b)=>a+', '+b.toLowerCase());
const card=(t,w,more)=>`<article class="card${w?' w':''}${more?' more':''}" data-c="${t.section}" data-w="${w?1:0}"><div class="ph">${img(t.images[0],t.title,'(max-width:1080px) 55vw, 540px')}</div><div class="b"><h3><a href="${esc(url(t))}">${esc(t.title)}</a></h3><ul class="meta"><li>${ic(KI[t.kind]||'mount')}${esc(t.kind)}</li>${when(t)?`<li>${ic('cal')}${esc(when(t))}</li>`:''}<li>${ic('tag')}<span>${price(t)}</span></li></ul><span class="btn${w?'':' o'}" aria-hidden="true">Подробнее ${ic('arr')}</span></div></article>`;
const plural=n=>n%10===1&&n%100!==11?'тур':n%10>1&&n%10<5&&(n%100<10||n%100>20)?'тура':'туров';
const wa=n=>'https://wa.me/79140241110?text='+encodeURIComponent(`Привет👋 Хочу забронировать тур «${n}».`);
const text=x=>{let h='',m='';const end=()=>{if(m)h+=`</${m}>`;m=''};for(const l of x.split('\n').map(s=>s.trim()).filter(Boolean)){let k;
 if(k=l.match(/^(#{2,3}) +(.+)/)){end();const n=k[1].length;h+=`<h${n}>${esc(k[2])}</h${n}>`}
 else if(k=l.match(/^[-•] *(.+)/)){if(m!=='ul'){end();h+='<ul>';m='ul'}h+=`<li>${esc(k[1])}</li>`}
 else if(k=l.match(/^\d+[.)] +(.+)/)){if(m!=='ol'){end();h+='<ol>';m='ol'}h+=`<li>${esc(k[1])}</li>`}
 else{end();h+=`<p>${esc(l)}</p>`}}end();return h};
const related=(t,T)=>[...T.filter(x=>x.section===t.section&&x!==t),...T.filter(x=>x.section!==t.section)].slice(0,2).map((x,i)=>card(x,i===0)).join('');
function tour(t,T){const c=CATS[t.section],F=[['Формат',t.kind],['Цена',t.price?rub(t.price)+(t.price_note?' '+t.price_note:''):'По запросу'],['Сезон',c.season],['Длительность',t.duration],...t.facts.split('\n').filter(x=>x.includes(':')).map(x=>[x.slice(0,x.indexOf(':')),x.slice(x.indexOf(':')+1)])].filter(x=>x[1].trim());
 d.title=t.title+' — цена и описание | Stone Travel';
 return`<div class="wrap"><ol class="bc"><li><a href="${B}">Главная</a></li><li><a href="${B+c.slug}/">${c.name}</a></li><li aria-current="page">${esc(t.title)}</li></ol><div class="th"><div><h1>${esc(t.title)}</h1><p class="lead">${esc(t.excerpt)}</p><p class="pr">${t.price?rub(t.price):'Цена по запросу'} <small>${esc([t.price_note,t.kind,t.duration].filter(Boolean).join(', '))}</small></p><div class="act"><a class="btn" href="${esc(wa(t.title))}">${ic('wa')} Забронировать в WhatsApp</a><a class="btn o" href="tel:+79140241110">+7 914 024-11-10</a></div></div><div class="ph">${img(t.images[0],t.title,'(max-width:1080px) 95vw, 660px')}</div></div>
<div class="sec body"><div class="txt"><h2>Описание тура</h2>${text(t.description)}<h2>Что взять с собой</h2><ul>${GEAR.map(x=>`<li>${x}</li>`).join('')}</ul></div><aside class="facts"><h2>Коротко о туре</h2><dl>${F.map(([a,b])=>`<div><dt>${esc(a.trim())}</dt><dd>${esc(b.trim())}</dd></div>`).join('')}</dl></aside></div>
${t.images.length>1?`<section class="sec"><h2>Фото</h2><div class="tri3">${t.images.slice(1).map(u=>`<div class="ph" style="margin:0">${img(u,t.title,'430px')}</div>`).join('')}</div></section>`:''}
<section class="sec"><div class="sh"><h2>Похожие туры</h2><a class="btn o" href="${B+c.slug}/">${c.name} ${ic('arr')}</a></div><div class="grid">${related(t,T)}</div></section></div>
<section class="cta"><div><h2>Забронировать тур «${esc(t.title)}»</h2><p>Напишите в WhatsApp или позвоните: ответим на вопросы и подберём дату.</p></div><div class="r"><a class="btn" href="${esc(wa(t.title))}">${ic('wa')} Написать в WhatsApp</a><a class="tel" href="tel:+79140241110">+7 914 024-11-10</a></div></section>`}
const gone=()=>`<div class="wrap"><h1 class="ph1">Этот тур сейчас недоступен</h1><p class="lead">Посмотрите другие маршруты по Камчатке.</p><a class="btn" href="${B}#tury">Смотреть туры ${ic('arr')}</a></div>`;
function body(html){const m=d.getElementById('main'),h=m.querySelector('header');while(h.nextSibling)h.nextSibling.remove();h.insertAdjacentHTML('afterend',html)}
const main=d.getElementById('main'),path=main.dataset.tour,cat=main.dataset.cat,dyn=main.hasAttribute('data-dyn');
if(path||cat||dyn||g)fetch(SB+'/rest/v1/rpc/stone_public',{method:'POST',headers:{apikey:SK,Authorization:'Bearer '+SK,'Content-Type':'application/json'},body:'{}'}).then(r=>{if(!r.ok)throw r.status;return r.json()}).then(({rev,tours:T})=>{
 if(dyn){const t=T.find(x=>x.id===new URLSearchParams(location.search).get('id'));return body(t?tour(t,T):gone())}
 if(!rev)return;
 if(path){const t=T.find(x=>x.path===path);if(!t)return body(gone());if(t.rev)return body(tour(t,T));d.querySelector('.grid').innerHTML=related(t,T);return}
 if(cat){const L=T.filter(x=>x.section===cat);const q=d.querySelector('.grid');q.innerHTML=L.map(t=>card(t)).join('')||'<p>Скоро добавим туры.</p>';layout([...q.children].filter(x=>x.matches('.card')));q.querySelectorAll('.card').forEach(c=>c.querySelector('.btn').classList.toggle('o',!c.matches('.w,.full')));return}
 const keys=Object.keys(CATS);let F=FIRST.map(p=>T.find(t=>t.path===p)).filter(Boolean);
 const rest=T.filter(t=>!F.includes(t)).sort((a,b)=>keys.indexOf(a.section)-keys.indexOf(b.section));while(F.length<5&&rest.length)F.push(rest.shift());
 const tiles=[...g.querySelectorAll('.tile')].map(x=>x.outerHTML).join('');
 g.innerHTML=F.map((t,i)=>(i===3?tiles:'')+card(t,[1,0,1,0,1][i])).join('')+rest.map((t,i)=>card(t,[0,3].includes((i+5)%4),true)).join('');setFilter(cur);
 const n=`${T.length} ${plural(T.length)}`;d.getElementById('allbtn').firstChild.textContent='Все '+n+' ';btn.textContent='Показать все '+n;
 const range=k=>{const p=T.filter(t=>t.section===k&&t.price).map(t=>t.price);return p.length?[Math.min(...p),Math.max(...p)]:null};
 for(const s of d.querySelectorAll('.fan [data-min]')){const r=range(s.dataset.min);s.textContent=r?'от '+rub(r[0]):''}
 const a=d.querySelector('#voprosy details p');if(a)a.textContent='Цены зависят от маршрута. '+keys.map(k=>[CATS[k].name,range(k)]).filter(x=>x[1]).map(([x,r])=>`${x}: ${r[0]===r[1]?rub(r[0]):rub(r[0])+' – '+rub(r[1])}`).join('. ')+'.';
}).catch(()=>{if(dyn)body(gone())});
}
}
