// Форма и лента этапов. Работает и без 3D.
const $ = i => document.getElementById(i);
$('f-machine').innerHTML = ["Rhinoceros XD20EV", "Shantui SL60W", "XCMG XGH1900X", "Тяжёлый трактор 4×4", "Трактор с погрузчиком"].concat('Другая техника').map(n => `<option>${n}</option>`).join('');
document.addEventListener('click', e => { const b = e.target.closest('[data-ask]'); if (!b) return; $('f-machine').value = b.dataset.ask; $('form').scrollIntoView({ block: 'center' }); $('f-city').focus({ preventScroll: true }); });
$('form').addEventListener('submit', e => {
  e.preventDefault();
  const v = i => $(i).value.trim(), miss = ['f-city', 'f-contact'].find(i => !v(i));
  $('out').classList.add('on'); $('copy').hidden = !!miss;
  if (miss) { $('msg').textContent = miss === 'f-city' ? 'Укажите город или станцию: от них зависит цена доставки.' : 'Укажите телефон или Telegram, чтобы менеджер мог ответить.'; $(miss).focus(); return; }
  $('msg').textContent = `Заявка: ${v('f-machine')}\nДоставка: ${v('f-city')}\nСвязь: ${v('f-contact')}${v('f-task') ? '\nЗадача: ' + v('f-task') : ''}`;
  $('copy').textContent = 'Скопировать';
});
$('copy').addEventListener('click', async () => { try { await navigator.clipboard.writeText($('msg').textContent); $('copy').textContent = 'Скопировано'; } catch { getSelection().selectAllChildren($('msg')); $('copy').textContent = 'Текст выделен'; } });

// лента этапов идёт вместе с прокруткой страницы, но её можно листать и рукой
const route = $('route'), rail = $('rail');
addEventListener('scroll', () => { const r = route.getBoundingClientRect(), p = -r.top / (r.height - innerHeight); if (p > -.2 && p < 1.2) rail.scrollLeft = Math.max(0, Math.min(1, (p - .06) / .88)) * (rail.scrollWidth - rail.clientWidth); }, { passive: true });
if (matchMedia('(pointer:coarse)').matches) $('hint').textContent = 'Коснитесь экрана: ковш потянется к пальцу';

