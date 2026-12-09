// Minimal Nostr relay used only by the end-to-end tests (no signature checks, memory only).
// Supports EVENT / REQ / CLOSE with `kinds`, `since` and `#x` tag filters – enough for Trystero.
import { WebSocketServer } from 'ws';

const port = Number(process.env.PORT ?? 7777);
const wss = new WebSocketServer({ host: '127.0.0.1', port });
const recent = []; // last events, replayed to new subscriptions
const subs = new Map(); // socket -> Map(subId -> filters)

const matches = (ev, f) =>
  (!f.kinds || f.kinds.includes(ev.kind)) &&
  (!f.since || ev.created_at >= f.since) &&
  (!f['#x'] || ev.tags.some((t) => t[0] === 'x' && f['#x'].includes(t[1])));

wss.on('connection', (ws) => {
  subs.set(ws, new Map());
  ws.on('message', (raw) => {
    let msg;
    try {
      msg = JSON.parse(String(raw));
    } catch {
      return;
    }
    const [type, a, ...rest] = msg;
    if (type === 'EVENT') {
      ws.send(JSON.stringify(['OK', a.id, true, '']));
      recent.push(a);
      if (recent.length > 500) recent.shift();
      for (const [sock, m] of subs) for (const [subId, filters] of m) if (filters.some((f) => matches(a, f))) sock.send(JSON.stringify(['EVENT', subId, a]));
    } else if (type === 'REQ') {
      subs.get(ws).set(a, rest);
      for (const ev of recent) if (rest.some((f) => matches(ev, f))) ws.send(JSON.stringify(['EVENT', a, ev]));
      ws.send(JSON.stringify(['EOSE', a]));
    } else if (type === 'CLOSE') {
      subs.get(ws).delete(a);
    }
  });
  ws.on('close', () => subs.delete(ws));
});
console.log(`[test-nostr-relay] listening on ws://127.0.0.1:${port}`);
