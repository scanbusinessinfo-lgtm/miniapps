// Быстрая загрузка: снял, выбрал группу, выложил. Черновик и очередь лежат в телефоне (IndexedDB) и уходят, когда есть связь
const open = () => new Promise((ok, no) => { const r = indexedDB.open('kovsh', 1); r.onupgradeneeded = () => r.result.createObjectStore('q', { keyPath: 'id' }); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
const tx = async (m, f) => { const d = await open(); try { return await new Promise((ok, no) => { const t = d.transaction('q', m), r = f(t.objectStore('q')); t.oncomplete = () => ok(r?.result); t.onerror = t.onabort = () => no(t.error); }); } finally { d.close(); } };
const put = x => tx('readwrite', s => s.put(x)), del = id => tx('readwrite', s => s.delete(id)), every = () => tx('readonly', s => s.getAll());
export function quick({ rpc, upload, shrink, esc, img, toast, groups, refresh, edit, find }) {
  const empty = g => ({ id: 'draft', photos: [], group: g || '', newgroup: '', kind: 'tech', title: '', price: '', unit: '', note: '', live: true });
  let d = empty(), Q = [], root = null, busy = 0, run = 0, urls = [];
  const $ = s => root?.querySelector(s), url = b => { const u = URL.createObjectURL(b); urls.push(u); return u; };
  const ready = every().then(L => { Q = L.filter(x => x.id !== 'draft').sort((a, b) => a.id - b.id); d = L.find(x => x.id === 'draft') || d; if (root) view(); flush(); }).catch(() => { });
  let tm; const keep = () => { clearTimeout(tm); tm = setTimeout(() => put(d).catch(() => { }), 250); };
  function view() {
    urls.forEach(URL.revokeObjectURL); urls = []; const G = groups(); if (d.group !== '+' && !G.some(g => g.id === d.group)) d.group = '';
    root.innerHTML = `<div class="qk"><section class="qb"><h2><i>1</i>Фото</h2><div class="cam"><label class="b p big"><input type="file" accept="image/*" capture="environment" data-f hidden>Сфотографировать</label><label class="b big"><input type="file" accept="image/*" multiple data-f hidden>Из галереи</label></div><div class="ims" id="qi"></div></section>
    <section class="qb"><h2><i>2</i>Группа</h2><div class="qg" role="radiogroup" aria-label="Группа товара">${G.map(g => `<label><input type="radio" name="qg" value="${esc(g.id)}" ${g.id === d.group ? 'checked' : ''}><img src="${esc(img(g.image))}" alt="" loading="lazy"><span>${esc(g.name)}</span></label>`).join('')}<label class="nw"><input type="radio" name="qg" value="+" ${d.group === '+' ? 'checked' : ''}><span>Новая группа</span></label></div><div class="f" id="qn" ${d.group === '+' ? '' : 'hidden'}><label class="h">Название группы<input name="newgroup" maxlength="80" autocomplete="off"></label><label class="h">Где показывать<select name="kind"><option value="tech">Техника</option><option value="mat">Стройматериалы</option></select></label></div></section>
    <section class="qb"><h2><i>3</i>О товаре</h2><div class="f"><label>Название<input name="title" maxlength="160" autocomplete="off" placeholder="Например: экскаватор Sany, 6 тонн"></label><label class="h">Цена, ₽<small>Можно оставить пустой</small><input name="price" inputmode="decimal" autocomplete="off"></label><label class="h">За что цена<small>Например, за лист</small><input name="unit" maxlength="40" list="un"></label><label>Что важно<small>Состояние, размеры, год. Удобно надиктовать с клавиатуры телефона</small><textarea name="note" rows="3"></textarea></label><label class="ck"><input type="checkbox" name="live"><span>Сразу показать на сайте<small>Снимите, если сначала хотите дополнить товар за компьютером</small></span></label></div>
    <button type="button" class="b p big" id="qs">Выложить товар</button></section><section class="qb" id="ql" aria-live="polite"></section></div>`;
    for (const k of ['newgroup', 'kind', 'title', 'price', 'unit', 'note']) $(`[name=${k}]`).value = d[k]; $('[name=live]').checked = d.live; pics(); list();
    root.firstChild.oninput = e => { const t = e.target; if (t.name === 'qg') { d.group = t.value; $('#qn').hidden = d.group !== '+'; if (d.group === '+') $('[name=newgroup]').focus(); } else if (t.name === 'live') d.live = t.checked; else if (t.name in d) d[t.name] = t.value; keep(); };
    root.firstChild.onchange = e => { if ('f' in e.target.dataset) { const L = [...e.target.files]; e.target.value = ''; shots(L); } };
    root.firstChild.onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.id === 'qs') return send(); if (b.dataset.rm) { d.photos.splice(+b.dataset.rm, 1); pics(); keep(); } if (b.dataset.first) { d.photos.unshift(d.photos.splice(+b.dataset.first, 1)[0]); pics(); keep(); } if (b.dataset.ed) { const id = b.dataset.ed, go = () => { const p = find(id); if (p) edit(p); return p; }; if (!go()) refresh().then(() => go() || toast('Товар уже удалён', 1)).catch(x => toast(x.message, 1)); } if (b.dataset.drop) { const x = Q.find(q => q.id == b.dataset.drop); if (x && !x.going && confirm('Убрать товар из очереди? Фото удалятся.')) { Q = Q.filter(q => q !== x); del(x.id); list(); } } if ('go' in b.dataset) flush(1); };
  }
  const pics = () => { if (!$('#qi')) return; $('#qi').innerHTML = d.photos.map((b, i) => `<div class="im"><img src="${url(b)}" alt="Фото ${i + 1}"><div>${i ? `<button type="button" data-first="${i}">Первым</button>` : '<button type="button" disabled>Обложка</button>'}<button type="button" data-rm="${i}">Убрать</button></div></div>`).join('') + (busy ? '<p class="hint">Готовим фото…</p>' : ''); };
  async function shots(L) { busy++; pics(); const own = d; for (const f of L) { try { own.photos.push(await shrink(f)); await put(own).catch(() => { }); } catch (e) { toast(e.message, 1); } pics(); } busy--; pics(); }
  const list = () => { if (!$('#ql')) return; const S = { wait: 'Ждёт связи, отправится само', going: 'Отправляем…', done: 'На сайте', hid: 'Сохранён, скрыт с сайта', bad: '' }; $('#ql').hidden = !Q.length; $('#ql').innerHTML = '<h2>Отправленные</h2>' + [...Q].reverse().map(x => `<div class="qr"><b>${esc(x.title)}</b><span class="${x.state === 'bad' ? 'e' : ''}">${esc(x.going ? S.going : x.state === 'bad' ? x.err : S[x.state])}</span>${x.pid ? `<button type="button" class="b" data-ed="${esc(x.pid)}">Дополнить</button>` : `<button type="button" class="b" data-drop="${x.id}" ${x.going ? 'disabled' : ''}>Убрать</button>`}</div>`).join('') + (Q.some(x => !x.pid) ? '<button type="button" class="b" data-go>Отправить сейчас</button>' : ''); };
  async function send() {
    if (busy) return toast('Подождите, фото ещё готовятся', 1); if (!d.photos.length) return toast('Сначала сделайте хотя бы одно фото', 1); if (!d.group) { $('.qg').scrollIntoView({ block: 'center' }); return toast('Выберите группу', 1); }
    if (d.group === '+' && !d.newgroup.trim()) { $('[name=newgroup]').focus(); return toast('Напишите название новой группы', 1); } if (!d.title.trim()) { $('[name=title]').focus(); return toast('Напишите название товара', 1); }
    const c = d.price.replace(/[\s\u00a0₽]/g, '').replace(',', '.'); if (c && !(/^\d{1,11}(\.\d{1,2})?$/.test(c) && +c > 0)) { $('[name=price]').focus(); return toast('Цена должна быть числом, например 2700000', 1); }
    clearTimeout(tm); const x = { ...d, id: Date.now(), price: c, title: d.title.trim(), paths: [], state: 'wait' }; try { await put(x); } catch { return toast('В телефоне нет места для фото. Освободите память и повторите.', 1); }
    Q.push(x); d = empty(d.group === '+' ? '' : d.group); await put(d).catch(() => { }); view(); scrollTo({ top: 0 }); toast('Товар в очереди, отправляем'); flush(1);
  }
  async function flush(force) {
    if (run) return; run = 1; let sent = 0, fresh = 0;
    try { for (const x of Q.filter(x => !x.pid && (force || x.state === 'wait'))) {
      x.going = 1; list();
      try {
        while (x.paths.length < x.photos.length) { x.paths.push(await upload(x.photos[x.paths.length])); await put({ ...x, going: 0 }); }
        // ответ мог потеряться по дороге: проверяем, не создан ли товар в прошлый раз
        let p = x.tried ? (await rpc('kovsh_admin_data')).products.find(p => p.images[0] === x.paths[0]) : null;
        if (!p) {
          if (x.group === '+') { const D = await rpc('kovsh_admin_data'), n = x.newgroup.trim(), g = D.groups.find(g => !g.deleted_at && g.name.toLowerCase() === n.toLowerCase()) || await rpc('kovsh_group_save', { p_row: { name: n, kind: x.kind, image: x.paths[0] } }); x.group = g.id; fresh = 1; }
          x.tried = 1; await put({ ...x, going: 0 }); p = await rpc('kovsh_product_save', { p_row: { group_id: x.group, title: x.title, price: x.price, unit: x.unit.trim(), description: x.note.trim(), images: x.paths, active: x.live, sku: '', excerpt: '', specs: '' } });
        }
        x.pid = p.id; x.state = x.live ? 'done' : 'hid'; x.photos = []; sent++; await put({ ...x, going: 0 });
      } catch (e) { const net = /нет связи|Нет связи/.test(e.message); x.state = net ? 'wait' : 'bad'; x.err = e.message; await put({ ...x, going: 0 }).catch(() => { }); if (net) { x.going = 0; list(); break; } }
      x.going = 0; list();
    } } finally { run = 0; }
    while (Q.length > 12 && Q[0].pid) del(Q.shift().id); if (sent) { await refresh().catch(() => { }); if (fresh && root) view(); toast(sent === 1 ? 'Товар выложен' : `Выложено товаров: ${sent}`); }
  }
  addEventListener('online', () => flush()); setInterval(() => navigator.onLine && Q.some(x => x.state === 'wait' && !x.pid) && flush(), 30000); document.addEventListener('visibilitychange', () => !document.hidden && flush());
  return { mount(el) { root = el; ready.then(() => root === el && view()); view(); }, leave() { root = null; }, waiting: () => Q.filter(x => !x.pid).length };
}
