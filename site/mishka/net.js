/* Совместная игра вне Claude: на сайте и в приложении.
   Игроки находят друг друга по коду через канал Supabase Realtime, а сама гонка идёт напрямую между телефонами (WebRTC).
   Если напрямую соединиться не вышло, состояние идёт через тот же канал, но редко: у бесплатного тарифа 100 сообщений в секунду.
   Ключ ниже публичный (anon), он уже открыт на других страницах. В базу ничего не пишется. */
(() => {
  if (window.claude?.use) return;
  const KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJvcW1lamNsaWJ5eWpsbnhzaHp1Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODYxMzQ5OTcsImV4cCI6MjEwMTcxMDk5N30.Y4FhKvSa8b515buVumv3UTzX6mLti1aEmbrL38Jnvuc', WS = 'wss://roqmejclibyyjlnxshzu.supabase.co/realtime/v1/websocket?vsn=1.0.0&apikey=' + KEY;
  const ICE = { iceServers: [{ urls: ['stun:stun.l.google.com:19302', 'stun:stun.cloudflare.com:3478'] }] };
  const SLOW = 230, LIMIT = 6000, SILENT = 12000, now = () => performance.now();
  const rid = () => Array.from(crypto.getRandomValues(new Uint8Array(6)), b => b.toString(16).padStart(2, '0')).join('');
  let total = 0; // сообщений через канал за это посещение

  async function join(name) {
    const me = rid(), topic = 'realtime:mishka-' + name, peers = new Map(), subs = new Set();
    let ws = null, ref = 0, joined = false, closed = false, fails = 0, state = null, stateAt = 0, q = 0, sig = '', lastCast = -1e9, lastDirect = 0, pend = 0, pendAt = 0, beats = 0, timer = 0, again = 0;
    const raw = (event, payload, tp = topic) => { if (ws?.readyState === 1) ws.send(JSON.stringify({ topic: tp, event, payload, ref: String(++ref), join_ref: '1' })); };
    const cast = m => { if (!joined) return; total++; raw('broadcast', { type: 'broadcast', event: 'm', payload: { ...m, f: me } }); };
    const open = p => p.dc?.readyState === 'open', relay = () => [...peers.values()].some(p => !open(p));
    const tell = () => { for (const s of [...subs]) try { s.on({}); } catch (e) { console.error(e); } };
    const castState = () => { lastCast = now(); if (state) cast({ k: 's', q, v: state }); };
    const direct = () => { if (!state) return; const t = JSON.stringify({ k: 's', q, v: state }); lastDirect = now(); for (const p of peers.values()) if (open(p) && p.dc.bufferedAmount < 40000) try { p.dc.send(t); } catch { /* закрылся */ } };
    /* через общий канал: важное сразу, координаты не чаще четырёх раз в секунду */
    const flush = hot => { if (closed || !relay()) return; const at = Math.max(now(), lastCast + (total > LIMIT ? 1000 : hot ? 70 : SLOW)); if (pend && pendAt <= at) return; clearTimeout(pend); pendAt = at; pend = setTimeout(() => { pend = 0; if (!closed && relay()) castState(); }, at - now()); };
    const drop = id => { const p = peers.get(id); if (!p) return; peers.delete(id); try { p.pc?.close(); } catch { /* уже закрыт */ } tell(); };

    const gathered = pc => new Promise(ok => { if (pc.iceGatheringState === 'complete') return ok(); const t = setTimeout(ok, 1800); pc.addEventListener('icegatheringstatechange', () => { if (pc.iceGatheringState === 'complete') { clearTimeout(t); ok(); } }); });
    function wire(p, dc) { dc.onopen = () => { p.dc = dc; direct(); }; dc.onclose = () => { if (p.dc === dc) { p.dc = null; flush(true); } }; dc.onmessage = e => { if (typeof e.data !== 'string' || e.data.length > 4096) return; let m; try { m = JSON.parse(e.data); } catch { return; } take({ ...m, f: p.id }); }; }
    function fresh(p) { try { p.pc?.close(); } catch { /* уже закрыт */ } p.dc = null; const pc = p.pc = new RTCPeerConnection(ICE); pc.ondatachannel = e => wire(p, e.channel); pc.onconnectionstatechange = () => { if (p.pc === pc && pc.connectionState === 'failed') { p.dc = null; flush(true); } }; return pc; }
    async function dial(p) { if (!window.RTCPeerConnection || closed) return; p.tries++; p.dialAt = now(); try { const pc = fresh(p); wire(p, pc.createDataChannel('s', { ordered: false, maxRetransmits: 0 })); await pc.setLocalDescription(); await gathered(pc); if (p.pc === pc && !closed) cast({ k: 'sig', t: p.id, d: { o: pc.localDescription.sdp } }); } catch { /* останется запасной путь */ } }
    async function signal(p, d) { if (!window.RTCPeerConnection || !d) return; try { if (typeof d.o === 'string') { const pc = fresh(p); await pc.setRemoteDescription({ type: 'offer', sdp: d.o }); await pc.setLocalDescription(); await gathered(pc); if (p.pc === pc && !closed) cast({ k: 'sig', t: p.id, d: { a: pc.localDescription.sdp } }); } else if (typeof d.a === 'string' && p.pc?.signalingState === 'have-local-offer') await p.pc.setRemoteDescription({ type: 'answer', sdp: d.a }); } catch { /* останется запасной путь */ } }

    function take(m) {
      if (closed || !m || typeof m.f !== 'string' || m.f === me || m.f.length > 24) return;
      if (m.k === 'bye') return drop(m.f);
      if (m.k === 'sig' && m.t !== me) return;
      let p = peers.get(m.f);
      if (!p) { if (peers.size > 6) return; p = { id: m.f, seen: 0, q: -1, v: null, at: 0, pc: null, dc: null, tries: 0, dialAt: -1e9 }; peers.set(p.id, p); if (m.k !== 'hi') flush(true); if (me < p.id) dial(p); }
      p.seen = now();
      if (m.k === 'hi') { castState(); if (me < p.id && !open(p) && now() - p.dialAt > 4000) { p.tries = 0; dial(p); } }
      if (m.k === 'sig') signal(p, m.d);
      if (m.v && typeof m.v === 'object' && Number.isInteger(m.q) && m.q > p.q) { p.q = m.q; p.v = m.v; p.at = now(); tell(); }
    }

    const connect = () => new Promise((ok, no) => {
      const w = ws = new WebSocket(WS), t = setTimeout(() => { no(new Error('timeout')); w.close(); }, 11000);
      w.onopen = () => raw('phx_join', { config: { broadcast: { self: false, ack: false }, presence: { key: '', enabled: false }, postgres_changes: [], private: false } });
      w.onmessage = e => { if (w !== ws) return; let m; try { m = JSON.parse(e.data); } catch { return; } if (m.topic !== topic) return;
        if (m.event === 'broadcast') return take(m.payload?.payload);
        if (m.event === 'phx_reply' && !joined) { if (m.payload?.status !== 'ok') { clearTimeout(t); no(new Error('refused')); return w.close(); } clearTimeout(t); joined = true; fails = 0; cast({ k: 'hi', q, v: state }); ok(); }
        else if (m.event === 'phx_error' || m.event === 'phx_close' || m.event === 'system' && m.payload?.status === 'error') w.close(); };
      w.onclose = () => { clearTimeout(t); no(new Error('closed')); if (w !== ws || closed) return; const was = joined; joined = false; if (was || fails) retry(); };
    });
    /* связь оборвалась: пробуем вернуться, а прямые соединения тем временем живут */
    const retry = () => { clearTimeout(again); if (closed) return; if (++fails > 6 && ![...peers.values()].some(open)) { const L = [...subs]; leave(); for (const s of L) s.lost?.(); return; } again = setTimeout(() => connect().catch(() => { /* onclose повторит */ }), Math.min(8000, 700 * fails)); };
    const wake = () => { if (document.hidden || closed) return; if (ws?.readyState > 1) { fails = 1; clearTimeout(again); connect().catch(() => { /* onclose повторит */ }); } else if (joined) cast({ k: 'hi', q, v: state }); };
    const bye = () => { const t = JSON.stringify({ k: 'bye' }); for (const p of peers.values()) if (open(p)) try { p.dc.send(t); } catch { /* закрылся */ } cast({ k: 'bye' }); };
    async function leave() { if (closed) return; bye(); closed = true; clearInterval(timer); clearTimeout(pend); clearTimeout(again); document.removeEventListener('visibilitychange', wake); removeEventListener('pagehide', bye); const w = ws; setTimeout(() => { for (const p of peers.values()) try { p.pc?.close(); } catch { /* уже закрыт */ } peers.clear(); w?.close(); }, 250); }

    await connect();
    timer = setInterval(() => { const t = now(); if (++beats % 25 === 0) raw('heartbeat', {}, 'phoenix');
      if (!document.hidden) for (const p of [...peers.values()]) { if (t - p.seen > SILENT) drop(p.id); else if (me < p.id && !open(p) && p.tries < 3 && t - p.dialAt > 9000) dial(p); }
      if (t - lastDirect > 900) direct(); if (relay() && t - lastCast > 2500) castState(); }, 1000);
    document.addEventListener('visibilitychange', wake); addEventListener('pagehide', bye);

    return {
      peers: () => { const L = state ? [{ peer: me, sameTab: true, kind: 'viewer', updatedAt: stateAt, presence: state }] : []; for (const p of peers.values()) if (p.v) L.push({ peer: p.id, sameTab: false, kind: 'viewer', updatedAt: p.at, presence: p.v }); return L; },
      presence: async v => { state = v; stateAt = now(); q++; const { p, ft, os, ...rest } = v, s = JSON.stringify(rest), hot = s !== sig; sig = s; direct(); flush(hot); if (hot) tell(); },
      onPeers: (on, lost) => { const s = { on, lost }; subs.add(s); return () => subs.delete(s); },
      leave, info: () => ({ me, total, direct: [...peers.values()].filter(open).length, peers: peers.size })
    };
  }
  window.spuskNet = { join, site: 'https://app.scanbusiness.info/mishka/' };
})();
