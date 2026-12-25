{
const C = window.KSIR, $ = i => document.getElementById(i), $$ = s => [...document.querySelectorAll(s)];
const ic = n => `<svg class="ic" viewBox="0 0 32 32" aria-hidden="true"><use href="#i-${n}"/></svg>`;

/* ---------- Тексты ---------- */
const BEN = [
 ['voice','Единый голос отрасли','Представление и защита консолидированных интересов бизнеса в Правительстве Камчатского края, Минтрансе, Минстрое и муниципалитетах.'],
 ['net','Развитие внутренней кооперации','Прямой доступ к пулу надежных подрядчиков, заказчиков и партнеров внутри Камчатского края для совместной реализации крупных проектов.'],
 ['truck','Преодоление региональных вызовов','Совместное решение системных проблем межрегиональной логистики, поставок материалов, техники и работы в условиях Крайнего Севера.'],
 ['hat','Кадровый потенциал','Координация усилий по привлечению, целевому обучению и удержанию квалифицированных специалистов в регионе.']];
const TASKS = [
 ['Консолидация отрасли','Формирование единого профессионального мнения участников рынка для конструктивного диалога с региональными министерствами и муниципальными заказчиками.'],
 ['Законотворчество и нормативная база','Участие экспертов Ассоциации в разработке и обсуждении региональных законопроектов, нормативных актов и программ развития инфраструктуры.'],
 ['Развитие логистики и снабжения','Выработка совместных решений по снижению издержек на доставку материалов и спецтехники в регион, координация крупных межрегиональных поставок.'],
 ['Технологический прогресс','Внедрение и адаптация передовых технологий, материалов и стандартов дорожного строительства к экстремальному климату Крайнего Севера и сейсмичности Камчатки.'],
 ['Борьба с кадровым дефицитом','Совместные программы взаимодействия с профильными вузами и колледжами, привлечение молодых специалистов и повышение квалификации местных кадров.']];
// иконка, плитка на сайте, пункт анкеты, строка официального бланка
const DIRS = [
 ['road','Дорожное строительство, ремонт и содержание автодорог','Дорожное строительство','Дорожное строительство / ремонт / содержание автомобильных дорог'],
 ['bridge','Мостостроение и искусственные сооружения','Мостостроение','Мостостроение и искусственные сооружения'],
 ['plan','Проектирование, инженерные изыскания и экспертиза','Проектирование и изыскания','Проектирование, инженерные изыскания и экспертиза'],
 ['mix','Производство и поставка стройматериалов и асфальтобетона','Производство стройматериалов и АБЗ','Производство / поставка строительных материалов и асфальтобетона'],
 ['dig','Поставка, аренда и обслуживание спецтехники','Спецтехника и сервис','Поставка, аренда и обслуживание спецтехники'],
 ['pow','Энергетическая инфраструктура и смежные отрасли','Энергетика и сети','Энергетическая инфраструктура и смежные отрасли'],
 ['more','Прочие профильные организации региона','Другое','Другое (указать):']];
$('ben').innerHTML = BEN.map(b=>`<li>${ic(b[0])}<h3>${b[1]}</h3><p>${b[2]}</p></li>`).join('');
$('tl').innerHTML = TASKS.map((t,i)=>`<li><b>0${i+1}</b><h3>${t[0]}</h3><p>${t[1]}</p></li>`).join('');
$('mem').innerHTML = DIRS.map((d,i)=>`<button type="button" data-d="${i}" aria-pressed="false">${ic(d[0])}<span>${d[1]}</span></button>`).join('');
$('dirs').innerHTML = DIRS.map((d,i)=>`<label class="ck box"><input type="checkbox" id="d-${i}">${d[2]}</label>`).join('');
{ // сеть участников поверх пейзажа
 const P=[[50,50,'КСИР'],[17,24,'Поставщики'],[21,74,'Мостостроители'],[52,87,'Проектировщики'],[83,70,'Энергетики'],[84,22,'Дорожники']];
 const L=[[0,1],[0,2],[0,3],[0,4],[0,5],[1,2],[2,3],[3,4],[4,5]];
 $('mapl').innerHTML=L.map(([a,b])=>`<line x1="${P[a][0]}" y1="${P[a][1]}" x2="${P[b][0]}" y2="${P[b][1]}"/>`).join('');
 $('mapb').innerHTML=P.map((p,i)=>`<b${i?'':' class="k"'} style="left:${p[0]}%;top:${p[1]}%">${p[2]}</b>`).join('');
}
if(C.meetingDate)$('mdate').textContent=C.meetingDate;
if(C.meetingPlace)$('mplace').textContent=C.meetingPlace;
{ const li=(t,href)=>{const l=document.createElement('li');if(href){const a=document.createElement('a');a.href=href;a.textContent=t;l.append(a)}else l.textContent=t;$('cont').append(l)};
 li(C.address);
 if(C.phone)li(C.phone,'tel:'+C.phone.replace(/[^\d+]/g,''));
 if(C.email)li(C.email,'mailto:'+C.email);
 if(!C.phone||!C.email)li('Телефон и почта Оргкомитета будут опубликованы перед стартом приема заявок.'); }

/* ---------- Метрика и cookie ---------- */
const goal = n => { if(C.metrika&&window.ym) ym(+C.metrika,'reachGoal',n) };
const metrika = () => { if(!C.metrika||window.ym)return;
 window.ym=function(){(ym.a=ym.a||[]).push(arguments)};ym.l=Date.now();
 const s=document.createElement('script');s.async=true;s.src='https://mc.yandex.ru/metrika/tag.js';document.head.append(s);
 ym(+C.metrika,'init',{clickmap:true,trackLinks:true,accurateTrackBounce:true}); };
const mem = (k,v) => { try{ return v===undefined?localStorage.getItem(k):localStorage.setItem(k,v) }catch(e){ return null } };
if(mem('ksir-cookie')==='ok')metrika(); else if(!mem('ksir-cookie'))$('cookie').hidden=false;
$('ck-ok').onclick=()=>{mem('ksir-cookie','ok');$('cookie').hidden=true;metrika()};
$('ck-no').onclick=()=>{mem('ksir-cookie','no');$('cookie').hidden=true};

/* ---------- Меню, окна ---------- */
const menu=on=>{$('nav').classList.toggle('on',on);$('burger').setAttribute('aria-expanded',on)};
$('burger').onclick=()=>menu(!$('nav').classList.contains('on'));
$('nav').onclick=e=>e.target.closest('a')&&menu(false);
document.addEventListener('keydown',e=>e.key==='Escape'&&menu(false));
let tt; const toast=t=>{$('toast').textContent=t;clearTimeout(tt);tt=setTimeout(()=>$('toast').textContent='',4500)};
const show=(title,html,acts)=>{$('dt').textContent=title;$('db').innerHTML=html;$('da').replaceChildren(...acts);if(!$('dlg').open)$('dlg').showModal();$('dlg').scrollTop=0};
const btn=(t,c,f)=>{const b=document.createElement('button');b.type='button';b.className='btn '+c;b.textContent=t;b.onclick=f;return b};
const close=()=>$('dlg').close();
$('dlg').onclick=e=>e.target===$('dlg')&&close();
const OP='Ассоциация «Камчатский союз инфраструктурного развития» (Оргкомитет)';
const DOCS={
 policy:['Политика конфиденциальности',`<p>Проект документа. Реквизиты оператора и дату утверждения нужно внести до запуска сайта.</p>
 <h3>Оператор</h3><p>${OP}.</p>
 <h3>Какие данные обрабатываются</h3><p>ФИО и должность руководителя, ФИО представителя, телефон, адрес электронной почты, а также сведения об организации, указанные в анкете. При согласии посетителя собираются обезличенные данные о посещении сайта.</p>
 <h3>Для чего</h3><p>Рассмотрение заявки на вступление, связь с заявителем, организация учредительного собрания, статистика посещаемости.</p>
 <h3>Как хранятся</h3><p>Данные обрабатываются в соответствии с Федеральным законом № 152-ФЗ «О персональных данных», на серверах в Российской Федерации. Они хранятся до достижения целей обработки или до отзыва согласия.</p>
 <h3>Файлы cookie</h3><p>В браузере сохраняется ваш выбор по cookie. Яндекс.Метрика подключается только после нажатия «Принять».</p>
 <h3>Ваши права</h3><p>Вы можете запросить сведения об обработке данных, исправить или удалить их, а также отозвать согласие, обратившись в Оргкомитет.</p>`],
 consent:['Согласие на обработку персональных данных',`<p>Проект документа. Реквизиты оператора нужно внести до запуска сайта.</p>
 <p>Отмечая соответствующий пункт анкеты, я свободно, своей волей и в своем интересе даю согласие оператору, ${OP}, на обработку моих персональных данных.</p>
 <h3>Состав данных</h3><p>ФИО, должность, номер телефона, адрес электронной почты.</p>
 <h3>Цель</h3><p>Рассмотрение заявки на вступление в Ассоциацию и связь по ней, участие в учредительном собрании.</p>
 <h3>Действия с данными</h3><p>Сбор, запись, систематизация, хранение, уточнение, использование, удаление и уничтожение, с использованием средств автоматизации и без них.</p>
 <h3>Срок и отзыв</h3><p>Согласие действует до достижения цели обработки. Его можно отозвать письменным обращением в Оргкомитет.</p>
 <p>Если в анкете указаны данные представителя, заявитель подтверждает, что получил его согласие.</p>`]};

/* ---------- PDF ---------- */
let lib;
const load=s=>new Promise((r,j)=>{const e=document.createElement('script');e.src=s;e.onload=r;e.onerror=()=>j(Error(s));document.head.append(e)});
const pic=(s,w,h,pos=.5)=>new Promise((r,j)=>{const i=new Image;i.onload=()=>{const c=document.createElement('canvas');c.width=w;c.height=h;const k=Math.max(w/i.width,h/i.height);c.getContext('2d').drawImage(i,(w-i.width*k)*pos,(h-i.height*k)*.62,i.width*k,i.height*k);r(c.toDataURL('image/jpeg',.88))};i.onerror=j;i.src=s});
const doc=async()=>{ lib=lib||Promise.all([load('assets/jspdf.umd.min.js'),load('assets/pdf-fonts.js')]).catch(e=>{lib=null;throw e}); await lib;
 const p=new jspdf.jsPDF({unit:'mm',format:'a4'});
 for(const [k,s] of [['r','normal'],['b','bold']]){p.addFileToVFS(k+'.ttf',PDF_FONTS[k]);p.addFont(k+'.ttf','S',s)}
 p.setFont('S','normal');return p };
const clean=s=>String(s||'').replace(/[\u2010\u2011\u2212]/g,'-').replace(/[^\u0020-\u007E\u00AB\u00BB\u0401\u0410-\u044F\u0451\u2013\u2014\u2116\u201C-\u201E]/g,' ').replace(/ +/g,' ').trim();

// Официальный бланк «Заявка-анкета кандидата». d = null: пустой бланк.
const makeForm=async d=>{ const p=await doc(),L=20,W=170,v=d||{dirs:[]}; let y=20;
 const need=h=>{if(y+h>280){p.addPage();y=20}};
 const text=(t,o={})=>{p.setFont('S',o.b?'bold':'normal');p.setFontSize(o.s||11.5);const ln=p.splitTextToSize(t,o.w||W),lh=(o.s||11.5)*.43;need(ln.length*lh);
  p.text(ln,o.x||L,y,{align:o.a||'left',lineHeightFactor:1.22});y+=ln.length*lh+(o.g??2)};
 const row=(a,b,min=8)=>{const A=68;p.setFontSize(10.5);p.setFont('S','normal');const l1=p.splitTextToSize(a,A-5);p.setFont('S','bold');const l2=p.splitTextToSize(clean(b)||' ',W-A-5);
  const h=Math.max(min,Math.max(l1.length,l2.length)*4.6+3.4);need(h);p.setDrawColor(120);p.setLineWidth(.2);p.rect(L,y,A,h);p.rect(L+A,y,W-A,h);
  p.setFont('S','normal');p.text(l1,L+2.500,y+5.2,{lineHeightFactor:1.24});p.setFont('S','bold');p.text(l2,L+A+2.500,y+5.2,{lineHeightFactor:1.24});y+=h};
 const head=t=>{y+=8;need(24);text(t,{b:1,s:11.5,g:1})};
 text('В Оргкомитет / Совет Ассоциации',{x:190,a:'right',b:1,g:.5});text('«Камчатский союз инфраструктурного развития»',{x:190,a:'right',g:7});
 text('ЗАЯВКА-АНКЕТА КАНДИДАТА',{x:105,a:'center',b:1,s:15,g:.5});
 text('на вступление в Ассоциацию «Камчатский союз инфраструктурного развития»',{x:105,a:'center',b:1,g:4});
 text('Просим рассмотреть настоящую заявку на вступление в члены Ассоциации «Камчатский союз инфраструктурного развития». Настоящим подтверждаем, что разделяем цели и задачи Ассоциации, обязуемся соблюдать ее Устав и своевременно вносить членские взносы.',{s:11,g:0});
 head('1. ОБЩИЕ СВЕДЕНИЯ ОБ ОРГАНИЗАЦИИ');
 row('Полное наименование организации (в соответствии с Уставом):',v.full);row('Сокращенное наименование:',v.short);row('ИНН / КПП:',d?v.inn+' / '+(v.kpp||'-'):'                              /');row('ОГРН:',v.ogrn);row('Юридический адрес:',v.legal);row('Фактический / почтовый адрес:',d&&(v.same?v.legal:v.fact));
 head('2. НАПРАВЛЕНИЯ ДЕЯТЕЛЬНОСТИ (отметьте нужное)');y+=3;
 DIRS.forEach((x,i)=>{const on=v.dirs.includes(i);text((on?'[ V ] ':'[    ] ')+x[3]+(i===6?' '+(on?clean(v.other):'_'.repeat(42)):''),{s:11,g:1.2,b:on})});
 head('3. СВЕДЕНИЯ О РУКОВОДСТВЕ И ПРЕДСТАВИТЕЛЕ');
 row('ФИО руководителя:',v.head);row('Должность руководителя:',v.post);row('ФИО полномочного представителя в Ассоциации (если отличается):',d&&!v.self?v.rep:'');row('Телефон для связи:',v.phone);row('Электронная почта (Email):',v.email);
 head('4. ДОПОЛНИТЕЛЬНАЯ ИНФОРМАЦИЯ');
 row('Средняя численность сотрудников в Камчатском крае:',v.staff);if(d)row('Статус участия:',v.status==='founder'?'Учредитель / участник собрания':'Член Ассоциации');row('Краткое описание ключевых компетенций / проектов компании:',v.about,d?12:34);
 y+=13;need(26);p.setFont('S','normal');p.setFontSize(11);p.text('Подпись руководителя:',L,y);p.setDrawColor(40);p.line(L+40,y+.8,L+80,y+.8);p.text('/',L+82,y);
 if(d){p.setFont('S','bold');p.text(p.splitTextToSize(clean(v.head),62),L+86,y);p.setFont('S','normal')}else p.line(L+85,y+.8,L+148,y+.8);
 p.text('/  М.П.',L+151,y);p.setFontSize(9);p.text('(подпись)',L+60,y+5,{align:'center'});if(!d)p.text('(расшифровка ФИО)',L+116,y+5,{align:'center'});
 p.setFontSize(11);p.text(`Дата заполнения: «____» _________________ ${C.formYear} г.`,L,y+15);
 const n=p.getNumberOfPages();if(n>1)for(let i=1;i<=n;i++){p.setPage(i);p.setFontSize(9);p.text(`${i} / ${n}`,190,290,{align:'right'})}
 return p.output('blob') };

const makePresentation=async()=>{ const p=await doc();
 const [bg,logo]=await Promise.all([pic('assets/hero.webp',1400,800,.86),pic('assets/pdf-logo.jpg',1200,480)]);
 const T=(t,x,y,w,s,b,c)=>{p.setFont('S',b?'bold':'normal');p.setFontSize(s);p.setTextColor(...c);const l=p.splitTextToSize(t,w);p.text(l,x,y,{lineHeightFactor:1.3});return y+l.length*s*.46};
 const ink=[23,33,56],gold=[126,97,18];
 p.setFillColor(13,19,33);p.rect(0,0,210,297,'F');p.addImage(logo,'JPEG',14,20,182,72.8);p.addImage(bg,'JPEG',0,112,210,120);
 T('Презентационная справка',20,254,170,26,1,[240,210,122]);T('Инициатор создания: ООО «Устой-М». 2026 год',20,266,170,14,0,[213,221,233]);
 p.addPage();let y=T('Миссия и цели',20,30,170,22,1,ink)+3;
 y=T('Ассоциация «Камчатский союз инфраструктурного развития» создается в 2026 году по инициативе ведущей дорожно-строительной компании региона ООО «Устой-М». Миссия союза — консолидация усилий предприятий дорожного хозяйства, мостостроения, проектирования, энергетики и смежных отраслей для создания качественной, безопасной и современной транспортной и гражданской инфраструктуры на территории Камчатского края.',20,y,170,12.5,0,ink)+12;
 y=T('Ключевые задачи',20,y,170,22,1,ink)+3;
 TASKS.forEach((t,i)=>{p.setDrawColor(212,175,55);p.setLineWidth(.4);p.line(20,y-5,190,y-5);const a=y+2;T('0'+(i+1),20,a+1,20,20,1,gold);y=T(t[0],42,a,148,14,1,ink)+.5;y=T(t[1],42,y,148,12,0,ink)+7});
 p.addPage();y=T('Преимущества членства',20,30,170,22,1,ink)+4;
 BEN.forEach(t=>{y=T(t[1],20,y,170,14,1,gold)+.5;y=T(t[2],20,y,170,12,0,ink)+6});
 y=T('Кто может стать членом Ассоциации',20,y+6,170,22,1,ink)+4;
 DIRS.forEach(t=>{p.setFillColor(212,175,55);p.circle(21.500,y-1.500,1,'F');y=T(t[1],27,y,160,12.5,0,ink)+2});
 T(['Оргкомитет: '+C.address,C.phone,C.email].filter(Boolean).join(', '),20,280,170,11,0,ink);
 return p.output('blob') };

// в опубликованном черновике файлы сохраняет среда просмотра, на обычном хостинге — браузер
const host=window.claude&&claude.use?claude.use('downloads'):null;
const save=async(blob,name)=>{ const h=host&&await host;
 if(h){await h.save({filename:name,data:blob});return}
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),6e4) };
const saveSafe=(b,n)=>save(b,n).catch(()=>toast('Файл не сохранен. Нажмите кнопку еще раз.'));

document.addEventListener('click',async e=>{
 const d=e.target.closest('[data-doc]'),f=e.target.closest('[data-pdf]'),s=e.target.closest('[data-status]');
 if(d){e.preventDefault();const [t,h]=DOCS[d.dataset.doc];show(t,h,[btn('Закрыть','pale',close)])}
 if(s)$('st-'+s.dataset.status).checked=true;
 if(f&&!f.disabled){f.disabled=true;toast('Готовим PDF');const k=f.dataset.pdf;
  try{const b=k==='blank'?await makeForm(null):await makePresentation();await saveSafe(b,k==='blank'?'КСИР Бланк анкеты.pdf':'КСИР Презентация.pdf');goal('download_'+k)}catch(x){toast('Не удалось подготовить PDF. Обновите страницу и попробуйте еще раз.')}
  f.disabled=false}
});

/* ---------- Анкета ---------- */
const F=['inn','full','short','kpp','ogrn','legal','fact','other','head','post','rep','phone','email','staff','about'];
let step=0,far=0;
const val=k=>$('f-'+k).value.trim();
const data=()=>({...Object.fromEntries(F.map(k=>[k,val(k)])),same:$('f-same').checked,self:$('f-self').checked,dirs:DIRS.map((_,i)=>i).filter(i=>$('d-'+i).checked),status:$('st-founder').checked?'founder':'member',charter:$('f-charter').checked,pd:$('f-pd').checked});
const innOk=s=>{const c=(w)=>w.reduce((a,x,i)=>a+x*s[i],0)%11%10;return /^\d{10}$/.test(s)?c([2,4,10,3,5,9,4,6,8])==s[9]:/^\d{12}$/.test(s)&&c([7,2,4,10,3,5,9,4,6,8])==s[10]&&c([3,7,2,4,10,3,5,9,4,6,8])==s[11]};
const sync=()=>{ $('w-fact').hidden=$('f-same').checked;$('w-rep').hidden=$('f-self').checked;$('w-other').hidden=!$('d-6').checked;
 const n=DIRS.filter((_,i)=>{const on=$('d-'+i).checked;$('mem').children[i].setAttribute('aria-pressed',on);return on}).length;$('mc').textContent=n?`Отмечено направлений: ${n}`:'' };
const err=(id,t)=>{const w=$(id).closest('.f')||$(id);w.classList.toggle('bad',!!t);w.querySelector('.er').textContent=t||'';if($(id).matches('input,textarea'))$(id).setAttribute('aria-invalid',!!t);return t?id:null};
const check=s=>{ const d=data(),r=(k,t)=>err('f-'+k,d[k]?'':t); let e=[];
 if(s===0)e=[err('f-inn',innOk(d.inn)?'':d.inn?'Проверьте ИНН: 10 цифр у организации, 12 у ИП':'Укажите ИНН'),r('full','Укажите полное наименование'),r('short','Укажите сокращенное наименование'),err('f-kpp',/^\d{9}$/.test(d.kpp)||(d.inn.length===12&&!d.kpp)?'':'КПП состоит из 9 цифр'),err('f-ogrn',/^(\d{13}|\d{15})$/.test(d.ogrn)?'':'ОГРН состоит из 13 цифр, ОГРНИП из 15'),r('legal','Укажите юридический адрес'),d.same?err('f-fact',''):r('fact','Укажите фактический адрес')];
 if(s===1)e=[err('w-dirs',d.dirs.length?'':'Выберите хотя бы одно направление')&&'d-0',d.dirs.includes(6)?r('other','Укажите, чем занимается компания'):err('f-other','')];
 if(s===2)e=[r('head','Укажите ФИО руководителя'),r('post','Укажите должность'),d.self?err('f-rep',''):r('rep','Укажите ФИО представителя'),err('f-phone',d.phone.replace(/\D/g,'').length===11?'':'Введите номер полностью'),err('f-email',/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(d.email)?'':'Проверьте адрес почты')];
 if(s===3)e=[r('staff','Укажите численность'),r('about','Кратко опишите компетенции или проекты'),err('f-charter',d.charter?'':'Без этого подтверждения заявку подать нельзя'),err('f-pd',d.pd?'':'Без согласия мы не сможем принять заявку')];
 return e.filter(Boolean) };
const go=(n,focus=true)=>{ step=n;far=Math.max(far,n);$$('fieldset').forEach((f,i)=>f.hidden=i!==n);[...$('prog').children].forEach((b,i)=>{b.className=i===n?'on':i<far||i<n?'ok':'';b.disabled=i>far;b.toggleAttribute('aria-current',i===n)});
 $('back').hidden=!n;$('next').textContent=n===3?'Сформировать и отправить заявку':'Далее';
 if(focus){$('form').scrollIntoView({block:'start'});$$('fieldset')[n].querySelector('legend').focus({preventScroll:true})} };
[...$('prog').children].forEach((b,i)=>b.onclick=()=>{ if(i<=step)return go(i);for(let s=step;s<i;s++){const e=check(s);if(e.length){go(s);$(e[0]).focus();return}}go(i) });
$('back').onclick=()=>go(step-1);
$('mem').onclick=e=>{const b=e.target.closest('[data-d]');if(b){const c=$('d-'+b.dataset.d);c.checked=!c.checked;sync()}};
$('form').addEventListener('change',sync);
$('form').addEventListener('input',e=>{const t=e.target;
 if(['f-inn','f-kpp','f-ogrn','f-staff'].includes(t.id)){const c=t.value.replace(/\D/g,'');if(c!==t.value)t.value=c}
 if(t.id==='f-phone'&&!/delete/.test(e.inputType||'')){let n=t.value.replace(/\D/g,'');if(/^[78]/.test(n))n=n.slice(1);n=n.slice(0,10);
  t.value=n||t.value.length>1?'+7 ('+n.slice(0,3)+(n.length>=3?') ':'')+n.slice(3,6)+(n.length>6?'-'+n.slice(6,8):'')+(n.length>8?'-'+n.slice(8):''):t.value==='+'?'+':''}
 const w=t.closest('.bad');if(w)err(w.id==='w-dirs'?'w-dirs':t.id,'') });

$('fill').onclick=async()=>{ const h=$('innh');if(!innOk(val('inn'))){err('f-inn','Проверьте ИНН: 10 цифр у организации, 12 у ИП');return}
 if(!C.api){h.textContent='Автозаполнение пока недоступно. Введите реквизиты вручную.';return}
 h.textContent='Ищем организацию';$('fill').disabled=true;
 try{const r=await fetch(C.api+'dadata.php',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({inn:val('inn')})});const o=await r.json();
  if(!r.ok)throw 0;if(!o.found)h.textContent='Организация с таким ИНН не найдена. Проверьте номер или введите реквизиты вручную.';
  else{for(const k of ['full','short','kpp','ogrn','legal','head','post'])if(o[k]){$('f-'+k).value=o[k];err('f-'+k,'')}h.textContent='Реквизиты заполнены. Проверьте их и при необходимости поправьте.'}
 }catch(x){h.textContent='Сервис реквизитов не отвечает. Введите данные вручную.'}
 $('fill').disabled=false };

$('form').onsubmit=async e=>{ e.preventDefault();const er=check(step);if(er.length){$(er[0]).focus();return}
 if(step<3){goal('form_step_'+(step+1));go(step+1);return}
 for(let s=0;s<3;s++){const x=check(s);if(x.length){go(s);$(x[0]).focus();return}}
 const d=data(),b=$('next');b.disabled=true;b.textContent='Формируем заявку';
 try{ const pdf=await makeForm(d),name=`Заявка КСИР ИНН ${d.inn}.pdf`;let sent=false;
  if(C.api){const fd=new FormData;fd.append('data',JSON.stringify({...d,dirs:d.dirs.map(i=>DIRS[i][3])}));fd.append('site',$('f-site').value);fd.append('pdf',pdf,'anketa.pdf');
   try{const r=await fetch(C.api+'send.php',{method:'POST',body:fd});sent=r.ok&&(await r.json()).ok===true}catch(x){}}
  goal(sent?'form_sent':'form_pdf');
  const to=C.email?` на ${C.email}`:' в Оргкомитет';
  show(sent?'Спасибо, заявка отправлена':'Заявка сформирована',
   `<p>${sent?'Анкета поступила в Оргкомитет.':C.api?`Отправить анкету с сайта не удалось. Скачайте PDF и передайте его${to}.`:'Анкета готова, но с сайта она пока не отправляется.'}</p><p>Скачайте PDF, распечатайте, подпишите у руководителя и поставьте печать. Подписанный оригинал передайте в Оргкомитет.</p>`,
   [btn('Скачать заявку (PDF)','gold',()=>saveSafe(pdf,name)),btn('Закрыть','pale',close)]);
 }catch(x){toast('Не удалось сформировать PDF. Проверьте соединение и попробуйте еще раз.')}
 b.disabled=false;b.textContent='Сформировать и отправить заявку' };

/* ---------- Темные плашки: отблеск, подъем при появлении, наклон за курсором ---------- */
{ const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
 const see=calm||!window.IntersectionObserver?null:new IntersectionObserver(es=>es.forEach(e=>{e.target.classList.toggle('on-view',e.isIntersecting);if(e.isIntersecting)e.target.classList.remove('pre')}),{rootMargin:'0px 0px -8% 0px'});
 $$('.dark').forEach(el=>{ const g=document.createElement('span');g.className='shine';g.setAttribute('aria-hidden','true');el.append(g);
  if(!see)return;
  if(el.getBoundingClientRect().top>innerHeight)el.classList.add('pre');
  see.observe(el);
  el.addEventListener('pointermove',e=>{ if(e.pointerType!=='mouse')return;
   const r=el.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height,k=16*57.3; // край сдвигается не больше чем на 16px
   el.classList.add('live');const st=el.style;
   st.setProperty('--ry',((x-.5)*2*k/(r.width/2)).toFixed(2)+'deg');st.setProperty('--rx',((.5-y)*2*k/(r.height/2)).toFixed(2)+'deg');
   st.setProperty('--mx',(x*100).toFixed(1)+'%');st.setProperty('--my',(y*100).toFixed(1)+'%') });
  el.addEventListener('pointerleave',()=>{el.classList.remove('live');el.style.removeProperty('--rx');el.style.removeProperty('--ry')}) }) }

/* ---------- Запуск; введенное сохраняется при обновлении страницы ---------- */
const start=s=>{ if(s&&s.v){F.forEach(k=>{if(s.v[k])$('f-'+k).value=s.v[k]});for(const k of ['same','self','charter','pd'])$('f-'+k).checked=!!s.v[k];s.v.dirs.forEach(i=>$('d-'+i).checked=true);$('st-'+s.v.status).checked=true;far=s.far||0}
 sync();go(s&&s.step||0,false) };
const hot=window.claude&&claude.hot;
if(hot&&hot.snapshot)hot.snapshot(()=>({v:data(),step,far}));
if(hot&&hot.ready)hot.ready(start);else start(hot&&hot.data);
}
