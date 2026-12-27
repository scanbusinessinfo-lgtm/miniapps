// Команды: init — создать таблицы; key [имя] — новый ключ админки; import <файл.json> — перенести данные и фото из выгрузки админки
import fs from 'node:fs'; import path from 'node:path'; import crypto from 'node:crypto'; import pg from 'pg';
const E = process.env, [, , cmd, arg] = process.argv, MEDIA = path.resolve(E.MEDIA_DIR || './media'), c = new pg.Client({ connectionString: E.DATABASE_URL }); await c.connect();
if (cmd === 'init') { await c.query(fs.readFileSync(new URL('./sql/001_schema.sql', import.meta.url), 'utf8')); console.log('Таблицы готовы'); }
else if (cmd === 'key') { const k = crypto.randomBytes(24).toString('base64url'); await c.query('insert into kovsh_keys(hash,label) values($1,$2)', [crypto.createHash('sha256').update(k).digest('hex'), arg || '']); console.log(`Ссылка для входа: /admin/index.html#${k}`); }
else if (cmd === 'import') {
  const d = JSON.parse(fs.readFileSync(arg, 'utf8')); fs.mkdirSync(MEDIA, { recursive: true });
  const F = [...new Set([...d.groups.map(g => g.image), ...d.products.flatMap(p => p.images)].filter(x => x.startsWith('media/')))]; let n = 0;
  for (const f of F) { const to = path.join(MEDIA, path.basename(f)); if (!fs.existsSync(to)) { const r = await fetch(d.media + f); if (!r.ok) throw Error('Не скачалось фото ' + f); fs.writeFileSync(to, Buffer.from(await r.arrayBuffer())); } n++; }
  await c.query('begin'); // повторный запуск обновляет те же записи
  for (const [t, rows] of [['kovsh_groups', d.groups], ['kovsh_products', d.products], ['kovsh_orders', d.orders]]) { if (!rows.length) continue; const K = Object.keys(rows[0]), up = K.filter(k => k !== 'id').map(k => `${k}=excluded.${k}`);
    await c.query(`insert into ${t}(${K}) overriding system value select ${K} from jsonb_populate_recordset(null::${t},$1) on conflict(id) do update set ${up}`, [JSON.stringify(rows)]); }
  await c.query("select setval(pg_get_serial_sequence('kovsh_orders','id'),(select coalesce(max(id),0)+1 from kovsh_orders),false)"); await c.query('commit');
  console.log(`Перенесено: групп ${d.groups.length}, товаров ${d.products.length}, заявок ${d.orders.length}, фото ${n}`);
} else console.log('init | key [имя] | import <файл.json>');
await c.end();
