// каталог, выбор рисунка, созвездие разделов и заявка
const $ = i => document.getElementById(i), all = s => [...document.querySelectorAll(s)];
const GOODS = ['Дорожный каток', 'Фасадные панели', 'Стеновые панели', 'Профили к панелям', 'Панели-мозаика', 'Фанера', 'Металлический профиль', 'Двери', 'Винтовая лестница'];
const sel = $('f-goods'); sel.innerHTML = GOODS.map(g => `<option>${g}</option>`).join('');
const decor = { name: '' };
all('#swatch button').forEach(b => b.addEventListener('click', () => { all('#swatch button').forEach(q => q.setAttribute('aria-pressed', q === b)); decor.name = b.getAttribute('aria-label'); $('dname').textContent = decor.name; dispatchEvent(new CustomEvent('decor', { detail: b.dataset.t })); }));
// созвездие: каждая звезда выбирает раздел
const stars = all('#dipper button'), mark = () => stars.forEach(s => s.setAttribute('aria-pressed', s.dataset.g === sel.value));
stars.forEach(s => s.addEventListener('click', () => { sel.value = s.dataset.g; mark(); })); sel.addEventListener('change', mark);
all('[data-ask]').forEach(b => b.addEventListener('click', () => { sel.value = b.dataset.ask; mark(); if (b.dataset.ask === 'Стеновые панели' && decor.name) $('f-task').value = `Рисунок: ${decor.name}`; $('order').scrollIntoView(); setTimeout(() => $('f-qty').focus({ preventScroll: true }), 900); }));
mark();
$('form').addEventListener('submit', e => { e.preventDefault(); const v = i => $(i).value.trim(), L = [['Заявка', sel.value], ['Количество', v('f-qty')], ['Куда', v('f-city')], ['Связь', v('f-contact')], ['Задача', v('f-task')]]; $('msg').textContent = L.filter(x => x[1]).map(x => x.join(': ')).join('\n'); $('out').classList.add('on'); $('copy').textContent = 'Скопировать'; });
$('copy').addEventListener('click', async () => { try { await navigator.clipboard.writeText($('msg').textContent); $('copy').textContent = 'Скопировано'; } catch { const r = document.createRange(); r.selectNodeContents($('msg')); const s = getSelection(); s.removeAllRanges(); s.addRange(r); $('copy').textContent = 'Текст выделен'; } });
// этапы доставки едут вместе с поездом
const rail = $('rail'), route = $('route');
const move = () => { const r = route.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return; const p = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - innerHeight))); rail.scrollLeft = p * (rail.scrollWidth - rail.clientWidth); };
addEventListener('scroll', move, { passive: true }); move();
