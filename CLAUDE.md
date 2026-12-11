# Lernplan der Klasse: Projektwissen

Diese Datei gilt für alle Claude-Sitzungen in diesem Projekt. Antworte auf Deutsch, einfach und klar.

## Was das ist
Statische Website für eine Schulklasse: Lernplan (Kalender, wischbar), Tests mit Lernmaterial (Videos, Bilder, Notizen, PDFs), Quiz, KI-Lernhelfer, Forum.
- Online: https://xmondrenx.github.io/lernplan/ (GitHub Pages, Branch `main`, ohne Build-Schritt)
- Repo: `xmondrenx/lernplan`

## Aufbau
- `index.html` lädt `config.js`, supabase-js 2.49.4 (jsDelivr) und `app.js`.
- `app.js`: die ganze App, ein IIFE ohne Framework. Routen über den Hash: `#/` Start, `#/test/<id>`, `#/forum`, `#/post/<id>`, `#/dashboard/<tests|konten|klasse|test/<id>>`, `#/einstellungen`.
  - Zustand in `S`, Seiten werden als HTML-Strings gebaut (`viewStart`, `viewTest`, `viewSettings` …). Klicks über `data-act`, Formulare über einen zentralen `submit`-Handler.
  - Lernbereich pro Test (`#/test/<id>/…`): Unternavigation Start · Themen · Üben · Testsimulation (am Handy unten fest).
    Start zeigt „Als Nächstes“ (`naechstes`: fällige Karten, nächste Lektion, Fehler, neue Karten, Simulation), Cooked-Meter (`cooked`) und Themenkarten.
    Lektion: (Video) → Lesen → Selbst erklären → Mini-Check → „Abschließen & weiter“. Karteikarten nach Leitner (0, 1, 3, 7, 14, 30 Tage).
    Testsimulation: bis 20 Fragen, 1 Minute pro Frage, österreichische Note 1 bis 5.
  - Lerninhalte in den Tabellen `themen` und `inhalte` (feste Text-IDs). Alte Quiz-Fragen zählen mit (ID `<quiz-id>.<index>` oder `id` in der Frage).
  - Lernstand pro Benutzer und Test in `lernstand.daten` (JSON), wird mit `LS0()` zusammengeführt. Beim Speichern (`lsFlush`) erst den Stand vom Konto holen und mit `lsMerge` zusammenführen (mehrere Geräte); beim Schließen sofort speichern. Daraus kommen auch die Flammen (Lerntage in Folge).
  - Vokabel-Sets: Karten mit `daten.sets` (`top50`, `schwer`) erscheinen bei Üben als eigene Reiter (`SETS`, `setCards`, Route `ueben/karten/set:<name>`), nur Deutsch→Englisch, unsichere zuerst.
  - Überall von oben nach unten ziehen lädt neu (Pull to refresh, `.ptr`), außer in Spielen und laufender Simulation.
  - Spiele (`#/test/<id>/ueben/spiel/<id>`, `viewSpiel`): automatisch Meteoritenhagel und Bosskampf aus Karten und Fragen (`autoSp`); Inhalte vom Typ `spiel` (Memory, Sortieren, Gleichungen ausgleichen, Atom-Baukasten, Blitzrunde, Schreiben für Vokabeln mit toleranter Prüfung `vCheck`). Bestwerte im Lernstand unter `spiele`. Format: `tests/CLAUDE.md`.
  - Klasse (`#/test/<id>/klasse`, `viewKlasse`): ein Berg, unten Start, oben der Test. Alle stehen links und rechts vom Weg auf der Höhe ihres Fortschritts. Daten: Tabelle `fortschritt` (nur Prozent, Lektionen, Karten, Serie; `zeigen` blendet aus), geschrieben von `syncFort`. Vorschau-Karte auf Start: `kTeaser`.
  - „KI fragen“ (`startKi`) neben „Im Forum fragen“: öffnet den KI-Reiter mit Test und Thema und schickt eine passende Frage ab.
  - „Im Forum fragen“ (`askBtn`, `bezugFor`, `bezugBox`): hängt eine feste Bezugs-Box an den Beitrag (`posts.bezug`, `posts.inhalt_id`). Ein Trigger verhindert Änderungen.
  - KI im Lernbereich nutzt nur die bestehende Funktion `ki` mit `art: 'frage'`.
  - Kalender: Klick auf einen Tag zoomt hinein (`zoomDay`/`unzoomDay`), erst dort geht es zum Test. Forum-Zahl in der Navigation zählt neue Beiträge seit dem letzten Besuch (`localStorage`).
  - Dashboard → Übersicht (nur Admins, `dashStart`): Kennzahlen, Diagramme (`barChart`), Stand der Klasse pro Test, schwerste Fragen und Karten, Spiele, Forum, sortierbare Personen-Tabelle. Rechnet aus `lernstand` aller (Admins dürfen lesen); KI-Zahlen über `ki_statistik()`.
  - Eigene Einstellungen (Akzentfarbe, Schriftgröße, Wochen im Plan, Schalter) liegen in `localStorage` unter `lernplan-einstellungen` (`P`, `savePrefs`, `applyPrefs`).
  - `window.LERNPLAN_API` ersetzt die Supabase-Anbindung, praktisch zum Testen mit Beispieldaten.
- `style.css`: alle Stile. Schriften: Bricolage Grotesque (Überschriften), Figtree (Text).
- `ANLEITUNG.md`: Anleitung für den Admin. Neue Funktionen dort mit eintragen.
- `setup.sql`: Tabellen, Row Level Security, Speicher-Bucket `material`. Darf mehrfach laufen.
- PWA: `manifest.webmanifest`, `sw.js` (Netz zuerst, Push-Anzeige), `icons/`. „Zum Homebildschirm“ (`install`) im Profilmenü und in den Einstellungen.
- Mitteilungen: Glocke (`mitteilungen`, `bellHtml`) wird aus den geladenen Daten gebaut. Gelesen-Stand (Glocke, Forum) liegt im Konto in `gelesen` (`gelSave`), damit er auf allen Geräten gilt. Web Push: Abo in `push_abos`, nach dem Anlegen ruft `notify(art,id)` die Funktion `push` auf.
- `supabase/functions/push/index.ts`: Edge Function `push`, ohne JWT-Prüfung deployt (`--no-verify-jwt`), prüft selbst. Schlüssel nur im Supabase Vault (`lernplan_vapid_public`, `lernplan_vapid_private`, `lernplan_cron`, gelesen über `push_geheimnis()`). Tägliche Erinnerung: pg_cron-Job `lernplan-erinnerung`. In `config.js` steht nur der öffentliche VAPID-Schlüssel.
- `supabase/functions/ki/index.ts`: Edge Function `ki` (Deno, ohne JWT-Prüfung deployt, prüft selbst), ruft OpenRouter auf. Schlüssel im Supabase Vault (`lernplan_openrouter`, gelesen über `push_geheimnis()`) oder als Secret `OPENROUTER_API_KEY`, nie im Repo.
  Nur Gratis-Modelle: Liste live von OpenRouter (`:free` und Preis 0), Höchstpreis 0 als zweite Sicherung. Fällt ein Modell aus, wird es 15 Minuten gesperrt und das nächste probiert.
  Kontext: alle anstehenden Tests, Infos zur Website und beim gewählten Test Themen, Lektionen, Karten, Fragen (`thema_id`, `inhalt_id` engen ein). 30 Fragen pro Tag (`ki_anfrage`).
- Shorties im Test `#/test/<id>/shorties[/<sid>|gemerkt]` (Reiter in `lnav`, `shSection`, `shFit`, `shPool`; `#/shorties` leitet in den nächsten Test): Lern-Clips zum Hochwischen, automatisch aus Karten (eine Richtung), Fragen (Quiz im Clip, zählt in `lernstand.fragen`) und kurzen Lektions-Absätzen. Likes und Merken in `shorty_reaktion`, Kommentare in `shorty_kommentare`. CSS-Klasse der Clips ist `.shz` (nicht `.sh`, das ist die Abschnittsüberschrift). Doppeltippen auf einen Clip liked ihn (`shTap`, Herz `.shheart`). Shorties: zuerst hochgeladene Videos, danach die automatischen Clips (`shAuto`). Videos: Lernmaterial `kind='shorty'` (Speicher `material`), Upload im Dashboard beim Test (`fShorts`, mehrere Dateien), Reihenfolge nach Titel (numerisch), `shortsOf`, `matsOf` blendet sie aus. Sound aus bis Tippen auf `.shton`.
- Fragen-Bereich `#/test/<id>/ueben/fragen/<filter>` (`viewFragen`, Filter `s=1..4&th=<thema>&st=neu|falsch|richtig`): alle Fragen mit Stufe (`STUFE`: Leicht, Mittel, Schwer, Testniveau; `daten.stufe`, sonst `autoStufe`), direkt beantworten (`fpick`), „Als Quiz starten“ (`fquiz`, Quiz-Modus `bank`). Testniveau-Anzeige `bereitHtml` auf Start und Üben.
- Notizen im Test `#/test/<id>/notizen[/alle|wichtig|allgemein|<thema>]` (`viewNotizen`, `noteAct`, Tabelle `notizen`, nur eigene sichtbar). Hinzufügen: eigenes Feld, `data-act=noteref` bei `askBtn`, `kinote` unter KI-Antworten, markierter Text → Knopf `.selnote` (`noteCtx`).
- Ladescreen: Markup steht in `index.html` UND in `showBoot` (gleich halten).
- KI-Reiter `#/ki[/<test>[/<thema>]]` (`viewKi`): Chat mit Auswahl Allgemein, Test und Abschnitt. Verlauf in `sessionStorage`. Thema-Seiten haben „KI zu diesem Thema“.
- KI im Forum: `kiForum(post,kommentar)` ruft `ki` mit `art: 'forum'`; die Funktion speichert die Antwort selbst als Kommentar mit `ki = true` (Autor = wer gefragt hat). Nur service_role darf `ki` setzen (Trigger `comments_ki_schutz`). Neuer Beitrag: Haken „KI antwortet auch“.
- Neue Konten: Trigger `konto_push` auf `profiles` ruft `push` mit `art: 'konto'` auf (nur an Admins). In der Glocke sehen Admins wartende Konten.
- WebUntis (`supabase/functions/untis/index.ts`): holt Prüfungen (`getExams2017`) und Hausaufgaben (`getHomeWork2017`) per Einmalcode (TOTP aus dem Untis-Schlüssel) und legt Tests an (`tests.untis_id`, Arten Schularbeit/Test/Hausaufgabe). Zugangsdaten nur im Vault `lernplan_untis`, eingetragen im Dashboard → Klasse (`untis_setzen`, nur Admins). pg_cron `lernplan-untis` alle 3 Stunden. Bekannte Einträge: nur Datum und Art werden nachgezogen. Keine Doppelten: gleicher Tag und gleiches Fach wird verknüpft oder übersprungen. Ferien und Feiertage in `ferien` (Kalender: `ferOf`).
- Admins sehen außerhalb des Dashboards dasselbe wie alle anderen (keine Verwalten-Knöpfe auf Start oder im Test).

## Tests einrichten
Wie Claude Themen, Lektionen, Fragen und Karten für einen Test anlegt: **`tests/CLAUDE.md`**. Quellen nie erfinden.

## Supabase
- Projekt-Ref: `ugjehptseytjgztzqmfl` (URL `https://ugjehptseytjgztzqmfl.supabase.co`)
- In `config.js` steht nur der öffentliche Publishable Key. Niemals `service_role`- oder Secret-Keys ins Repo.
- Rollen: `admin`, Uploader (`can_upload`), Mitglied. Profile ändert nur der Admin. Klassen-Einstellungen in der Tabelle `settings` (`klasse`, `untertitel`, `hinweis`).

## Design-Regeln
- Dunkles Design: Grund `#08090f`, Karten `#131624`, Akzent Orange `#ec9238` (`--acc`, Standard; wählbar in den Einstellungen), jedes Fach hat eine gedämpfte Farbe (`SUBJ` in `app.js`).
- Kleine bis mittlere Rundungen (8 bis 16 px), Überschriften maßvoll.
- Flach: **kein** Glow/Leuchten, keine Farbverläufe, kein Glassmorphism/Blur, keine Leucht-Schatten. Das Karoraster im Hintergrund bleibt.
- Muss auf dem Handy gut aussehen (bei 390 px prüfen): nichts abgeschnitten, Kopfleiste einzeilig.
- Texte auf Deutsch, kurz. Beschreibungen nur wenn nötig, höchstens ein kurzer Satz.
- Keine langen Gedankenstriche (– oder —) in Texten, Bindestriche sparsam.

## Veröffentlichen

- **Selbstständig veröffentlichen ist ausdrücklich erwünscht** (Wunsch des Repo-Besitzers xmondrenx):
  Ist eine Änderung fertig und geprüft (siehe unten), committe sie und pushe sie auf `main`, ohne extra nachzufragen.
  Danach kurz sagen, was live gegangen ist.
- **Jeder Push auf `main` geht sofort live** auf https://xmondrenx.github.io/lernplan/ (GitHub Pages, nach etwa 1 Minute).
- Vor dem Push: `node --check app.js` muss fehlerfrei durchlaufen. Die Seite einmal lokal öffnen (z. B. `python -m http.server`) und in der Browser-Konsole auf Fehler prüfen.
- Größere Umbauten lieber auf einem eigenen Branch mit Pull Request, damit der andere drüberschauen kann.
- Vor dem Arbeiten `git pull`. Hier arbeiten zwei Leute am selben Repo.

## Niemals

- Keine geheimen Schlüssel ins Repo: kein `service_role`- oder `sb_secret_`-Key, kein OpenRouter-Key (`sk-or-…`), keine Passwörter.
  In `config.js` gehört nur der öffentliche Publishable key (`sb_publishable_…`).
  Der OpenRouter-Key liegt nur als Secret `OPENROUTER_API_KEY` in Supabase.
- Keine echten E-Mail-Adressen oder Namen von Schülern in Dateien schreiben.
- Hochgeladenes HTML (HTML-Quiz) nur im Rahmen mit `sandbox` **ohne** `allow-same-origin` anzeigen, sonst käme es an die Anmeldung.
- Nutzertexte immer mit `esc()` ausgeben, nie roh als HTML.

## Rollen auf der Website

- `admin`: alles, inklusive Konten freischalten.
- Uploader (`profiles.can_upload`): legt Tests an, lädt Material hoch, ändert und löscht nur Eigenes (`created_by`).
- Mitglied: ansehen, üben, abhaken, KI fragen, Forum.

## Arbeiten
- Nach Änderungen: `node --check app.js`.
- Neue Tabellen oder Spalten nur als Ergänzung am Ende von `setup.sql` (muss mehrfach laufen können), immer mit Row Level Security. Einspielen im Supabase SQL Editor oder, mit Token, über die Management API.
- Ansicht prüfen: Seite mit `window.LERNPLAN_API` (Beispieldaten) laden und mit Playwright bei 1440 px und 390 px Breite ansehen.
- Supabase-Funktion prüfen: `deno check supabase/functions/ki/index.ts`.
