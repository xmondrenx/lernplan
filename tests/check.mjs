// Prüft eine Lerninhalt-Datei (tests/<name>.json). Mit --sql <test-uuid> wird SQL zum Einspielen ausgegeben.
import { readFileSync } from 'node:fs';
const [file, flag, testId] = process.argv.slice(2);
if (!file) { console.error('Aufruf: node tests/check.mjs tests/<name>.json [--sql <test-uuid>]'); process.exit(1); }
const j = JSON.parse(readFileSync(file, 'utf8'));
const ID = /^[a-z0-9][a-z0-9_.-]{0,119}$/, TYPEN = ['lektion', 'aussage', 'frage', 'karte', 'video', 'spiel', 'blatt'], SPIELE = ['paare', 'sortieren', 'gleichung', 'atom', 'blitz', 'tippen'];
const fehler = [], ohneQuelle = [], ids = new Set();
// Spiel "gleichung": prüft, ob die angegebene Lösung die Atome links und rechts ausgleicht.
function atome(f) { const st = [{}], re = /([A-Z][a-z]?)(\d*)|(\()|(\))(\d*)/g; let m; while ((m = re.exec(f))) { if (m[1]) { const x = st[st.length - 1]; x[m[1]] = (x[m[1]] || 0) + (+m[2] || 1); } else if (m[3]) st.push({}); else if (m[4]) { const x = st.pop(), k = +m[5] || 1, p = st[st.length - 1]; for (const e in x) p[e] = (p[e] || 0) + x[e] * k; } } return st[0]; }
function glOk(a) { const all = a.links.concat(a.rechts); if (!Array.isArray(a.loesung) || a.loesung.length !== all.length) return false; const L = {}, R = {}; all.forEach((f, i) => { const z = atome(f), Z = i < a.links.length ? L : R; for (const e in z) Z[e] = (Z[e] || 0) + z[e] * a.loesung[i]; }); return Object.keys({ ...L, ...R }).every(e => L[e] === R[e]); }
const themen = Array.isArray(j.themen) ? j.themen : [], inhalte = Array.isArray(j.inhalte) ? j.inhalte : [];
const tIds = new Set(themen.map(t => t.id));
for (const t of themen) {
  if (!ID.test(t.id || '') || t.id.length > 80) fehler.push(`Thema: ungültige id ${t.id}`);
  if (!String(t.titel || '').trim()) fehler.push(`Thema ${t.id}: titel fehlt`);
}
for (const x of inhalte) {
  const id = String(x.id || '');
  if (!ID.test(id)) fehler.push(`ungültige id ${id}`);
  if (ids.has(id)) fehler.push(`id doppelt: ${id}`); ids.add(id);
  if (!TYPEN.includes(x.typ)) fehler.push(`${id}: typ ${x.typ}`);
  if (x.thema && !tIds.has(x.thema)) fehler.push(`${id}: Thema ${x.thema} fehlt`);
  if (!String(x.text || '').trim()) fehler.push(`${id}: text fehlt`);
  if (x.typ === 'frage') {
    const a = x.antworten;
    if (!Array.isArray(a) || a.length < 2 || !Number.isInteger(x.richtig) || x.richtig < 0 || x.richtig >= a.length) fehler.push(`${id}: antworten/richtig prüfen`);
    if (x.lektion && !inhalte.some(y => y.id === x.lektion && y.typ === 'lektion')) fehler.push(`${id}: Lektion ${x.lektion} fehlt`);
  }
  if (x.typ === 'frage' && x.stufe && !['leicht', 'mittel', 'schwer', 'test'].includes(x.stufe)) fehler.push(`${id}: stufe muss leicht, mittel, schwer oder test sein`);
  if (x.typ === 'karte' && !String(x.rueckseite || '').trim()) fehler.push(`${id}: rueckseite fehlt`);
  if (x.typ === 'spiel' && !(x.daten && SPIELE.includes(x.daten.art))) fehler.push(`${id}: daten.art muss ${SPIELE.join(', ')} sein`);
  if (x.typ === 'spiel' && x.daten && x.daten.art === 'gleichung') for (const a of x.daten.aufgaben || []) if (!glOk(a)) fehler.push(`${id}: Gleichung ${a.links.join('+')} -> ${a.rechts.join('+')} mit Lösung ${a.loesung} geht nicht auf`);
  if (x.typ === 'spiel' && x.daten && x.daten.art === 'sortieren') for (const it of x.daten.items || []) if (!(it[1] >= 0 && it[1] < x.daten.gruppen.length)) fehler.push(`${id}: Gruppe bei ${it[0]}`);
  if (/[–—]/.test(JSON.stringify(x))) fehler.push(`${id}: langer Gedankenstrich im Text`);
  if (!(x.quelle && String(x.quelle.bezeichnung || '').trim())) ohneQuelle.push(id);
}
if (fehler.length) { console.error('Fehler:\n- ' + fehler.join('\n- ')); process.exit(1); }
if (flag !== '--sql') {
  console.log(`OK: ${themen.length} Themen, ${inhalte.length} Inhalte.`);
  if (ohneQuelle.length) console.log(`Ohne Quelle (${ohneQuelle.length}):\n- ` + ohneQuelle.join('\n- '));
  process.exit(0);
}
if (!/^[0-9a-f-]{36}$/.test(testId || '')) { console.error('Test-UUID fehlt.'); process.exit(1); }
const q = v => v == null ? 'null' : `'${String(v).replace(/'/g, "''")}'`;
const js = v => v == null ? 'null' : `${q(JSON.stringify(v))}::jsonb`;
let sql = 'begin;\n';
themen.forEach((t, i) => {
  sql += `insert into public.themen (id,test_id,titel,farbe,reihenfolge,created_by) values (${q(t.id)},${q(testId)},${q(t.titel)},${q(/^#[0-9a-f]{6}$/i.test(t.farbe || '') ? t.farbe : null)},${Number.isFinite(t.reihenfolge) ? t.reihenfolge : i},null) on conflict (id) do update set titel=excluded.titel,farbe=excluded.farbe,reihenfolge=excluded.reihenfolge;\n`;
});
inhalte.forEach((x, i) => {
  const daten = {};
  if (x.typ === 'frage') { daten.antworten = x.antworten; daten.richtig = x.richtig; if (x.erklaerung) daten.erklaerung = x.erklaerung; if (x.lektion) daten.lektion = x.lektion; if (x.stufe) daten.stufe = { leicht: 1, mittel: 2, schwer: 3, test: 4 }[x.stufe]; }
  if (x.typ === 'karte') { daten.rueckseite = x.rueckseite; if (Array.isArray(x.sets) && x.sets.length) daten.sets = x.sets; }
  if ((x.typ === 'lektion' || x.typ === 'video') && x.video) daten.video = x.video;
  if (x.typ === 'spiel') Object.assign(daten, x.daten);
  const quelle = x.quelle && x.quelle.bezeichnung ? { bezeichnung: x.quelle.bezeichnung, stelle: x.quelle.stelle || x.quelle.seite || '', link: /^https:\/\//.test(x.quelle.link || '') ? x.quelle.link : '' } : null;
  sql += `insert into public.inhalte (id,test_id,thema_id,typ,titel,text,daten,quelle,auszug,herkunft,version,reihenfolge,created_by) values (${q(x.id)},${q(testId)},${q(x.thema || null)},${q(x.typ)},${q(x.titel || '')},${q(x.text)},${js(daten)},${js(quelle)},${q(x.auszug || null)},${q(x.herkunft === 'ki' ? 'ki' : 'material')},${Number.isInteger(x.version) ? x.version : 1},${Number.isFinite(x.reihenfolge) ? x.reihenfolge : i},null)
  on conflict (id) do update set thema_id=excluded.thema_id,typ=excluded.typ,titel=excluded.titel,text=excluded.text,daten=excluded.daten,quelle=excluded.quelle,auszug=excluded.auszug,herkunft=excluded.herkunft,reihenfolge=excluded.reihenfolge,
  version=greatest(excluded.version, case when (public.inhalte.text,public.inhalte.titel,public.inhalte.daten,public.inhalte.quelle,public.inhalte.auszug) is distinct from (excluded.text,excluded.titel,excluded.daten,excluded.quelle,excluded.auszug) then public.inhalte.version+1 else public.inhalte.version end);\n`;
});
console.log(sql + 'commit;');
