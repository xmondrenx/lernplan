// Supabase Edge Function "ki": KI-Lernhelfer und Quiz-Vorschläge für den Lernplan.
// Der OpenRouter-Schlüssel steht NUR als Secret OPENROUTER_API_KEY in Supabase, nie im Browser oder im Repository.
// Ablauf: Anmeldung prüfen -> Tageslimit zählen (ki_anfrage) -> Teststoff aus der Datenbank holen -> OpenRouter fragen.
import { createClient } from 'npm:@supabase/supabase-js@2';

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

// NUR kostenlose Modelle. Die Liste kommt live von OpenRouter (/api/v1/models): nur Modelle mit ":free"
// UND Preis 0 für Eingabe und Ausgabe. Ist eins nicht mehr gratis, fällt es automatisch raus.
// Antwortet ein Modell nicht (ausgelastet, entfernt), wird es kurz gesperrt und das nächste Gratis-Modell probiert.
const STANDARD = ['openrouter/free'];
const istGratis = (m: string) => /:free$/.test(m) || m === 'openrouter/free';
// Bevorzugte Familien (gut auf Deutsch), danach nach Kontextlänge.
const VORZUG = ['google/gemma-4-31b', 'nvidia/nemotron-3-ultra', 'deepseek/', 'meta-llama/llama-4', 'qwen/', 'mistralai/', 'openai/gpt-oss', 'google/gemma', 'meta/', 'nvidia/nemotron-3.5-super', 'z-ai/', 'moonshotai/'];
// Kleine oder spezielle Modelle taugen nicht zum Erklären.
const AUS = /^~|toolcall|[-/][1-4](\.\d)?b\b|nano|lightning|tiny|mini\b|guard|embed|vision-only/i;
// Zusätzliche Sicherung bei OpenRouter: Höchstpreis 0 $, also nie ein bezahlter Anbieter.
const NUR_GRATIS = { max_price: { prompt: 0, completion: 0 }, allow_fallbacks: true };
let liste = { zeit: 0, ids: [] as string[] };
const gesperrt = new Map<string, number>();
type Modell = { id: string; context_length?: number; pricing?: Record<string, unknown>; architecture?: { output_modalities?: string[] } };
async function gratisModelle(): Promise<string[]> {
  if (Date.now() - liste.zeit < 30 * 60e3 && liste.ids.length) return liste.ids;
  try {
    const r = await fetch('https://openrouter.ai/api/v1/models', { signal: AbortSignal.timeout(8000) });
    const d = await r.json();
    const rang = (id: string) => { const i = VORZUG.findIndex((v) => id.startsWith(v)); return i < 0 ? 99 : i; };
    const ids = ((d?.data || []) as Modell[])
      .filter((m) => /:free$/.test(m.id) && !AUS.test(m.id) && Number(m.pricing?.prompt) === 0 && Number(m.pricing?.completion) === 0 &&
        Number(m.pricing?.request || 0) === 0 && (m.architecture?.output_modalities || ['text']).includes('text') && (m.context_length || 0) >= 16000)
      .sort((a, b) => rang(a.id) - rang(b.id) || (b.context_length || 0) - (a.context_length || 0))
      .map((m) => m.id);
    if (ids.length) liste = { zeit: Date.now(), ids };
  } catch { /* alte Liste behalten */ }
  return liste.ids.length ? liste.ids : STANDARD;
}

// Schlüssel: Secret OPENROUTER_API_KEY oder, falls nicht gesetzt, aus dem Supabase Vault (lernplan_openrouter).
let vaultKey = '';
async function openrouterKey(): Promise<string> {
  const env = Deno.env.get('OPENROUTER_API_KEY');
  if (env) return env;
  if (vaultKey) return vaultKey;
  const dienst = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '';
  if (!dienst) return '';
  const admin = createClient(Deno.env.get('SUPABASE_URL') || '', dienst, { auth: { persistSession: false, autoRefreshToken: false } });
  const { data } = await admin.rpc('push_geheimnis', { n: 'lernplan_openrouter' });
  vaultKey = String(data || '');
  return vaultKey;
}

const SEITE = 'So funktioniert die Website „Lernplan“: Startseite mit Klausurplan (Kalender) und anstehenden Tests. ' +
  'Pro Test gibt es einen Lernbereich mit den Reitern Start (Als Nächstes, Fortschritt), Themen (Lernpfad mit Lektionen: Lesen, Selbst erklären, Mini-Check), ' +
  'Üben (Karteikarten nach Leitner, Quiz, Spiele wie Memory, Schreiben, Blitzrunde), Simulation (Testsimulation mit Note 1 bis 5) und Klasse (Berg mit dem Fortschritt der anderen). ' +
  'Dazu ein Forum für Fragen, Mitteilungen (Glocke, Push aufs Handy nach „Zum Homebildschirm“), Einstellungen und diesen KI-Reiter.';

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { ...CORS, 'Content-Type': 'application/json' } });
const fehler = (status: number, meldung: string) => json(status, { fehler: meldung });

// Öffentlicher Projektschlüssel (anon oder publishable), damit Anfragen mit den Rechten der angemeldeten Person laufen.
function oeffentlicherKey(): string {
  const anon = Deno.env.get('SUPABASE_ANON_KEY');
  if (anon) return anon;
  try {
    const k = JSON.parse(Deno.env.get('SUPABASE_PUBLISHABLE_KEYS') || '{}');
    return String(k.default || Object.values(k)[0] || '');
  } catch {
    return '';
  }
}

// Gratis-Modelle der Reihe nach probieren (je 3 auf einmal, OpenRouter wechselt innerhalb selbst).
// Pro Versuch höchstens 20 Sekunden, insgesamt höchstens 3 Versuche, damit nie etwas hängen bleibt.
async function frageModelle(key: string, messages: { role: string; content: string }[], maxTokens: number, temp: number, req: Request) {
  const alleModelle = await gratisModelle();
  const frei = alleModelle.filter((m) => (gesperrt.get(m) || 0) < Date.now());
  const reihe = (frei.length ? frei : alleModelle).slice(0, 6);
  const gruppen = [reihe.slice(0, 3), reihe.slice(3, 6), ['openrouter/free']].filter((g) => g.length);
  let grund = '';
  for (const gruppe of gruppen) {
    let r: Response;
    try {
      r = await fetch('https://openrouter.ai/api/v1/chat/completions', {
        method: 'POST',
        signal: AbortSignal.timeout(20000),
        headers: {
          Authorization: `Bearer ${key}`,
          'Content-Type': 'application/json',
          'HTTP-Referer': req.headers.get('origin') || 'https://xmondrenx.github.io',
          'X-Title': 'Lernplan',
        },
        body: JSON.stringify({ models: gruppe, provider: NUR_GRATIS, reasoning: { effort: 'low', exclude: true }, messages, max_tokens: maxTokens, temperature: temp }),
      });
    } catch {
      grund = 'Zeitüberschreitung';
      for (const m of gruppe) if (m !== 'openrouter/free') gesperrt.set(m, Date.now() + 15 * 60e3);
      continue;
    }
    if (r.status === 401 || r.status === 403) return { status: 401, text: '', modell: '', grund: 'Schlüssel' };
    const d = await r.json().catch(() => null);
    const text = String(d?.choices?.[0]?.message?.content || '').trim();
    if (r.ok && text) return { status: 200, text, modell: String(d?.model || ''), grund: '' };
    grund = String(d?.error?.message || (r.ok ? 'leere Antwort' : r.status)).slice(0, 200);
    for (const m of gruppe) if (m !== 'openrouter/free') gesperrt.set(m, Date.now() + 15 * 60e3);
    if (r.status === 402) liste.zeit = 0;
  }
  return { status: 429, text: '', modell: '', grund };
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  if (req.method !== 'POST') return fehler(405, 'Nur POST.');

  // Selbsttest (nur mit dem Cron-Geheimnis aus dem Vault): prüft Schlüssel und Gratis-Modelle ohne Konto.
  const cronKopf = req.headers.get('x-cron-secret');
  if (cronKopf) {
    const dienst = createClient(Deno.env.get('SUPABASE_URL') || '', Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '', { auth: { persistSession: false, autoRefreshToken: false } });
    const { data: cron } = await dienst.rpc('push_geheimnis', { n: 'lernplan_cron' });
    if (!cron || cron !== cronKopf) return fehler(401, 'Nicht erlaubt.');
    const k = await openrouterKey();
    const t0 = Date.now();
    const a = await frageModelle(k, [{ role: 'user', content: 'Antworte nur mit: OK' }], 50, 0, req);
    return json(200, { schluessel: !!k, modelle: (await gratisModelle()).slice(0, 8), ok: !!a.text, modell: a.modell, grund: a.grund, ms: Date.now() - t0 });
  }

  const token = (req.headers.get('Authorization') || '').replace(/^Bearer\s+/i, '').trim();
  if (!token) return fehler(401, 'Bitte melde dich an.');

  // Alle Datenbank-Abfragen laufen mit den Rechten der Person (Row Level Security gilt).
  const sb = createClient(Deno.env.get('SUPABASE_URL') || '', oeffentlicherKey(), {
    global: { headers: { Authorization: `Bearer ${token}` } },
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data: wer, error: werFehler } = await sb.auth.getUser(token);
  if (werFehler || !wer?.user) return fehler(401, 'Bitte melde dich neu an.');

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return fehler(400, 'Ungültige Anfrage.');
  }
  const art = body.art === 'quiz' ? 'quiz' : body.art === 'forum' ? 'forum' : 'frage';
  let testId = String(body.test_id || '');

  // Forum: Beitrag (und optional der Kommentar, auf den geantwortet wird) mit den Rechten der Person lesen.
  const uuid = /^[0-9a-f-]{36}$/i;
  let forumText = '', forumPost: { id: string; subject: string } | null = null, forumParent: string | null = null;
  if (art === 'forum') {
    const postId = String(body.post_id || '');
    if (!uuid.test(postId)) return fehler(400, 'Der Beitrag fehlt.');
    const { data: p } = await sb.from('posts').select('id, subject, title, body, bezug, inhalt_id').eq('id', postId).maybeSingle();
    if (!p) return fehler(404, 'Diesen Beitrag gibt es nicht.');
    forumPost = p;
    const cid = String(body.comment_id || '');
    if (uuid.test(cid)) forumParent = cid;
    const { data: cs } = await sb.from('comments').select('id, parent_id, body, ki, created_at').eq('post_id', postId).order('created_at').limit(40);
    const b = (p.bezug && typeof p.bezug === 'object') ? p.bezug as Record<string, unknown> : null;
    forumText = `FORUMSBEITRAG (Fach: ${p.subject})\nÜberschrift: ${p.title}\nText: ${p.body}`;
    if (b) forumText += `\nBezieht sich auf: ${Array.isArray(b.pfad) ? b.pfad.filter(Boolean).join(' → ') : ''}: ${b.text || ''}` +
      (b.rueckseite ? ` (Rückseite: ${b.rueckseite})` : '') + (b.richtig ? ` (richtige Antwort: ${b.richtig})` : '') + (b.erklaerung ? ` (Erklärung: ${b.erklaerung})` : '');
    const komm = (cs || []).map((c) => `- ${c.ki ? 'KI' : 'Person'}${c.id === forumParent ? ' [DARAUF ANTWORTEST DU]' : ''}: ${String(c.body).slice(0, 600)}`).join('\n');
    if (komm) forumText += `\nBisherige Kommentare:\n${komm.slice(-5000)}`;
    if (forumParent && !(cs || []).some((c) => c.id === forumParent)) forumParent = null;
    // Passenden Test finden: über den Bezug, sonst der nächste Test im selben Fach.
    if (p.inhalt_id) {
      const { data: i } = await sb.from('inhalte').select('test_id').eq('id', String(p.inhalt_id).split('#')[0]).maybeSingle();
      if (i) testId = i.test_id;
    }
    if (!uuid.test(testId) && p.subject && p.subject !== 'Allgemein') {
      const { data: t } = await sb.from('tests').select('id').eq('subject', p.subject).gte('date', new Date().toISOString().slice(0, 10)).order('date').limit(1).maybeSingle();
      if (t) testId = t.id;
    }
  }
  const mitTest = uuid.test(testId);
  if (!mitTest && art === 'quiz') return fehler(400, 'Der Test fehlt.');
  const themaId = /^[a-z0-9][a-z0-9_.-]{0,79}$/.test(String(body.thema_id || '')) ? String(body.thema_id) : '';
  const inhaltId = /^[a-z0-9][a-z0-9_.-]{0,119}$/.test(String(body.inhalt_id || '')) ? String(body.inhalt_id) : '';

  if (art === 'quiz') {
    const { data: admin } = await sb.rpc('is_admin');
    if (admin !== true) return fehler(403, 'Quiz-Vorschläge gibt es nur für Admins.');
  }

  const key = await openrouterKey();
  if (!key) return fehler(503, 'Die KI ist noch nicht eingerichtet. Admin: OpenRouter-Schlüssel in Supabase eintragen (siehe ANLEITUNG.md).');

  // Tageslimit: zählt diese Anfrage. -1 = nicht freigeschaltet, -2 = Limit erreicht.
  const { data: rest, error: limitFehler } = await sb.rpc('ki_anfrage');
  if (limitFehler) return fehler(500, 'Das KI-Limit konnte nicht geprüft werden.');
  if (rest === -1) return fehler(403, 'Dein Konto ist noch nicht freigeschaltet.');
  if (rest === -2) return fehler(429, 'Du hast heute schon 30 KI-Fragen gestellt. Morgen geht es weiter.');

  // Kontext: alle Tests (Überblick), dazu der gewählte Test mit Themen und Lerninhalten (gekürzt).
  const heute = new Date().toISOString().slice(0, 10);
  const { data: alle } = await sb.from('tests').select('id, subject, kind, title, date, topics').gte('date', heute).order('date').limit(30);
  const uebersicht = (alle || []).map((t) => `- ${t.date}: ${t.subject} ${t.kind} „${t.title}“` +
    (Array.isArray(t.topics) && t.topics.length ? ` (${t.topics.slice(0, 6).join(', ')})` : '')).join('\n');
  let kontext = `Heute ist ${heute}.\n${SEITE}\n\nAnstehende Tests:\n${uebersicht || '- keine eingetragen'}`;
  if (mitTest) {
    const { data: test } = await sb.from('tests').select('subject, kind, title, date, topics').eq('id', testId).maybeSingle();
    if (!test) return fehler(404, 'Diesen Test gibt es nicht.');
    const { data: ths } = await sb.from('themen').select('id, titel').eq('test_id', testId).order('reihenfolge');
    const thema = (ths || []).find((t) => t.id === themaId);
    const themen = (Array.isArray(test.topics) ? test.topics : []).map((x: string) => `- ${x}`).join('\n');
    kontext += `\n\nGEWÄHLTER TEST\nFach: ${test.subject}\nArt: ${test.kind}\nTitel: ${test.title}\nDatum: ${test.date}\nWas drankommt:\n${themen || '- (nicht angegeben)'}` +
      `\nThemen im Lernbereich: ${(ths || []).map((t) => t.titel).join('; ') || 'keine'}`;
    if (thema) kontext += `\n\nDie Person ist gerade beim Thema „${thema.titel}“. Beziehe dich vor allem darauf.`;
    let q = sb.from('inhalte').select('id, typ, titel, text, daten, thema_id').eq('test_id', testId).neq('typ', 'spiel').order('reihenfolge').limit(1500);
    if (thema) q = q.eq('thema_id', thema.id);
    const { data: inh } = await q;
    const I = inh || [];
    const zeile = (x: { id: string; typ: string; titel: string; text: string; daten: Record<string, unknown> }) => {
      const d = x.daten || {};
      if (x.typ === 'karte') return `- ${x.text} = ${d.rueckseite || ''}`;
      if (x.typ === 'frage') { const a = Array.isArray(d.antworten) ? d.antworten : []; return `- Frage: ${x.text} Antwort: ${a[Number(d.richtig)] ?? ''}`; }
      if (x.typ === 'lektion') return `\n### ${x.titel}\n${x.text}`;
      return `- ${x.titel ? x.titel + ': ' : ''}${x.text}`;
    };
    const gezielt = I.find((x) => x.id === inhaltId);
    let stoff = gezielt ? `\nDARUM GEHT ES GERADE:${zeile(gezielt)}\n` : '';
    // Karten in einer Richtung reichen (Vokabeln haben beide Richtungen).
    const karten = I.filter((x) => x.typ === 'karte' && !/\.k\d+d$/.test(x.id));
    for (const teil of [I.filter((x) => x.typ === 'lektion' || x.typ === 'aussage'), karten, I.filter((x) => x.typ === 'frage')]) {
      for (const x of teil) { const z = zeile(x) + '\n'; if (stoff.length + z.length > 16000) break; stoff += z; }
    }
    const { data: texte } = await sb.from('materials').select('title, body').eq('test_id', testId).eq('kind', 'text').order('created_at');
    for (const t of texte || []) { const z = `\n### ${t.title}\n${t.body || ''}\n`; if (stoff.length + z.length > 20000) break; stoff += z; }
    if (stoff) kontext += `\n\nLernstoff:\n${stoff}`;
  }

  let messages: { role: string; content: string }[];
  if (art === 'quiz') {
    const anzahl = Math.min(Math.max(parseInt(String(body.anzahl)) || 5, 1), 10);
    messages = [
      {
        role: 'system',
        content: 'Du schreibst Quizfragen für Schülerinnen und Schüler. Antworte nur im vorgegebenen Format: ohne Einleitung, ohne Nummern, ohne Markdown.',
      },
      {
        role: 'user',
        content: `${kontext}\n\nSchreib ${anzahl} Multiple-Choice-Fragen auf Deutsch, genau zu diesem Stoff und passend für die Klassenstufe.\n` +
          'Format für jede Frage:\nDie Frage in einer Zeile\n+ richtige Antwort\n- falsche Antwort\n- falsche Antwort\n- falsche Antwort\n> kurze Erklärung\n\n' +
          'Genau eine Antwort mit +. Zwischen zwei Fragen genau eine Leerzeile.',
      },
    ];
  } else if (art === 'forum') {
    messages = [
      {
        role: 'system',
        content: 'Du bist die KI im Forum der Website „Lernplan“ einer Schulklasse. Du antwortest auf eine Frage im Forum, auf Deutsch, einfach und KURZ: ' +
          'höchstens 3 bis 5 kurze Sätze oder eine Liste mit höchstens 5 Punkten. Keine Einleitung, keine Anrede, keine Wiederholung der Frage. Kein Markdown außer Listen mit „- “. ' +
          'Nutze den Lernstoff unten; sag, wenn etwas nicht drin steht. Erklär den Lösungsweg. Wenn du dir unsicher bist, sag es. Keine Tabellen.\n\n' + kontext,
      },
      { role: 'user', content: forumText + `\n\nSchreib jetzt deine Antwort ${forumParent ? 'auf den markierten Kommentar' : 'auf den Beitrag'}.` },
    ];
  } else {
    const frage = String(body.frage || '').trim().slice(0, 1000);
    if (!frage) return fehler(400, 'Die Frage fehlt.');
    const verlauf = (Array.isArray(body.verlauf) ? body.verlauf : []).slice(-6)
      .filter((m: { content?: unknown }) => m && typeof m.content === 'string')
      .map((m: { role?: string; content: string }) => ({
        role: m.role === 'assistant' ? 'assistant' : 'user',
        content: m.content.slice(0, 2000),
      }));
    messages = [
      {
        role: 'system',
        content: 'Du bist der KI-Lernhelfer der Website „Lernplan“ einer Schulklasse. Antworte auf Deutsch, einfach ' +
          'und SEHR KURZ: höchstens 2 bis 4 kurze Sätze oder eine Liste mit höchstens 4 Punkten. Keine Einleitung, keine Wiederholung der Frage. Nur auf Wunsch ausführlicher. Nutze den Lernstoff unten; sag, wenn etwas nicht drin steht. Erklär den Lösungsweg, statt nur Ergebnisse zu nennen. ' +
          'Wenn die Person abgefragt werden will: stell eine Frage nach der anderen und warte auf die Antwort. ' +
          'Fragen zur Website beantwortest du mit dem Wissen unten. Wenn du dir unsicher bist, sag es. Frag nie nach persönlichen Daten. Keine Tabellen.\n\n' + kontext,
      },
      ...verlauf,
      { role: 'user', content: frage },
    ];
  }

  const a = await frageModelle(key, messages, art === 'quiz' ? 2500 : 700, art === 'quiz' ? 0.5 : 0.4, req);
  if (a.status === 401) return fehler(502, 'Der OpenRouter-Schlüssel stimmt nicht. Admin: Schlüssel prüfen.');
  if (!a.text) return fehler(429, 'Die kostenlose KI ist gerade ausgelastet. Versuch es gleich nochmal.');
  const text = a.text;
  if (art === 'forum' && forumPost) {
    // Antwort als Kommentar speichern (nur der Server darf "ki" setzen; Autor ist die Person, die gefragt hat).
    const dienst = createClient(Deno.env.get('SUPABASE_URL') || '', Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '', { auth: { persistSession: false, autoRefreshToken: false } });
    const { data: c, error: e } = await dienst.from('comments').insert({ post_id: forumPost.id, parent_id: forumParent, body: text.trim().slice(0, 3000), author_id: wer.user.id, ki: true }).select().single();
    if (e || !c) return fehler(500, 'Die KI-Antwort konnte nicht gespeichert werden.');
    return json(200, { kommentar: c, rest, modell: a.modell });
  }
  return json(200, { text, rest, modell: a.modell });
});
