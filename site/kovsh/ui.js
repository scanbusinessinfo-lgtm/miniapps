// Главная: группы, полка товаров, выбор рисунка, этапы доставки и заявка
import { load, rpc, img, rub, esc } from './shop.js';
import { card, start, fit, page, pair } from './market.js';
self.kovshOk = 1; try { sessionStorage.removeItem('kovshRe'); } catch { }
const $ = i => document.getElementById(i), all = s => [...document.querySelectorAll(s)], sel = $('f-goods'); let decor = '';
all('#swatch button').forEach(b => b.addEventListener('click', () => { all('#swatch button').forEach(q => q.setAttribute('aria-pressed', q === b)); decor = $('dname').textContent = b.getAttribute('aria-label'); dispatchEvent(new CustomEvent('decor', { detail: b.dataset.t })); }));
// кнопки «Целиком», «По слоям», «На стене» прокручивают раздел до нужного места
all('.steps button').forEach(b => b.addEventListener('click', () => { const s = b.closest('.stage'), pin = s.querySelector('.pin'); scrollTo({ top: scrollY + s.getBoundingClientRect().top - parseFloat(getComputedStyle(pin).top) + +b.dataset.to * (s.offsetHeight - pin.offsetHeight) }); }));
const goods = n => { const x = n % 100, y = n % 10; return n + ' ' + (x > 10 && x < 20 ? 'товаров' : y === 1 ? 'товар' : y > 1 && y < 5 ? 'товара' : 'товаров'); };
const fill = d => {
  start(d); const { groups, products } = d, n = g => products.filter(p => p.group_id === g).length, im = (g, a = '') => `<img${fit(g.image) ? ' class="fit"' : ''} src="${esc(img(g.image))}" alt=""${a}>`;
  $('side').innerHTML = groups.map(g => `<li><a href="${esc(page({ g: g.id }))}">${im(g)}${esc(g.name)}</a></li>`).join(''); const tile = g => `<a class="ct" href="${esc(page({ g: g.id }))}"><span><b>${esc(g.name)}</b><small>${goods(n(g.id))}</small></span>${im(g, ' loading="lazy"')}</a>`, seen = {}; let cells = 0;
  $('cats').innerHTML = groups.map(g => { if (seen[g.id]) return ''; const q = pair(g); cells += q ? 2 : 1; if (!q) return tile(g); seen[q.id] = 1; return `<div class="du">${tile(g)}${tile(q)}<span class="dl"><i class="plus">+</i><b>Идут вместе</b></span></div>`; }).join(''); $('cats').style.setProperty('--n', cells % 4 === 0 ? 4 : cells % 3 === 0 ? 3 : 4);
  // полка: по два товара из каждой группы или одна группа целиком
  const mix = () => { const o = []; for (let i = 0; i < 3 && o.length < 10; i++) for (const g of groups) { const p = products.filter(p => p.group_id === g.id)[i]; if (p && o.length < 10) o.push(p); } return o; };
  const show = g => { $('goods').innerHTML = (g ? products.filter(p => p.group_id === g).slice(0, 10) : mix()).map(card).join(''); $('more').href = page({ g }); $('tabs').innerHTML = [['', 'Разные'], ...groups.filter(x => n(x.id)).map(x => [x.id, x.name])].map(([i, t]) => `<button type="button" data-g="${esc(i)}" aria-pressed="${i === g}">${esc(t)}</button>`).join(''); };
  show(''); $('tabs').onclick = e => { const b = e.target.closest('button'); if (!b) return; const x = $('tabs').scrollLeft; show(b.dataset.g); $('tabs').scrollLeft = x; $('tabs').querySelector('[aria-pressed=true]').focus({ preventScroll: true }); };
  for (const s of ['katok', 'fasad', 'steny', 'profili', 'mozaika', 'fanera', 'opalubka', 'metall', 'dveri', 'lestnica']) { $(s).hidden = !groups.some(g => g.section === (s === 'lestnica' ? 'dveri' : s)); document.querySelector(`.jump [href="#${s}"]`).hidden = $(s).hidden; } $('look').hidden = all('.stage').every(s => s.hidden);
  const k = products.find(p => p.id === 'katok'); all('[data-price=katok]').forEach(e => e.textContent = k?.price ? rub(k.price) : 'Цена по запросу');
  sel.innerHTML = groups.map(g => `<option value="${esc(g.id)}">${esc(g.name)}</option>`).join('') + '<option value="">Другое</option>';
};
// пришли по ссылке на раздел: после загрузки товаров высота страницы меняется, поэтому встаём на место ещё раз
load().then(d => { fill(d); const h = location.hash.slice(1), e = h && $(h); if (e) requestAnimationFrame(() => e.scrollIntoView({ behavior: 'instant' })); }).catch(() => { });
$('form').addEventListener('submit', async e => {
  e.preventDefault(); const v = i => $(i).value.trim(), say = (m, bad) => { $('msg').textContent = m; $('msg').hidden = false; $('msg').className = 'msg w' + (bad ? ' e' : ''); };
  if (v('f-contact').length < 4) { say('Напишите телефон или Telegram, чтобы мы ответили', 1); return $('f-contact').focus(); } if (!$('f-ok').checked) return say('Отметьте согласие на обработку данных', 1);
  const c = [['Интересует', sel.selectedOptions[0]?.textContent], ['Количество', v('f-qty')], ['Что ищет', v('f-task')], ['Рисунок', sel.value === 'steny' ? decor : '']].filter(x => x[1]).map(x => x.join(': ')).join('\n');
  $('send').disabled = true; try { const n = await rpc('kovsh_order', { p_row: { contact: v('f-contact'), city: v('f-city'), comment: c, consent: true, items: [] } }); $('form').reset(); say(`Заявка ${n} отправлена. Свяжемся с вами и пришлём расчёт.`); } catch (x) { say(x.message, 1); } $('send').disabled = false;
});
// этап доставки подсвечивается вместе с движением поезда
const rail = $('rail'), route = $('route'), st = [...rail.children]; let on = 0;
const move = () => { const r = route.getBoundingClientRect(), pin = route.querySelector('.pin'); if (r.bottom < 0 || r.top > innerHeight) return; const p = Math.min(1, Math.max(0, (parseFloat(getComputedStyle(pin).top) - r.top) / Math.max(1, r.height - pin.offsetHeight))), i = Math.min(4, Math.floor(p * 5)); if (i !== on) { on = i; st.forEach((x, n) => x.classList.toggle('on', n <= i)); if (rail.scrollWidth > rail.clientWidth) rail.scrollTo({ left: st[i].offsetLeft - rail.offsetLeft }); } };
addEventListener('scroll', move, { passive: true }); move();
