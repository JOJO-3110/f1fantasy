/* Mitteilungen "Du bist dran" für die F1 Fantasy Liga.
     GET                          -> öffentlicher Schlüssel für die Anmeldung
     POST {action:'subscribe'}    -> Gerät für einen Spieler anmelden
     POST {action:'unsubscribe'}  -> Gerät abmelden
     POST {action:'turn'}         -> dem Spieler am Zug Bescheid geben
   Die Funktion ist öffentlich (die App hat keine echten Logins). Deshalb bestimmt nie der Aufrufer,
   wer was bekommt: "turn" liest den Spielstand selbst und schickt pro Zug höchstens eine Mitteilung.
   Die Schlüssel erzeugt die Funktion beim ersten Aufruf und legt sie in push_meta ab. */
import webpush from 'npm:web-push@3.6.7';

const URL_ = Deno.env.get('SUPABASE_URL')!;
const KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const SITE = 'https://jojo-3110.github.io/f1fantasy/';
const MAX_DEVICES = 5;
const PUSH_HOSTS = [/^fcm\.googleapis\.com$/, /^updates\.push\.services\.mozilla\.com$/, /\.push\.apple\.com$/, /\.notify\.windows\.com$/];
const CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'content-type, apikey, authorization', 'Access-Control-Allow-Methods': 'GET, POST, OPTIONS' };

const json = (b: unknown, status = 200) => new Response(JSON.stringify(b), { status, headers: { ...CORS, 'Content-Type': 'application/json' } });

async function db(path: string, init: { method?: string; body?: unknown; prefer?: string } = {}) {
  const r = await fetch(`${URL_}/rest/v1/${path}`, {
    method: init.method || 'GET',
    headers: { apikey: KEY, Authorization: `Bearer ${KEY}`, 'Content-Type': 'application/json', Prefer: init.prefer || 'return=representation' },
    body: init.body === undefined ? undefined : JSON.stringify(init.body),
  });
  if (!r.ok) throw new Error(`Datenbank ${r.status}: ${(await r.text()).slice(0, 200)}`);
  const t = await r.text();
  return t ? JSON.parse(t) : [];
}

/* Legt einen Eintrag nur an, wenn es ihn noch nicht gibt. true = neu angelegt */
async function claim(key: string, value: unknown) {
  const rows = await db('push_meta?on_conflict=key', { method: 'POST', body: { key, value }, prefer: 'resolution=ignore-duplicates,return=representation' });
  return rows.length > 0;
}

async function vapid(): Promise<{ publicKey: string; privateKey: string }> {
  const read = async () => (await db('push_meta?key=eq.vapid&select=value'))[0]?.value;
  const have = await read();
  if (have) return have;
  await claim('vapid', webpush.generateVAPIDKeys());
  return await read();
}

const allowedEndpoint = (e: unknown) => {
  try { const u = new URL(String(e)); return u.protocol === 'https:' && !u.port && PUSH_HOSTS.some(h => h.test(u.hostname)); } catch { return false; }
};

async function turn() {
  const S = (await db('liga_state?key=eq.state&select=value'))[0]?.value;
  const d = S?.draft;
  if (S?.appPhase !== 'draft' || !d?.id || !Array.isArray(d.picks)) return { sent: 0 };
  const pick = d.picks[d.cur];
  if (!pick) return { sent: 0 };
  // Zwei Picks direkt hintereinander: eine Mitteilung reicht
  const prev = d.picks[d.cur - 1];
  if (prev && prev.pi === pick.pi) return { sent: 0 };
  if (!await claim(`sent:${d.id}:${d.cur}`, null)) return { sent: 0 };
  const subs = await db(`push_subs?player=eq.${Number(pick.pi)}&select=endpoint,sub`);
  if (!subs.length) return { sent: 0 };
  const keys = await vapid();
  const payload = JSON.stringify({ title: 'Du bist dran!', body: pick.ph === 1 ? 'Phase 1, Driver Swap: Such dir einen Tausch aus.' : 'Phase 2, Open Draft: Du hast 2 Picks.' });
  const res = await Promise.all(subs.map(async (s: { endpoint: string; sub: webpush.PushSubscription }) => {
    try {
      const q = webpush.generateRequestDetails(s.sub, payload, { vapidDetails: { subject: SITE, ...keys }, TTL: 12 * 3600, urgency: 'high' });
      const r = await fetch(q.endpoint, { method: 'POST', headers: q.headers as Record<string, string>, body: q.body });
      await r.body?.cancel();
      if (r.status === 404 || r.status === 410) await db(`push_subs?endpoint=eq.${encodeURIComponent(s.endpoint)}`, { method: 'DELETE' });
      if (!r.ok) console.error('Versand fehlgeschlagen', r.status);
      return r.ok;
    } catch (e) { console.error('Versand fehlgeschlagen', (e as Error).message); return false; }
  }));
  return { sent: res.filter(Boolean).length };
}

Deno.serve(async req => {
  if (req.method === 'OPTIONS') return new Response(null, { headers: CORS });
  try {
    if (req.method === 'GET') return json({ key: (await vapid()).publicKey });
    if (req.method !== 'POST') return json({ error: 'Nicht erlaubt' }, 405);
    const raw = await req.text();
    if (raw.length > 4000) return json({ error: 'Zu groß' }, 413);
    let b;
    try { b = JSON.parse(raw); } catch { return json({ error: 'Ungültig' }, 400); }
    if (b?.action === 'turn') return json(await turn());
    if (b?.action === 'unsubscribe') {
      if (typeof b.endpoint !== 'string') return json({ error: 'Ungültig' }, 400);
      await db(`push_subs?endpoint=eq.${encodeURIComponent(b.endpoint)}`, { method: 'DELETE' });
      return json({ ok: true });
    }
    if (b?.action === 'subscribe') {
      const k = b.sub?.keys;
      if (!Number.isInteger(b.player) || b.player < 0 || b.player > 7 || !allowedEndpoint(b.sub?.endpoint) || typeof k?.p256dh !== 'string' || typeof k?.auth !== 'string') return json({ error: 'Ungültig' }, 400);
      const sub = { endpoint: b.sub.endpoint, keys: { p256dh: k.p256dh, auth: k.auth } };
      await db('push_subs?on_conflict=endpoint', { method: 'POST', body: { endpoint: sub.endpoint, player: b.player, sub, created_at: new Date().toISOString() }, prefer: 'resolution=merge-duplicates' });
      const all = await db(`push_subs?player=eq.${b.player}&select=endpoint&order=created_at.desc`);
      for (const o of all.slice(MAX_DEVICES)) await db(`push_subs?endpoint=eq.${encodeURIComponent(o.endpoint)}`, { method: 'DELETE' });
      return json({ ok: true });
    }
    return json({ error: 'Ungültig' }, 400);
  } catch (e) {
    console.error((e as Error).message);
    return json({ error: 'Serverfehler' }, 500);
  }
});
