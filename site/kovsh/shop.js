// Общее для сайта, каталога и админки: связь с базой, картинки, цены, корзина
import C from './config.js';
const ROOT = new URL('.', import.meta.url).href;
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
export const img = p => !p ? ROOT + 'img/none.svg' : p.startsWith('media/') ? new URL(C.media + p, location.href).href : ROOT + p;
export const media = () => new URL(C.media, location.href).href;
export const rub = n => Number(n).toLocaleString('ru-RU', { maximumFractionDigits: 2 }) + ' ₽';
export const price = p => p.price ? rub(p.price) + (p.unit ? ' ' + p.unit : '') : 'Цена по запросу';
export async function rpc(fn, a = {}) {
  let r, j; try { r = await fetch(C.rpc + fn, { method: 'POST', headers: { ...C.headers, 'Content-Type': 'application/json' }, body: JSON.stringify(a), signal: AbortSignal.timeout(20000) }); const t = await r.text(); j = t ? JSON.parse(t) : null; } catch { throw Error('Нет связи с базой. Проверьте интернет и повторите.'); }
  if (!r.ok) throw Error(j?.message === 'forbidden' ? 'Ключ неверный или устарел. Откройте админку по полной ссылке.' : j?.message || 'Ошибка ' + r.status); return j;
}
export async function upload(blob, key) { let r, j; try { r = await fetch(C.upload, { method: 'POST', headers: { ...C.headers, 'x-kovsh-key': key, 'Content-Type': blob.type }, body: blob }); j = await r.json(); } catch { throw Error('Фото не загрузилось: нет связи.'); } if (!r.ok) throw Error(j?.message || 'Фото не загрузилось'); return j.path; }
// база не ответила за 6 секунд: показываем сохранённую копию каталога
const copy = async () => ({ ...await (await fetch(ROOT + 'catalog.json')).json(), offline: true });
export const load = () => { const db = rpc('kovsh_public'); return Promise.race([db, new Promise((r, no) => setTimeout(no, 6000))]).catch(() => copy().catch(() => db)); };
export const specs = s => s.split('\n').map(l => l.trim()).filter(Boolean).map(l => { const i = l.indexOf(':'); return i < 0 ? ['', l] : [l.slice(0, i).trim(), l.slice(i + 1).trim()]; });
const K = 'kovsh_cart'; let mem = {}; try { mem = JSON.parse(localStorage.getItem(K)) || {}; } catch { }
export const cart = { all: () => mem, set(id, n) { if (n > 0) mem[id] = Math.min(n, 1e6); else delete mem[id]; try { localStorage.setItem(K, JSON.stringify(mem)); } catch { } dispatchEvent(new Event('cart')); }, clear() { mem = {}; try { localStorage.removeItem(K); } catch { } dispatchEvent(new Event('cart')); } };
addEventListener('storage', e => { if (e.key === K) { try { mem = JSON.parse(e.newValue) || {}; } catch { mem = {}; } dispatchEvent(new Event('cart')); } });
