# Lernplan der Klasse: Projektwissen

Diese Datei gilt für alle Claude-Sitzungen in diesem Projekt. Antworte auf Deutsch, einfach und klar.

## Was das ist
Statische Website für eine Schulklasse: Klausurplan, Tests mit Lernmaterial (Videos, Bilder, Notizen, PDFs), Quiz, KI-Lernhelfer, Forum.
- Online: https://xmondrenx.github.io/lernplan/ (GitHub Pages, Branch `main`, ohne Build-Schritt)
- Repo: `xmondrenx/lernplan`

## Aufbau
- `index.html` lädt `config.js`, supabase-js 2.49.4 (jsDelivr) und `app.js`.
- `app.js`: die ganze App, ein IIFE ohne Framework. Routen über den Hash: `#/` Start, `#/test/<id>`, `#/forum`, `#/post/<id>`, `#/dashboard/<tests|konten|klasse|test/<id>>`, `#/einstellungen`.
  - Zustand in `S`, Seiten werden als HTML-Strings gebaut (`viewStart`, `viewTest`, `viewSettings` …). Klicks über `data-act`, Formulare über einen zentralen `submit`-Handler.
  - Kalender: Klick auf einen Tag zoomt hinein (`zoomDay`/`unzoomDay`), erst dort geht es zum Test. Forum-Zahl in der Navigation zählt neue Beiträge seit dem letzten Besuch (`localStorage`).
  - Eigene Einstellungen (Akzentfarbe, Schriftgröße, Wochen im Plan, Schalter) liegen in `localStorage` unter `lernplan-einstellungen` (`P`, `savePrefs`, `applyPrefs`).
  - `window.LERNPLAN_API` ersetzt die Supabase-Anbindung, praktisch zum Testen mit Beispieldaten.
- `style.css`: alle Stile. Schriften: Bricolage Grotesque (Überschriften), Figtree (Text).
- `setup.sql`: Tabellen, Row Level Security, Speicher-Bucket `material`. Darf mehrfach laufen.
- `supabase/functions/ki/index.ts`: Edge Function `ki` (Deno), ruft OpenRouter auf. Schlüssel nur als Supabase-Secret `OPENROUTER_API_KEY`, nie im Repo.

## Supabase
- Projekt-Ref: `ugjehptseytjgztzqmfl` (URL `https://ugjehptseytjgztzqmfl.supabase.co`)
- In `config.js` steht nur der öffentliche Publishable Key. Niemals `service_role`- oder Secret-Keys ins Repo.
- Rollen: `admin`, Uploader (`can_upload`), Mitglied. Profile ändert nur der Admin. Klassen-Einstellungen in der Tabelle `settings` (`klasse`, `untertitel`, `hinweis`).

## Design-Regeln
- Dunkles Design: Grund `#08090f`, Karten `#131624`, Akzent Limette `#b6d82c` (`--acc`, kräftig, aber nicht grell), jedes Fach hat eine gedämpfte Farbe (`SUBJ` in `app.js`).
- Kleine bis mittlere Rundungen (8 bis 16 px), Überschriften maßvoll.
- Flach: **kein** Glow/Leuchten, keine Farbverläufe, kein Glassmorphism/Blur, keine Leucht-Schatten. Das Karoraster im Hintergrund bleibt.
- Muss auf dem Handy gut aussehen (bei 390 px prüfen): nichts abgeschnitten, Kopfleiste einzeilig.
- Texte auf Deutsch, kurz. Beschreibungen nur wenn nötig, höchstens ein kurzer Satz.
- Keine langen Gedankenstriche (– oder —) in Texten, Bindestriche sparsam.

## Arbeiten
- Nach Änderungen: `node --check app.js`.
- Ansicht prüfen: Seite mit `window.LERNPLAN_API` (Beispieldaten) laden und mit Playwright bei 1440 px und 390 px Breite ansehen.
- Supabase-Funktion prüfen: `deno check supabase/functions/ki/index.ts`.
