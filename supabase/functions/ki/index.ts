// Supabase Edge Function "ki": KI-Lernhelfer und Quiz-Vorschläge für den Lernplan.
// Der OpenRouter-Schlüssel steht NUR als Secret OPENROUTER_API_KEY in Supabase, nie im Browser oder im Repository.
// Ablauf: Anmeldung prüfen -> Tageslimit zählen (ki_anfrage) -> Teststoff aus der Datenbank holen -> OpenRouter fragen.
import { createClient } from 'npm:@supabase/supabase-js@2';

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

// NUR kostenlose Modelle, der Reihe nach probiert. Änderbar über das Secret OPENROUTER_MODELLE (durch Komma getrennt).
// Erlaubt sind ausschließlich Modelle mit ":free" am Ende und der Gratis-Router "openrouter/free".
// Alles andere wird ignoriert, damit nie Kosten entstehen.
const STANDARD = ['google/gemma-4-31b-it:free', 'openrouter/free', 'nvidia/nemotron-3-ultra-550b-a55b:free'];
const istGratis = (m: string) => /:free$/.test(m) || m === 'openrouter/free';
const gewaehlt = (Deno.env.get('OPENROUTER_MODELLE') || '').split(',').map((s) => s.trim()).filter(istGratis);
const MODELLE = (gewaehlt.length ? gewaehlt : STANDARD).slice(0, 3);
// Zusätzliche Sicherung bei OpenRouter: Höchstpreis 0 $, also nie ein bezahlter Anbieter.
const NUR_GRATIS = { max_price: { prompt: 0, completion: 0 }, allow_fallbacks: true };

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

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  if (req.method !== 'POST') return fehler(405, 'Nur POST.');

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
  const art = body.art === 'quiz' ? 'quiz' : 'frage';
  const testId = String(body.test_id || '');
  if (!/^[0-9a-f-]{36}$/i.test(testId)) return fehler(400, 'Der Test fehlt.');

  if (art === 'quiz') {
    const { data: admin } = await sb.rpc('is_admin');
    if (admin !== true) return fehler(403, 'Quiz-Vorschläge gibt es nur für Admins.');
  }

  const key = Deno.env.get('OPENROUTER_API_KEY');
  if (!key) return fehler(503, 'Die KI ist noch nicht eingerichtet. Admin: OpenRouter-Schlüssel in Supabase eintragen (siehe ANLEITUNG.md).');

  // Tageslimit: zählt diese Anfrage. -1 = nicht freigeschaltet, -2 = Limit erreicht.
  const { data: rest, error: limitFehler } = await sb.rpc('ki_anfrage');
  if (limitFehler) return fehler(500, 'Das KI-Limit konnte nicht geprüft werden.');
  if (rest === -1) return fehler(403, 'Dein Konto ist noch nicht freigeschaltet.');
  if (rest === -2) return fehler(429, 'Du hast heute schon 10 KI-Fragen gestellt. Morgen geht es weiter.');

  // Teststoff laden: Thema, "Was drankommt" und die Texte des Admins (gekürzt).
  const { data: test } = await sb.from('tests').select('subject, kind, title, topics').eq('id', testId).maybeSingle();
  if (!test) return fehler(404, 'Diesen Test gibt es nicht.');
  const { data: texte } = await sb.from('materials').select('title, body')
    .eq('test_id', testId).eq('kind', 'text').order('created_at');
  let stoff = '';
  for (const t of texte || []) {
    const s = `\n### ${t.title}\n${t.body || ''}\n`;
    if (stoff.length + s.length > 12000) break;
    stoff += s;
  }
  const themen = (Array.isArray(test.topics) ? test.topics : []).map((x: string) => `- ${x}`).join('\n');
  const kontext = `Fach: ${test.subject}\nArt: ${test.kind}\nThema: ${test.title}\nWas drankommt:\n${themen || '- (nicht angegeben)'}` +
    (stoff ? `\n\nLernmaterial (Texte):${stoff}` : '');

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
        content: 'Du bist ein freundlicher, geduldiger Lernhelfer für Schülerinnen und Schüler. Antworte auf Deutsch, kurz und verständlich ' +
          '(meist unter 150 Wörtern), gern mit einem Beispiel. Bleib beim Schulstoff dieses Tests. Erklär den Lösungsweg, statt nur Ergebnisse zu nennen. ' +
          'Wenn du dir unsicher bist, sag es. Frag nie nach persönlichen Daten.\n\n' + kontext,
      },
      ...verlauf,
      { role: 'user', content: frage },
    ];
  }

  let r: Response;
  try {
    r = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${key}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': req.headers.get('origin') || 'https://xmondrenx.github.io',
        'X-Title': 'Lernplan',
      },
      body: JSON.stringify({ models: MODELLE, provider: NUR_GRATIS, messages, max_tokens: art === 'quiz' ? 1800 : 700, temperature: art === 'quiz' ? 0.5 : 0.4 }),
    });
  } catch {
    return fehler(502, 'Die KI ist gerade nicht erreichbar. Versuch es später nochmal.');
  }
  if (r.status === 401 || r.status === 403) return fehler(502, 'Der OpenRouter-Schlüssel stimmt nicht. Admin: Schlüssel in Supabase prüfen.');
  if (r.status === 402) return fehler(502, 'OpenRouter verlangt Guthaben. Admin: bei OpenRouter das Konto prüfen.');
  if (r.status === 429) return fehler(429, 'Die kostenlose KI ist gerade ausgelastet oder für heute aufgebraucht. Versuch es später nochmal.');
  if (!r.ok) {
    // Grund von OpenRouter mitgeben (enthält nie den Schlüssel), z. B. Datenschutz-Einstellung im OpenRouter-Konto.
    const info = await r.json().catch(() => null);
    const grund = String(info?.error?.message || '').slice(0, 200);
    return fehler(502, 'Die KI hat gerade ein Problem. Versuch es gleich nochmal.' + (grund ? ` (OpenRouter: ${grund})` : ''));
  }

  const d = await r.json().catch(() => null);
  const text = String(d?.choices?.[0]?.message?.content || '').trim();
  if (!text) return fehler(502, 'Die KI hat nichts geantwortet. Versuch es nochmal.');
  return json(200, { text, rest, modell: d?.model || '' });
});
