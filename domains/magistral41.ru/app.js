// Магистраль: калькулятор, фильтр прайса, заявка. Цены берутся из блока #prices на странице.
{
  const $ = id => document.getElementById(id);
  const P = JSON.parse($('prices')?.textContent || 'null');
  const rub = n => new Intl.NumberFormat('ru-RU').format(Math.round(n)) + ' ₽';
  const num = (n, d = 2) => new Intl.NumberFormat('ru-RU', { maximumFractionDigits: d }).format(n);
  const parse = s => { const n = parseFloat(String(s).replace(/\s/g, '').replace(',', '.')); return n > 0 && n < 1e6 ? n : 0; };
  const go = id => $(id)?.scrollIntoView();

  // меню на телефоне
  const nav = $('nav'), burger = $('burger');
  const menu = on => { nav.classList.toggle('on', on); burger.setAttribute('aria-expanded', on); };
  burger?.addEventListener('click', () => menu(!nav.classList.contains('on')));
  nav?.addEventListener('click', e => e.target.closest('a') && menu(false));
  document.addEventListener('keydown', e => e.key === 'Escape' && nav && menu(false));

  // расчёт
  let last = null;
  const unit = () => document.querySelector('[name=unit]:checked').value;
  const calc = () => {
    const m = P.materials.find(x => x.id === $('mat').value);
    const m3 = $('u-m3');
    m3.disabled = !m.k;
    if (!m.k) $('u-t').checked = true;
    $('unit-hint').textContent = m.k ? `1 м³ весит ${num(m.k)} т` : 'Для этого материала в прайсе нет коэффициента, считаем только в тоннах';
    const q = parse($('qty').value);
    const t = !q ? 0 : unit() === 'm3' ? q * m.k : q;
    const trips = Math.ceil(+(t / P.tons_per_trip).toFixed(6));
    const cost = t * m.price;
    const way = document.querySelector('[name=way]:checked').value;
    const del = way === 'near' ? trips * P.services.delivery.price : 0;
    const bags = Math.floor(parse($('bags').value));
    const bag = bags * (P.services.bag.price + P.services.bagfill.price);
    const bad = !q;
    $('qty').setAttribute('aria-invalid', bad);
    $('qty-err').textContent = bad ? 'Введите количество больше нуля, например 10' : '';
    const rows = bad ? [] : [
      ['Вес', num(t) + ' т'],
      ...(m.k ? [['Объём', num(t / m.k) + ' м³']] : []),
      [`Материал, ${rub(m.price)} за тонну`, rub(cost)],
      ...(way === 'self' ? [] : [[`Рейсов, до ${P.tons_per_trip} т в каждом`, num(trips)]]),
      ...(way === 'near' ? [['Доставка', rub(del)]] : []),
      ...(way === 'far' ? [['Доставка', 'рассчитает менеджер']] : []),
      ...(bags ? [[`Биг-бэги с загрузкой, ${num(bags)} шт.`, rub(bag)]] : []),
    ];
    $('rows').replaceChildren(...rows.map(([a, b]) => {
      const d = document.createElement('div'), x = document.createElement('dt'), y = document.createElement('dd');
      x.textContent = a; y.textContent = b; d.append(x, y); return d;
    }));
    $('sum').textContent = bad ? '—' : rub(cost + del + bag);
    $('sum-hint').textContent = way === 'far' ? 'Без доставки: цену рейса дальше 15 км назовёт менеджер.' : way === 'near' ? 'Материал и доставка до 15 км. Точную сумму подтвердит менеджер.' : 'Самовывоз с базы в Крутобереговом. Точную сумму подтвердит менеджер.';
    last = bad ? null : { id: m.id, q: $('qty').value.trim(), u: unit(), way, bags, sum: $('sum').textContent };
  };
  if ($('calc-form')) {
    $('calc-form').addEventListener('input', calc);
    $('calc-form').addEventListener('submit', e => e.preventDefault());
    calc();
    $('to-order').addEventListener('click', () => {
      if (!last) return $('qty').focus();
      $('o-mat').value = last.id; $('o-qty').value = last.q; $('o-unit').value = last.u;
      const way = { near: 'доставка до 15 км', far: 'доставка дальше 15 км', self: 'самовывоз' }[last.way];
      const note = `Расчёт с сайта: ${last.sum}, ${way}${last.bags ? `, биг-бэги: ${last.bags}` : ''}.`;
      const rest = $('o-note').value.replace(/^Расчёт с сайта:.*(\n|$)/, '');
      $('o-note').value = note + '\n' + rest;
      go('zayavka'); $('o-name').focus({ preventScroll: true });
    });
  }
  const setCalc = (id, q, u) => {
    $('mat').value = id;
    if (q) $('qty').value = q;
    if (u) $(u === 'm3' ? 'u-m3' : 'u-t').checked = true;
    calc(); go('kalkulyator');
  };
  $('pick-form')?.addEventListener('submit', e => { e.preventDefault(); setCalc($('p-mat').value, $('p-qty').value, $('p-unit').value); });
  document.addEventListener('click', e => { const b = e.target.closest('[data-calc]'); if (b) setCalc(b.dataset.calc); });

  // фильтр прайса
  const tabs = $('tabs');
  tabs?.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    tabs.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b));
    document.querySelectorAll('.price tbody tr').forEach(r => { r.hidden = !!b.dataset.c && r.dataset.c !== b.dataset.c; });
  });

  // заявка: на боевом сайте уходит в send.php, иначе показываем готовый текст
  const f = $('order');
  if (f) {
    const live = false; // обработчик заявок на сервере пока не подключён
    const text = () => {
      const sel = i => $(i).selectedOptions[0].textContent;
      return [`Имя: ${$('o-name').value.trim()}`, `Телефон: ${$('o-tel').value.trim()}`, `Заказчик: ${sel('o-type')}`,
        `Материал: ${sel('o-mat')}`, $('o-qty').value.trim() && `Количество: ${$('o-qty').value.trim()} ${sel('o-unit')}`,
        $('o-addr').value.trim() && `Адрес: ${$('o-addr').value.trim()}`, $('o-note').value.trim() && `Комментарий: ${$('o-note').value.trim()}`].filter(Boolean).join('\n');
    };
    const show = (sent, t) => {
      $('done').hidden = false;
      $('done-h').textContent = sent ? 'Заявка отправлена. Перезвоним в рабочее время.' : 'Заявка готова, осталось её отправить: письмом или сообщением в MAX.';
      $('done-text').textContent = t; $('done-act').hidden = sent;
      $('done-mail').href = 'mailto:Magistral-2025@mail.ru?subject=' + encodeURIComponent('Заявка с сайта') + '&body=' + encodeURIComponent(t);
      $('done').focus();
    };
    const mark = (id, msg) => { $(id).setAttribute('aria-invalid', !!msg); $(id + '-err').textContent = msg; return !msg; };
    f.addEventListener('submit', async e => {
      e.preventDefault();
      const a = mark('o-name', $('o-name').value.trim() ? '' : 'Укажите имя');
      const b = mark('o-tel', $('o-tel').value.replace(/\D/g, '').length >= 6 ? '' : 'Укажите телефон, чтобы мы перезвонили');
      const c = mark('o-ok', $('o-ok').checked ? '' : 'Нужно согласие на обработку данных');
      if (!(a && b && c)) return f.querySelector('[aria-invalid=true]').focus();
      const t = text(); let sent = false;
      if (live) {
        $('o-send').disabled = true;
        try {
          const r = await fetch('/send.php', { method: 'POST', body: new URLSearchParams({ text: t, site: $('o-site').value, consent: '1' }) });
          sent = r.ok && (await r.json()).ok === true;
        } catch { sent = false; }
        $('o-send').disabled = false;
      }
      if (sent) f.reset();
      show(sent, t);
    });
    $('done-copy').addEventListener('click', async e => {
      try { await navigator.clipboard.writeText($('done-text').textContent); e.target.textContent = 'Скопировано'; }
      catch { getSelection().selectAllChildren($('done-text')); e.target.textContent = 'Текст выделен, скопируйте его'; }
    });
  }

  // предпросмотр: введённое не теряется при обновлении страницы
  const hot = window.claude?.hot;
  if (hot?.snapshot) {
    const els = () => [...document.querySelectorAll('input[id],select[id],textarea[id]')];
    hot.snapshot(() => Object.fromEntries(els().map(e => [e.id, /checkbox|radio/.test(e.type) ? e.checked : e.value])));
    hot.ready?.(d => { if (!d) return; els().forEach(e => { if (e.id in d) /checkbox|radio/.test(e.type) ? e.checked = d[e.id] : e.value = d[e.id]; }); $('calc-form') && calc(); });
  }
}
