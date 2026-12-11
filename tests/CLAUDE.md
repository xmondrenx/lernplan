# Einen Test einrichten (Lerninhalte)

Diese Anleitung gilt für Claude und alle, die Lerninhalte für einen Test anlegen.
Pro Test gibt es eine Datei `tests/<test-kurzname>.json`. Sie ist die Quelle für die Inhalte in Supabase.

## Grundprinzip (für jede Testart gleich)
- Ein Test hat **Themen**. Jedes Thema hat einen **Lernpfad** aus nummerierten **Lektionen**.
- Jede Lektion: (Video) → Lesen → Selbst erklären → Mini-Check (bis zu 3 Fragen mit `lektion`).
- Dazu pro Thema **Fragen** (Quiz, Testsimulation) und **Karteikarten** (Leitner: 0, 1, 3, 7, 14, 30 Tage).
- Je nach Testart verschiebt sich das Gewicht:
  - Schularbeit oder Test: Lektionen und Fragen, ein paar Karten für Begriffe.
  - Vokabeltest: Karteikarten in beide Richtungen (`.k<n>e` Englisch vorne, `.k<n>d` Deutsch vorne), pro Abschnitt ein Thema mit Schreiben-Spiel und Memory, dazu Quiz-Fragen und eine Blitzrunde. Beispiel: `tests/englisch-unit3-4.json`.
  - Referat oder Abgabe: kurze Lektionen mit Checkliste im Text, kaum Fragen.
- Lernvideos: Bei der Lektion `video` setzen (YouTube-Link mit https:// oder die id eines hochgeladenen Videos aus `materials`).
- Tabs ohne Inhalt werden ausgeblendet. Für die Testsimulation braucht es mindestens 3 Fragen.

## Regeln
- **Quellen nie erfinden.** Jede Aussage, Frage und Karte bekommt die Stelle aus dem Material, aus dem sie stammt
  (z. B. `{"bezeichnung":"Heft","stelle":"S. 12"}`, `"Skript Kapitel 3"`, `"Folie 7"`, Dateiname, Link).
  Wenn die Quelle nicht sicher ist: `quelle` weglassen. Die Seite zeigt dann „quelle unbekannt“.
  Diese Inhalte dem Benutzer am Ende als Liste nennen.
- `auszug`: der Originaltext aus dem Material, aus dem die Aussage abgeleitet ist (wörtlich, kurz).
- `herkunft`: `"material"`, wenn es direkt aus dem Material stammt, `"ki"`, wenn Claude es formuliert oder ergänzt hat.
- IDs sind fest und eindeutig über alle Tests: nur a bis z, 0 bis 9, Punkt, Minus, Unterstrich.
  Schema: `<fach>-<thema>` für Themen, `<thema-id>.l1`, `.f1`, `.k1` für Lektion, Frage, Karte.
  Eine ID nie für etwas anderes wiederverwenden: Fortschritt und Forum-Beiträge hängen daran.
- Beim Ändern eines Inhalts `version` erhöhen (der Import macht das automatisch, wenn sich der Text ändert).
- Texte kurz, Deutsch, keine langen Gedankenstriche. Lektion: 2 bis 5 kurze Absätze, Leerzeile trennt Absätze.
  Jeder Absatz ist einzeln im Forum zitierbar, also pro Absatz eine klare Aussage.
- Frage: 3 oder 4 Antworten, `richtig` ist der Index ab 0, `erklaerung` ein Satz.
- Frage `stufe`: `leicht`, `mittel`, `schwer` oder `test` (Testniveau: so wie es im echten Test kommt, z. B. aus alten Tests der Lehrkraft). Ohne Angabe schätzt die App die Stufe aus der Länge. Wer alle Testniveau-Fragen kann (ab 80 %), gilt als gut vorbereitet.

## Format
```json
{
  "themen": [
    { "id": "chemie-atombau", "titel": "Atombau", "farbe": "#6cc6d3" }
  ],
  "inhalte": [
    { "id": "chemie-atombau.l1", "typ": "lektion", "thema": "chemie-atombau", "titel": "Kern und Hülle",
      "text": "Atome bestehen aus Kern und Hülle.\n\nIm Kern sitzen Protonen und Neutronen.",
      "video": "https://www.youtube.com/watch?v=...",
      "quelle": { "bezeichnung": "Heft", "stelle": "S. 12" }, "auszug": "Atome bestehen aus ...",
      "herkunft": "material", "version": 1 },
    { "id": "chemie-atombau.f1", "typ": "frage", "thema": "chemie-atombau", "lektion": "chemie-atombau.l1",
      "text": "Wo sind die Elektronen?", "antworten": ["In der Hülle", "Im Kern", "Nirgends"], "richtig": 0,
      "erklaerung": "Der Kern enthält Protonen und Neutronen.", "quelle": { "bezeichnung": "Heft", "stelle": "S. 12" },
      "herkunft": "material", "version": 1 },
    { "id": "chemie-atombau.k1", "typ": "karte", "thema": "chemie-atombau", "text": "Proton",
      "rueckseite": "Positiv geladenes Teilchen im Kern", "herkunft": "ki", "version": 1 }
  ]
}
```
### Spickzettel (`typ: "blatt"`, ohne Thema, einer pro Test)
Nur das Wichtigste zum Durchlesen, kein Abfragen. Karte auf der Start-Seite und unter Üben, Seite `#/test/<id>/blatt`.
Auszeichnung im `text`: `# Titel | immer|oft` Abschnitt, `- **Begriff**: Erklärung` Notizzettel, `| a | b | c` Tabellenzeile (erste Zeile = Kopf, höchstens 4 Spalten fürs Handy), `! ` Achtung, `**fett**`. Formeln werden automatisch tiefgestellt.

### Spiele (`typ: "spiel"`)
Kleine Spiele zum Üben, `daten.art` bestimmt das Spiel. Erscheinen unter Üben, beim Thema und auf der Start-Seite.
- `paare` (Memory): `{"art":"paare","paare":[["H","Wasserstoff"], …]}`, pro Runde 6 zufällige Paare.
- `sortieren`: `{"art":"sortieren","gruppen":["Chemisch","Physikalisch"],"items":[["Eis schmilzt",1,"Erklärung"], …]}` (Gruppe als Index ab 0, bis 6 Gruppen).
- `gleichung` (Reaktionsgleichungen ausgleichen): `{"art":"gleichung","aufgaben":[{"name":"…","links":["H2","O2"],"rechts":["H2O"],"loesung":[2,1,2],"tipp":"…"}]}`. `check.mjs` prüft, dass die Lösung aufgeht.
- `atom` (Atom-Baukasten): `{"art":"atom","aufgaben":[{"z":8,"a":17,"l":-2}]}` (Ordnungszahl, Massenzahl, Ladung).
- `tippen` (Schreiben, für Vokabeln): `{"art":"tippen","richtung":"beide"|"de-en"|"en-de","runde":10,"paare":[["to go cold turkey","einen kalten Entzug machen"], …]}`. Prüfung tolerant: Groß/Klein, „to“, Klammern, „a / b“ als Alternativen, kleine Tippfehler. Falsche kommen am Ende der Runde nochmal.
- `blitz` (60 Sekunden Richtig/Falsch): `{"art":"blitz","aussagen":[["Aussage",1,"Erklärung"], …]}` (1 = stimmt, 0 = stimmt nicht).
Automatisch (ohne Eintrag): **Meteoritenhagel** (`meteor`) und **Bosskampf** (`boss`) erscheinen bei jedem Test mit mindestens 8 passenden Karten oder Fragen (`autoSp`, `spPool`). Kurze Antworten (bis 40 Zeichen) für Meteore, bis 90 für den Bosskampf.
`text` ist die kurze Anleitung, `titel` der Name. Ohne `thema` steht das Spiel ganz oben bei Üben.

`farbe` ist optional (sonst automatisch). Weitere Typen: `aussage` (einzelner Merksatz), `video` (eigenständiges Video mit `text` als Beschreibung).

## Ablauf für Claude
1. Material lesen (Uploads im Test, PDFs, Notizen, Fotos vom Heft). Testart und Datum beachten.
2. Themen festlegen, dann pro Thema Lektionen, Fragen, Karten schreiben. Quellen und Auszüge mitschreiben.
3. Datei `tests/<kurzname>.json` anlegen und mit `node tests/check.mjs tests/<kurzname>.json` prüfen.
4. Einspielen, eine der zwei Wege:
   - **Dashboard:** Test öffnen → „Lerninhalte importieren“ → JSON einfügen → Importieren.
   - **Supabase (Claude mit Token):** `node tests/check.mjs tests/<kurzname>.json --sql <test-uuid>` erzeugt SQL;
     über die Management API ausführen (`POST https://api.supabase.com/v1/projects/ugjehptseytjgztzqmfl/database/query`).
     Die Test-UUID steht in der Tabelle `tests`. Nur mit Zustimmung des Benutzers in die echte Datenbank schreiben.
5. In der Vorschau oder auf der Seite prüfen: Lernpfad, Mini-Checks, Simulation.
6. Dem Benutzer kurz melden: was angelegt wurde und welche Inhalte **ohne Quelle** sind.

## Erfahrungen: Was wirklich kam (für „Top 50“ und „Schwer & kurz“ beim nächsten Mal)

### Englisch Vokabeltest Unit 3 und 4 (9. Dez 2026, NBS 2 VocabExtra)
10 Vokabeln, abgefragt in beide Richtungen (↔):
1. water pollution ↔ Wasserverschmutzung
2. deforestation ↔ Abholzung der Wälder
3. to throw away litter ↔ Müll wegwerfen / entsorgen
4. to travel sustainably ↔ nachhaltig / umweltverträglich reisen
5. to prefer eco-tourism ↔ Ökotourismus / umweltfreundlichen Tourismus bevorzugen
6. to cause lung cancer ↔ Lungenkrebs verursachen
7. to suffer from obesity ↔ an Fettleibigkeit leiden
8. prescription drugs ↔ verschreibungspflichtige Medikamente
9. to be more relaxed ↔ entspannter sein
10. to be determined ↔ entschlossen sein

Was man daraus lernt:
- **Nur kurze Ausdrücke**: alle 10 haben höchstens 3 Wörter (ohne „to“). Lange Sätze aus „How to protect“, „Fridays for Future“ oder „Going green at schools“ kamen gar nicht.
- **Quer über beide Units verteilt**: Unit 3 Threats (3), Solutions (2); Unit 4 Risks (2), Teens, Consumerism, Overcoming (je 1). Lehrkraft nimmt also aus fast jedem Kasten 1 bis 3.
- **Trefferquote der Sets**: „Schwer & kurz“ hatte 9 von 10, „Top 50“ nur 6 von 10. Beim nächsten Vokabeltest daher: Top 50 = kurze Ausdrücke (≤ 3 Wörter) gleichmäßig aus allen Kästen, nicht nur die „wichtigen“ Kästen. Lange Phrasen weglassen.
- Abgefragt wird beidseitig, also beide Richtungen üben.
