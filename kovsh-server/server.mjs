// Самостоятельный сервер «Большого Ковша»: раздаёт сайт, выполняет функции базы и принимает фото.
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import crypto from 'node:crypto'; import pg from 'pg';
const E = process.env, SITE = path.resolve(E.SITE_DIR || '../site/kovsh'), MEDIA = path.resolve(E.MEDIA_DIR || './media'), PORT = +(E.PORT || 8080);
const db = new pg.Pool({ connectionString: E.DATABASE_URL }); fs.mkdirSync(MEDIA, { recursive: true });
// разрешённые функции и порядок их параметров
const FN = { kovsh_public: [], kovsh_order: ['p_row:jsonb'], kovsh_admin_data: ['p_token'], kovsh_group_save: ['p_token', 'p_row:jsonb'], kovsh_product_save: ['p_token', 'p_row:jsonb'], kovsh_reorder: ['p_token', 'p_what', 'p_ids:text[]'], kovsh_product_trash: ['p_token', 'p_id', 'p_restore:boolean'], kovsh_group_trash: ['p_token', 'p_id', 'p_restore:boolean', 'p_move_to'], kovsh_order_status: ['p_token', 'p_id:bigint', 'p_status', 'p_note'], kovsh_order_delete: ['p_token', 'p_id:bigint'] };
const T = { html: 'text/html; charset=utf-8', js: 'text/javascript; charset=utf-8', css: 'text/css; charset=utf-8', json: 'application/json; charset=utf-8', svg: 'image/svg+xml', webp: 'image/webp', jpg: 'image/jpeg', png: 'image/png' };
const read = (q, max) => new Promise((ok, no) => { const a = []; let n = 0; q.on('data', c => { n += c.length; if (n > max) { no(Object.assign(Error('Файл слишком большой'), { code: 413 })); q.destroy(); } else a.push(c); }); q.on('end', () => ok(Buffer.concat(a))); q.on('error', no); });
const send = (r, s, b) => { r.writeHead(s, { 'content-type': T.json, 'cache-control': 'no-store' }); r.end(JSON.stringify(b ?? null)); };
const kind = b => b.subarray(0, 3).equals(Buffer.from([255, 216, 255])) ? 'jpg' : b.subarray(0, 4).equals(Buffer.from([137, 80, 78, 71])) ? 'png' : b.toString('latin1', 0, 4) === 'RIFF' && b.toString('latin1', 8, 12) === 'WEBP' ? 'webp' : null;
const file = (r, root, rel, age) => { const f = path.resolve(root, '.' + path.posix.normalize('/' + rel)); if (f !== root && !f.startsWith(root + path.sep)) return send(r, 403, { message: 'forbidden' }); let p = f; try { if (fs.statSync(p).isDirectory()) p = path.join(p, 'index.html'); fs.accessSync(p); } catch { r.writeHead(404); return r.end('Не найдено'); } r.writeHead(200, { 'content-type': T[path.extname(p).slice(1)] || 'application/octet-stream', 'cache-control': age, 'x-content-type-options': 'nosniff' }); fs.createReadStream(p).pipe(r); };
http.createServer(async (q, r) => {
  try {
    const p = decodeURIComponent(new URL(q.url, 'http://x').pathname);
    if (p.startsWith('/api/rpc/') && q.method === 'POST') {
      const n = p.slice(9), A = Object.hasOwn(FN, n) && FN[n]; if (!A) return send(r, 404, { message: 'нет такой функции' });
      const b = JSON.parse((await read(q, 1e6)).toString() || '{}'), v = [], s = []; for (const a of A) { const [k, t = 'text'] = a.split(':'); if (b[k] === undefined) continue; v.push(t === 'jsonb' ? JSON.stringify(b[k]) : b[k]); s.push(`${k}=>$${v.length}::${t}`); }
      try { return send(r, 200, (await db.query(`select ${n}(${s}) x`, v)).rows[0].x); } catch (e) { if (e.code === 'P0001' || e.code === '42501') return send(r, 400, { message: e.message }); console.error(n, e.message); return send(r, 400, { message: 'Проверьте заполнение полей' }); }
    }
    if (p === '/api/upload' && q.method === 'POST') {
      if (!(await db.query('select kovsh_is_admin($1) x', [q.headers['x-kovsh-key'] || ''])).rows[0].x) return send(r, 403, { message: 'forbidden' });
      const b = await read(q, 8 * 1024 * 1024), e = kind(b); if (!e) return send(r, 415, { message: 'Только JPG, PNG или WebP' });
      const f = `${new Date().toISOString().slice(0, 10)}-${crypto.randomUUID()}.${e}`; await fs.promises.writeFile(path.join(MEDIA, f), b); return send(r, 200, { path: 'media/' + f });
    }
    if (q.method !== 'GET' && q.method !== 'HEAD') return send(r, 405, { message: 'method' });
    if (p.startsWith('/media/')) return file(r, MEDIA, p.slice(7), 'public,max-age=31536000,immutable');
    if (p === '/config.js') { r.writeHead(200, { 'content-type': T.js, 'cache-control': 'no-cache' }); return r.end("// собственный сервер\nexport default { rpc: '/api/rpc/', upload: '/api/upload', media: '/', headers: {} };\n"); }
    file(r, SITE, p, /\.(webp|svg)$/.test(p) ? 'public,max-age=86400' : 'no-cache');
  } catch (e) { if (!r.headersSent) send(r, e.code === 413 ? 413 : 400, { message: e.code === 413 ? e.message : 'Ошибка запроса' }); }
}).listen(PORT, () => console.log('Большой Ковш: http://localhost:' + PORT));
