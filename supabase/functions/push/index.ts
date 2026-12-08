// Supabase Edge Function "push": schickt Mitteilungen aufs Handy (Web Push).
// Geheimnisse nur in Supabase, nie ins Repository: als Secrets (VAPID_PRIVATE_KEY, VAPID_PUBLIC_KEY, CRON_SECRET)
// oder im Vault (lernplan_vapid_private, lernplan_vapid_public, lernplan_cron), gelesen über push_geheimnis().
// Aufrufe:
//  - aus der App nach dem Anlegen: { art: 'test' | 'material' | 'post' | 'comment', id }  (mit Anmeldung)
//    Die Funktion prüft selbst, dass der Eintrag existiert, gerade erst angelegt wurde und von der Person stammt.
//  - täglich per pg_cron: { art: 'erinnerung' } mit Header x-cron-secret
//  - Trigger bei neuem Konto: { art: 'konto', id } mit Header x-cron-secret (nur an Admins)
import { createClient } from 'npm:@supabase/supabase-js@2';
import webpush from 'npm:web-push@3.6.7';

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};
const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { ...CORS, 'Content-Type': 'application/json' } });

const SITE = Deno.env.get('SITE_URL') || 'https://xmondrenx.github.io/lernplan/';
const MON = ['Jan', 'Feb', 'März', 'Apr', 'Mai', 'Juni', 'Juli', 'Aug', 'Sep', 'Okt', 'Nov', 'Dez'];
const WD = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'];
const datum = (s: string) => { const [y, m, d] = s.split('-').map(Number); const x = new Date(Date.UTC(y, m - 1, d)); return `${WD[x.getUTCDay()]} ${d}. ${MON[m - 1]}`; };
const kurz = (s: string, n: number) => { const t = String(s || '').replace(/\s+/g, ' ').trim(); return t.length > n ? t.slice(0, n - 1) + '…' : t; };
const wienHeute = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Vienna' }).format(new Date());
const plusTage = (s: string, n: number) => { const [y, m, d] = s.split('-').map(Number); const x = new Date(Date.UTC(y, m - 1, d + n)); return x.toISOString().slice(0, 10); };

type Abo = { id: string; user_id: string; endpoint: string; p256dh: string; auth: string; arten: string[] };
type Nachricht = { title: string; body: string; url: string; tag: string };

const admin = () => createClient(Deno.env.get('SUPABASE_URL') || '', Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '', {
  auth: { persistSession: false, autoRefreshToken: false },
});

const cache: Record<string, string> = {};
async function geheim(db: ReturnType<typeof admin>, env: string, vault: string) {
  const e = Deno.env.get(env);
  if (e) return e;
  if (!(vault in cache)) { const { data } = await db.rpc('push_geheimnis', { n: vault }); cache[vault] = typeof data === 'string' ? data : ''; }
  return cache[vault];
}

// Nur einmal pro Ereignis senden (Tabelle push_log, Schlüssel eindeutig).
async function einmal(db: ReturnType<typeof admin>, schluessel: string) {
  const { error } = await db.from('push_log').insert({ schluessel });
  return !error;
}

async function senden(db: ReturnType<typeof admin>, abos: Abo[], n: Nachricht, fehler?: string[]) {
  const pub = await geheim(db, 'VAPID_PUBLIC_KEY', 'lernplan_vapid_public'), priv = await geheim(db, 'VAPID_PRIVATE_KEY', 'lernplan_vapid_private');
  if (!pub || !priv) return 0;
  // Apple lehnt ungültige Absender (z. B. .invalid-Adressen) ab, deshalb die Website-Adresse.
  webpush.setVapidDetails('https://xmondrenx.github.io', pub, priv);
  const payload = JSON.stringify({ ...n, url: SITE + n.url });
  let ok = 0;
  await Promise.all(abos.map(async (a) => {
    try {
      await webpush.sendNotification({ endpoint: a.endpoint, keys: { p256dh: a.p256dh, auth: a.auth } }, payload, { TTL: 60 * 60 * 24 });
      ok++;
    } catch (e) {
      const code = (e as { statusCode?: number }).statusCode;
      if (fehler) fehler.push(`${new URL(a.endpoint).host}: ${code || ''} ${String((e as { body?: string }).body || (e as Error).message || '').slice(0, 120)}`);
      if (code === 404 || code === 410) await db.from('push_abos').delete().eq('id', a.id); // Abo gibt es nicht mehr
    }
  }));
  return ok;
}

// Abos freigeschalteter Konten mit der gewünschten Art, ohne die auslösende Person.
async function abosFuer(db: ReturnType<typeof admin>, art: string, ohne: string | null, nur?: string[]) {
  const { data: profile } = await db.from('profiles').select('id').eq('approved', true);
  const ok = new Set((profile || []).map((p: { id: string }) => p.id));
  let q = db.from('push_abos').select('*').contains('arten', [art]);
  if (nur) q = q.in('user_id', nur.length ? nur : ['00000000-0000-0000-0000-000000000000']);
  const { data } = await q;
  return ((data || []) as Abo[]).filter((a) => ok.has(a.user_id) && a.user_id !== ohne);
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  if (req.method !== 'POST') return json(405, { fehler: 'Nur POST.' });
  let body: Record<string, unknown>;
  try { body = await req.json(); } catch { return json(400, { fehler: 'Ungültige Anfrage.' }); }
  const db = admin(), art = String(body.art || '');

  // Tägliche Erinnerung (pg_cron)
  if (art === 'erinnerung') {
    const cron = await geheim(db, 'CRON_SECRET', 'lernplan_cron');
    if (!cron || req.headers.get('x-cron-secret') !== cron) return json(401, { fehler: 'Nicht erlaubt.' });
    const heute = wienHeute(), morgen = plusTage(heute, 1), in3 = plusTage(heute, 3);
    const { data: tests } = await db.from('tests').select('id,subject,kind,title,date').in('date', [morgen, in3]);
    let n = 0;
    for (const t of tests || []) {
      if (!(await einmal(db, `erinnerung:${t.id}:${t.date}:${heute}`))) continue;
      const wann = t.date === morgen ? 'Morgen' : 'In 3 Tagen';
      n += await senden(db, await abosFuer(db, 'erinnerung', null), {
        title: `${wann}: ${t.subject} ${t.kind}`, body: `${kurz(t.title, 80)} · ${datum(t.date)}. Jetzt lernen!`, url: `#/test/${t.id}`, tag: `erinnerung-${t.id}`,
      });
    }
    return json(200, { gesendet: n });
  }

  // Neues Konto wartet auf Freischaltung (Datenbank-Trigger auf profiles): nur an Admins
  if (art === 'konto') {
    const cron = await geheim(db, 'CRON_SECRET', 'lernplan_cron');
    if (!cron || req.headers.get('x-cron-secret') !== cron) return json(401, { fehler: 'Nicht erlaubt.' });
    const kid = String(body.id || '');
    if (!/^[0-9a-f-]{36}$/.test(kid) || !(await einmal(db, `konto:${kid}`))) return json(200, { gesendet: 0 });
    const { data: p } = await db.from('profiles').select('username,display_name,approved').eq('id', kid).maybeSingle();
    if (!p || p.approved) return json(200, { gesendet: 0 });
    const { data: admins } = await db.from('profiles').select('id').eq('role', 'admin').eq('approved', true);
    const ids = (admins || []).map((x: { id: string }) => x.id);
    const { data: abos } = await db.from('push_abos').select('*').in('user_id', ids.length ? ids : ['00000000-0000-0000-0000-000000000000']);
    return json(200, { gesendet: await senden(db, (abos || []) as Abo[], {
      title: 'Neues Konto wartet', body: `${kurz(p.display_name || p.username, 60)} möchte in den Lernplan. Jetzt freischalten?`, url: '#/dashboard/konten', tag: `konto-${kid}`,
    }) });
  }

  // Aufrufe aus der App: Person prüfen
  const token = (req.headers.get('Authorization') || '').replace(/^Bearer\s+/i, '').trim();
  const { data: wer } = token ? await db.auth.getUser(token) : { data: null };
  const uid = wer?.user?.id;
  if (!uid) return json(401, { fehler: 'Bitte melde dich an.' });
  // Probe: Test-Mitteilung an die eigenen Geräte
  if (art === 'probe') {
    const { data: abos } = await db.from('push_abos').select('*').eq('user_id', uid);
    const f: string[] = [];
    const n = await senden(db, (abos || []) as Abo[], { title: 'Test', body: 'Mitteilungen funktionieren.', url: '#/einstellungen', tag: 'probe' }, f);
    return json(200, { gesendet: n, geraete: (abos || []).length, fehler: f });
  }
  const id = String(body.id || '');
  if (!/^[0-9a-f-]{36}$/.test(id)) return json(400, { fehler: 'Ungültige id.' });
  const frisch = (iso: string) => Date.now() - Date.parse(iso) < 10 * 60 * 1000;
  const name = async (u: string) => { const { data } = await db.from('profiles').select('username,display_name').eq('id', u).maybeSingle(); return data ? (data.display_name || data.username) : 'Jemand'; };

  if (art === 'test') {
    const { data: t } = await db.from('tests').select('*').eq('id', id).maybeSingle();
    if (!t || t.created_by !== uid || !frisch(t.created_at) || !(await einmal(db, `test:${id}`))) return json(200, { gesendet: 0 });
    return json(200, { gesendet: await senden(db, await abosFuer(db, 'tests', uid), {
      title: `Neuer ${t.kind}: ${t.subject}`, body: `${kurz(t.title, 80)} · ${datum(t.date)}`, url: `#/test/${id}`, tag: `test-${id}`,
    }) });
  }
  if (art === 'material') {
    const { data: m } = await db.from('materials').select('id,test_id,created_by,created_at').eq('id', id).maybeSingle();
    if (!m || m.created_by !== uid || !frisch(m.created_at)) return json(200, { gesendet: 0 });
    const stunde = new Date().toISOString().slice(0, 13);
    if (!(await einmal(db, `material:${m.test_id}:${stunde}`))) return json(200, { gesendet: 0 });
    const { data: t } = await db.from('tests').select('subject,title').eq('id', m.test_id).maybeSingle();
    if (!t) return json(200, { gesendet: 0 });
    return json(200, { gesendet: await senden(db, await abosFuer(db, 'tests', uid), {
      title: `Neues Lernmaterial: ${t.subject}`, body: kurz(t.title, 90), url: `#/test/${m.test_id}/themen`, tag: `material-${m.test_id}`,
    }) });
  }
  if (art === 'post') {
    const { data: p } = await db.from('posts').select('*').eq('id', id).maybeSingle();
    if (!p || p.author_id !== uid || !frisch(p.created_at) || !(await einmal(db, `post:${id}`))) return json(200, { gesendet: 0 });
    return json(200, { gesendet: await senden(db, await abosFuer(db, 'forum', uid), {
      title: `Neu im Forum: ${p.subject}`, body: `${await name(uid)}: ${kurz(p.title, 90)}`, url: `#/post/${id}`, tag: `post-${id}`,
    }) });
  }
  if (art === 'comment') {
    const { data: c } = await db.from('comments').select('*').eq('id', id).maybeSingle();
    if (!c || c.author_id !== uid || !frisch(c.created_at) || !(await einmal(db, `comment:${id}`))) return json(200, { gesendet: 0 });
    const { data: p } = await db.from('posts').select('author_id,title').eq('id', c.post_id).maybeSingle();
    const an = new Set<string>();
    if (p) an.add(p.author_id);
    if (c.parent_id) { const { data: pc } = await db.from('comments').select('author_id').eq('id', c.parent_id).maybeSingle(); if (pc) an.add(pc.author_id); }
    an.delete(uid);
    if (!an.size) return json(200, { gesendet: 0 });
    return json(200, { gesendet: await senden(db, await abosFuer(db, 'forum', uid, [...an]), {
      title: c.ki ? 'Die KI hat geantwortet' : `${await name(uid)} hat geantwortet`, body: kurz(c.body, 110), url: `#/post/${c.post_id}`, tag: `post-${c.post_id}`,
    }) });
  }
  return json(400, { fehler: 'Unbekannte Art.' });
});
