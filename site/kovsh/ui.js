import { load, rpc, img, rub, esc } from './shop.js';
// каталог, выбор рисунка, созвездие разделов и заявка
const $ = i => document.getElementById(i), all = s => [...document.querySelectorAll(s)];
const sel = $('f-goods');
const decor = { name: '' };
all('#swatch button').forEach(b => b.addEventListener('click', () => { all('#swatch button').forEach(q => q.setAttribute('aria-pressed', q === b)); decor.name = b.getAttribute('aria-label'); $('dname').textContent = decor.name; dispatchEvent(new CustomEvent('decor', { detail: b.dataset.t })); }));
// созвездие: каждая звезда выбирает раздел
const stars = all('#dipper button'), mark = () => stars.forEach(s => s.setAttribute('aria-pressed', s.dataset.g === sel.value));
stars.forEach(s => s.addEventListener('click', () => { sel.value = s.dataset.g; mark(); })); sel.addEventListener('change', mark);
mark();
$('form').addEventListener('submit', async e => {
  e.preventDefault(); const v = i => $(i).value.trim(), say = m => { $('msg').textContent = m; $('out').classList.add('on'); };
  if (v('f-contact').length < 4) { say('Напишите телефон или Telegram, чтобы мы ответили'); return $('f-contact').focus(); } if (!$('f-ok').checked) return say('Отметьте согласие на обработку данных');
  const c = [['Интересует', sel.selectedOptions[0]?.textContent], ['Количество', v('f-qty')], ['Задача', v('f-task')], ['Рисунок', sel.value === 'steny' ? decor.name : '']].filter(x => x[1]).map(x => x.join(': ')).join('\n');
  $('send').disabled = true; try { const n = await rpc('kovsh_order', { p_row: { contact: v('f-contact'), city: v('f-city'), comment: c, consent: true, items: [] } }); $('form').reset(); mark(); say(`Заявка ${n} отправлена. Свяжемся с вами и пришлём расчёт.`); } catch (x) { say(x.message); } $('send').disabled = false;
});
// группы, цены и видимость разделов из админки
const fill = ({ groups, products }) => {
  const to = g => g.section && g.section !== 'katok' && $(g.section) ? '#' + g.section : `katalog/index.html?g=${encodeURIComponent(g.id)}`, li = g => `<li><a href="${esc(to(g))}"><img src="${esc(img(g.image))}" alt="" loading="lazy"><span><b>${esc(g.name)}</b><i>${esc(g.note)}</i></span></a></li>`;
  $('i-mat').innerHTML = groups.filter(g => g.kind === 'mat').map(li).join(''); $('i-tech').innerHTML = groups.filter(g => g.kind === 'tech' && g.section !== 'katok').map(li).join('');
  for (const s of ['fasad', 'steny', 'profili', 'mozaika', 'fanera', 'metall', 'dveri', 'katok']) { const on = groups.some(g => g.section === s), e = $(s); e.hidden = !on; if (e.nextElementSibling?.classList.contains('strip')) e.nextElementSibling.hidden = !on; else if (e.nextElementSibling?.tagName === 'STYLE' && e.nextElementSibling.nextElementSibling?.classList.contains('strip')) e.nextElementSibling.nextElementSibling.hidden = !on; }
  document.querySelector('.mach').hidden = !groups.some(g => g.section === 'katok');
  const k = products.find(p => p.id === 'katok'); all('[data-price]').forEach(e => e.textContent = k?.price ? ', ' + rub(k.price) : ''); all('[data-price2]').forEach(e => e.textContent = k?.price ? rub(k.price) : 'По запросу');
  const was = sel.value; sel.innerHTML = groups.map(g => `<option value="${esc(g.id)}">${esc(g.name)}</option>`).join(''); if (was) sel.value = was;
  stars.forEach(s => { const g = groups.find(g => g.id === s.dataset.g); s.hidden = !g; if (g) s.firstElementChild.textContent = g.name; }); mark();
};
load().then(fill).catch(() => { });
// этапы доставки едут вместе с поездом
const rail = $('rail'), route = $('route');
const move = () => { const r = route.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return; const p = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - innerHeight))); rail.scrollLeft = p * (rail.scrollWidth - rail.clientWidth); };
addEventListener('scroll', move, { passive: true }); move();
