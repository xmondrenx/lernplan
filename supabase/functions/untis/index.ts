// Supabase Edge Function "untis": holt Tests, Schularbeiten und Hausaufgaben aus WebUntis und trägt sie als Tests ein.
// Zugangsdaten NUR im Vault ("lernplan_untis", JSON mit server, schule, benutzer, schluessel), gelesen über push_geheimnis().
// Aufruf: pg_cron mit x-cron-secret, oder ein Admin aus dem Dashboard ("Jetzt abrufen").
import { createClient } from 'npm:@supabase/supabase-js@2';

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-cron-secret',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};
const json = (s: number, b: unknown) => new Response(JSON.stringify(b), { status: s, headers: { ...CORS, 'Content-Type': 'application/json' } });

// ---------- Einmalcode (TOTP, 30 s, 6 Stellen, SHA-1) aus dem Untis-Schlüssel ----------
function base32(s: string): Uint8Array {
  const A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
  let bits = 0, val = 0;
  const out: number[] = [];
  for (const c of s.replace(/=+$/, '').toUpperCase()) {
    const i = A.indexOf(c);
    if (i < 0) continue;
    val = (val << 5) | i; bits += 5;
    if (bits >= 8) { out.push((val >>> (bits - 8)) & 255); bits -= 8; }
  }
  return new Uint8Array(out);
}
async function totp(secret: string, t = Date.now()): Promise<string> {
  const key = await crypto.subtle.importKey('raw', base32(secret), { name: 'HMAC', hash: 'SHA-1' }, false, ['sign']);
  const ctr = Math.floor(t / 30000), msg = new Uint8Array(8);
  new DataView(msg.buffer).setUint32(4, ctr >>> 0); new DataView(msg.buffer).setUint32(0, Math.floor(ctr / 2 ** 32));
  const h = new Uint8Array(await crypto.subtle.sign('HMAC', key, msg));
  const o = h[19] & 15;
  const n = ((h[o] & 127) << 24) | (h[o + 1] << 16) | (h[o + 2] << 8) | h[o + 3];
  return String(n % 1e6).padStart(6, '0');
}

type Cfg = { server: string; schule: string; benutzer: string; schluessel: string };
async function untis(cfg: Cfg, method: string, params: Record<string, unknown>) {
  const now = Date.now();
  const auth = { clientTime: now, user: cfg.benutzer, otp: await totp(cfg.schluessel, now) };
  const url = `https://${cfg.server}/WebUntis/jsonrpc_intern.do?m=${method}&school=${encodeURIComponent(cfg.schule)}&v=i2.2`;
  const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), 20000);
  try {
    const r = await fetch(url, {
      method: 'POST', signal: ctl.signal, headers: { 'Content-Type': 'application/json', 'User-Agent': 'Lernplan' },
      body: JSON.stringify({ id: 'lernplan', method, params: [{ ...params, auth }], jsonrpc: '2.0' }),
    });
    const j = await r.json().catch(() => null);
    if (!r.ok || !j) throw new Error(`${method}: HTTP ${r.status}`);
    if (j.error) throw new Error(`${method}: ${j.error.message || JSON.stringify(j.error).slice(0, 150)}`);
    return j.result;
  } finally { clearTimeout(t); }
}

// Untis-Fach (Kürzel oder Langname) auf die Fächer der Website abbilden.
function fach(name: string, lang: string): string {
  const s = `${lang} ${name}`;
  const M: [RegExp, string][] = [
    [/englisch|\bE\b|\bENGL?\b/i, 'Englisch'], [/deutsch|\bD\b/i, 'Deutsch'], [/mathe|\bAM\b|\bM\b/i, 'Mathe'],
    [/chemie|\bCH\b|\bNWC\b/i, 'Chemie'], [/physik|\bPH\b|\bNWP\b/i, 'Physik'], [/biolog|\bBIO?\b/i, 'Biologie'],
    [/geschicht|\bGGP\b|\bGS\b/i, 'Geschichte'], [/geograf|geograph|erdkunde|\bGW\b/i, 'Erdkunde'],
    [/franz/i, 'Französisch'], [/latein/i, 'Latein'], [/informatik|\bINF\b/i, 'Informatik'], [/kunst|\bBE\b/i, 'Kunst'],
  ];
  for (const [r, f] of M) if (r.test(s)) return f;
  return (lang || name || 'Allgemein').slice(0, 40);
}
const tag = (d: unknown) => {
  const s = String(d ?? '');
  if (/^\d{8}$/.test(s)) return `${s.slice(0, 4)}-${s.slice(4, 6)}-${s.slice(6, 8)}`;
  const m = s.match(/^\d{4}-\d{2}-\d{2}/);
  return m ? m[0] : '';
};
const plus = (n: number) => new Date(Date.now() + n * 864e5).toISOString().slice(0, 10);

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  if (req.method !== 'POST') return json(405, { fehler: 'Nur POST.' });
  const db = createClient(Deno.env.get('SUPABASE_URL') || '', Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '', { auth: { persistSession: false, autoRefreshToken: false } });
  const geheim = async (n: string) => (await db.rpc('push_geheimnis', { n })).data as string | null;

  // Wer darf: Cron (Geheimnis) oder ein Admin
  const cronKopf = req.headers.get('x-cron-secret');
  if (cronKopf) {
    if (cronKopf !== (await geheim('lernplan_cron'))) return json(401, { fehler: 'Nicht erlaubt.' });
  } else {
    const token = (req.headers.get('Authorization') || '').replace(/^Bearer\s+/i, '').trim();
    const { data: wer } = token ? await db.auth.getUser(token) : { data: null };
    const uid = wer?.user?.id;
    if (!uid) return json(401, { fehler: 'Bitte melde dich an.' });
    const { data: p } = await db.from('profiles').select('role,approved').eq('id', uid).maybeSingle();
    if (!p || p.role !== 'admin' || !p.approved) return json(403, { fehler: 'Nur für Admins.' });
  }

  const roh = await geheim('lernplan_untis');
  if (!roh) return json(400, { fehler: 'Untis ist noch nicht eingerichtet.' });
  let cfg: Cfg;
  try { cfg = JSON.parse(roh); } catch { return json(500, { fehler: 'Untis-Daten sind beschädigt.' }); }
  const { data: st } = await db.from('untis_status').select('admin_id').eq('id', 1).maybeSingle();
  const status = async (ergebnis: string) => { await db.from('untis_status').upsert({ id: 1, letzter: new Date().toISOString(), ergebnis }); };

  try {
    const ud = await untis(cfg, 'getUserData2017', { elementId: 0, deviceOs: 'AND', deviceOsVersion: '' });
    const user = ud?.userData || {}, md = ud?.masterData || {};
    const id = user.elemId, typ = user.elemType || 'STUDENT';
    if (!id) throw new Error('Kein Benutzer in Untis gefunden.');
    const faecher = new Map<number, { name: string; longName: string }>();
    for (const s of md.subjects || []) faecher.set(s.id, { name: s.name || '', longName: s.longName || '' });
    const fachVon = (sid: number, fallback = '') => { const f = faecher.get(sid); return f ? fach(f.name, f.longName) : fach(fallback, ''); };

    const neu: Record<string, unknown>[] = [];
    // Prüfungen (Tests, Schularbeiten)
    const ex = await untis(cfg, 'getExams2017', { id, type: typ, startDate: plus(-1), endDate: plus(120) });
    for (const e of ex?.exams || []) {
      const d = tag(e.startDateTime || e.date);
      if (!d) continue;
      const art = /schul|\bSA\b/i.test(`${e.examType} ${e.name}`) ? 'Schularbeit' : /voka/i.test(`${e.examType} ${e.name}`) ? 'Vokabeltest' : 'Test';
      const f = fachVon(e.subjectId, e.subject);
      neu.push({ untis_id: `exam:${e.id}`, subject: f, kind: art, date: d,
        // Untis-Namen wie "D (Deutsch)" oder "2.SA-AM (Angewandte Mathematik)" sind nur Kürzel: dann "Fach Art"
        title: (/^\S+\s*\(.+\)$/.test(String(e.name || '').trim()) || !e.name ? `${f} ${art}` : String(e.name).trim()).slice(0, 120),
        topics: e.text && e.text !== e.name ? [String(e.text).slice(0, 300)] : [] });
    }
    // Hausaufgaben
    const hw = await untis(cfg, 'getHomeWork2017', { id, type: typ, startDate: plus(-7), endDate: plus(60) });
    const stunden = new Map<number, { subjectId?: number; subject?: string }>();
    for (const l of hw?.lessons || []) stunden.set(l.id, l);
    // Fach der Hausaufgabe: steht oft nicht in "lessons", dann über den Stundenplan (lessonId -> Fach) suchen.
    const fehlt = (hw?.homeWorks || []).filter((h: { lessonId: number }) => !stunden.get(h.lessonId)?.subjectId);
    if (fehlt.length) {
      const von = fehlt.map((h: { startDate: string }) => tag(h.startDate)).filter(Boolean).sort()[0] || plus(-7);
      try {
        const tt = await untis(cfg, 'getTimetable2017', { id, type: typ, startDate: von, endDate: plus(7), masterDataTimestamp: 0, timetableTimestamp: 0, timetableTimestamps: [] });
        for (const p of tt?.timetable?.periods || []) {
          const f = (p.elements || []).find((e: { type: string }) => e.type === 'SUBJECT');
          if (f && p.lessonId && !stunden.get(p.lessonId)?.subjectId) stunden.set(p.lessonId, { subjectId: f.id });
        }
      } catch { /* Stundenplan nicht erlaubt: Fach bleibt allgemein */ }
    }
    for (const h of hw?.homeWorks || []) {
      const d = tag(h.endDate || h.dueDate);
      if (!d || d < plus(0)) continue;
      const l = stunden.get(h.lessonId) || {};
      const f = fachVon(l.subjectId ?? h.subjectId, l.subject || '');
      const text = String(h.text || 'Hausaufgabe').trim();
      neu.push({ untis_id: `hw:${h.id}`, subject: f, kind: 'Hausaufgabe', date: d,
        title: text.split('\n')[0].slice(0, 120), topics: text.length > 120 || text.includes('\n') ? [text.slice(0, 600)] : [] });
    }

    // Ferien und Feiertage
    let ferien = 0;
    const hol = (md.holidays || []).map((h: { id: number; name?: string; longName?: string; startDate: unknown; endDate: unknown }) =>
      ({ untis_id: `hol:${h.id}`, name: String(h.longName || h.name || 'Ferien').slice(0, 80), von: tag(h.startDate), bis: tag(h.endDate) || tag(h.startDate) }))
      .filter((h: { von: string; bis: string }) => h.von && h.bis >= plus(-30));
    if (hol.length) { const { error } = await db.from('ferien').upsert(hol, { onConflict: 'untis_id' }); if (!error) ferien = hol.length; }

    // Eintragen: neue anlegen, bei bekannten nur Datum, Art und Fach nachziehen (Titel und Inhalte bleiben).
    const ids = neu.map((x) => x.untis_id as string);
    const { data: alt } = ids.length ? await db.from('tests').select('id,untis_id,date,kind,subject').in('untis_id', ids) : { data: [] };
    const da = new Map((alt || []).map((t: { untis_id: string }) => [t.untis_id, t]));
    let angelegt = 0, geaendert = 0, verknuepft = 0;
    for (const n of neu) {
      const a = da.get(n.untis_id as string) as { id: string; date: string; kind: string; subject: string } | undefined;
      if (!a) {
        // Gleiches Fach am gleichen Tag gibt es schon (z. B. Hausaufgabe am Tag des Tests)? Dann nichts Doppeltes anlegen.
        const { data: gleich } = await db.from('tests').select('id').eq('date', n.date).eq('subject', n.subject).limit(1);
        if ((gleich || []).length && n.kind === 'Hausaufgabe') continue;
      }
      if (!a && n.kind !== 'Hausaufgabe') {
        // Schon von Hand eingetragen (gleicher Tag, ohne Untis-Bezug)? Dann verknüpfen statt doppelt anlegen.
        const { data: hand } = await db.from('tests').select('id,subject,kind').eq('date', n.date).is('untis_id', null).neq('kind', 'Hausaufgabe');
        const h = (hand || []).find((x: { subject: string }) => x.subject === n.subject) || ((hand || []).length === 1 ? hand![0] : null);
        if (h) { const { error } = await db.from('tests').update({ untis_id: n.untis_id }).eq('id', h.id); if (!error) verknuepft++; continue; }
      }
      if (!a) {
        const { error } = await db.from('tests').insert({ ...n, created_by: st?.admin_id || null });
        if (!error) angelegt++;
      } else if (a.date !== n.date || a.kind !== n.kind) {
        const { error } = await db.from('tests').update({ date: n.date, kind: n.kind }).eq('id', a.id);
        if (!error) geaendert++;
      }
    }
    const txt = `${angelegt} neu, ${geaendert} geändert${verknuepft ? `, ${verknuepft} verknüpft` : ''} (${neu.length} in Untis)${ferien ? `, ${ferien} Ferien und Feiertage` : ''}`;
    await status(txt);
    return json(200, { ok: true, angelegt, geaendert, gefunden: neu.length, ergebnis: txt });
  } catch (e) {
    const txt = `Fehler: ${String((e as Error).message || e).slice(0, 200)}`;
    await status(txt);
    return json(502, { fehler: txt });
  }
});
