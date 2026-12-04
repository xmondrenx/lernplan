# Lernplan der Klasse – Hinweise für Claude

Lern-Website einer Schulklasse: kommende Tests, Material (Videos, Bilder, Notizen, PDF, HTML-Quiz), Quiz, Forum, KI-Lernhelfer.
Antworte auf Deutsch.

## Aufbau

- Statische Seite ohne Build-Schritt: `index.html`, `style.css`, `app.js`, `config.js`.
- Backend ist Supabase (Datenbank, Anmeldung, Dateispeicher). Projekt-Ref: `ugjehptseytjgztzqmfl`.
- `setup.sql` beschreibt die ganze Datenbank inklusive Zugriffsregeln (Row Level Security). Das Skript darf mehrmals laufen.
- `supabase/functions/ki/index.ts` ist die Supabase-Funktion für die KI (OpenRouter).
- `ANLEITUNG.md` ist die Anleitung für den Admin. Neue Funktionen dort mit eintragen.

## Veröffentlichen

- **Selbstständig veröffentlichen ist ausdrücklich erwünscht** (Wunsch des Repo-Besitzers xmondrenx):
  Ist eine Änderung fertig und geprüft (siehe unten), committe sie und pushe sie auf `main`, ohne extra nachzufragen.
  Danach kurz sagen, was live gegangen ist.
- **Jeder Push auf `main` geht sofort live** auf https://xmondrenx.github.io/lernplan/ (GitHub Pages, nach etwa 1 Minute).
- Vor dem Push: `node --check app.js` muss fehlerfrei durchlaufen. Die Seite einmal lokal öffnen (z. B. `python -m http.server`) und in der Browser-Konsole auf Fehler prüfen.
- Größere Umbauten lieber auf einem eigenen Branch mit Pull Request, damit der andere drüberschauen kann.
- Vor dem Arbeiten `git pull`. Hier arbeiten zwei Leute am selben Repo.

## Datenbank und KI-Funktion

- Änderungen an der Datenbank kommen als neuer Abschnitt ans Ende von `setup.sql` (wiederholbar: `if not exists`, `drop policy if exists` …).
  Ausgeführt werden sie im Supabase-Dashboard im SQL Editor. Dafür braucht man Zugang zum Supabase-Projekt. Den hat nur der Admin.
- Neue Tabellen bekommen immer Row Level Security mit passenden Regeln. Nie eine Tabelle ohne RLS lassen.
- Die KI-Funktion wird im Supabase-Dashboard unter Edge Functions bereitgestellt (auch nur mit Supabase-Zugang).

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
