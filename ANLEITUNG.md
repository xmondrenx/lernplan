# Lernplan der Klasse – so richtest du die Website ein

Die Website besteht aus vier Dateien: `index.html`, `style.css`, `app.js` und `config.js`.
Konten, Tests, Material, Quiz und Forum speichert sie in **Supabase**, einem kostenlosen Online-Dienst.
Online steht sie auf **GitHub Pages**, ebenfalls kostenlos.

---

## 1. Supabase-Projekt anlegen

1. Auf <https://supabase.com> gehen, oben rechts **Sign in** (oder **Start your project**) und ein kostenloses Konto anlegen.
2. **New project** klicken.
   - Name: z. B. `lernplan`
   - Database Password: selbst ausdenken und aufschreiben. Die Website braucht es nicht.
   - Region: **Central EU (Frankfurt)**
   - Plan: **Free**
3. **Create new project** klicken und ungefähr 2 Minuten warten.

## 2. Datenbank einrichten

1. Links auf **SQL Editor** klicken, dann **New query**.
2. Den kompletten Inhalt von `setup.sql` hineinkopieren.
3. **Run** klicken. Unten muss **Success. No rows returned** stehen.

Das Skript legt die Tabellen und Zugriffsregeln an, dazu den privaten Speicher für Videos und Bilder.
Es darf auch mehrmals laufen.

## 3. Anmeldung einstellen (wichtig!)

Links auf **Authentication** gehen, dann **Sign In / Providers** öffnen (heißt manchmal nur **Providers**) und dort **Email**:

- **Confirm email**: **ausschalten**. Die Website arbeitet nur mit Benutzername und Passwort, E-Mails werden nicht verschickt.
- **Allow new users to sign up**: **eingeschaltet** lassen.
- **Save** klicken.

Registriert sich die ganze Klasse gleichzeitig im Schul-WLAN und erscheint „Zu viele Versuche“, dann unter **Authentication → Rate Limits** den Wert für Anmeldungen und Registrierungen erhöhen.

## 4. Zugangsdaten in `config.js` eintragen

1. Oben im Projekt auf **Connect** klicken oder **Project Settings → API Keys** öffnen.
2. Kopieren:
   - **Project URL**, z. B. `https://abcdefghijkl.supabase.co`
   - **Publishable key**, beginnt mit `sb_publishable_`. In älteren Projekten heißt er **anon public**.
3. Beides in `config.js` zwischen die Anführungszeichen setzen:

```js
window.LERNPLAN_CONFIG = {
  url: 'https://abcdefghijkl.supabase.co',
  key: 'sb_publishable_…'
};
```

> **Niemals** den **secret**- oder **service_role**-Key eintragen! Der Publishable key darf öffentlich sein,
> denn die Zugriffsregeln aus `setup.sql` schützen die Daten.

## 5. Website online stellen

**So läuft sie jetzt:** auf GitHub Pages unter <https://xmondrenx.github.io/lernplan/>
(Repository `xmondrenx/lernplan`). Zum Ändern eine Datei im Repository bearbeiten und speichern (Commit).
Nach etwa 1 Minute ist die neue Version online.

**Alternative: Netlify Drop**

1. <https://app.netlify.com/drop> öffnen.
2. Den Ordner `lernplan-website` auf die Seite ziehen.
3. Du bekommst einen Link wie `https://irgendwas-123.netlify.app`.

Ohne Netlify-Konto bleibt die Seite nur kurz online. Leg ein kostenloses Konto an und übernimm die Seite (**Claim site**), dann bleibt sie dauerhaft. Unter **Site configuration → Change site name** kannst du einen schöneren Namen wählen.

Zum Ändern lädst du später unter **Deploys** einfach den ganzen Ordner neu hoch.

## 6. Admin-Konto anlegen und Klasse einladen

1. Die Website öffnen, **Konto erstellen** wählen.
2. Als Benutzername **`admin`** eintragen, dazu dein Passwort. **Mach das zuerst, bevor du den Link teilst!**
   Das Konto `admin` ist automatisch Admin und sofort freigeschaltet.
3. Den Link an die Klasse schicken. Alle erstellen ihr eigenes Konto mit Benutzername und Passwort.
4. Neue Konten erscheinen bei dir unter **Dashboard → Konten**. Dort **Freischalten** klicken.
   Ein gelbes Zählerchen in der Navigation zeigt, wie viele Konten warten.

---

## So benutzt du das Dashboard

- **Dashboard → Tests**: Unter „Neuer Test“ Fach, Art, Datum, Thema und „Was drankommt“ eintragen.
  Danach öffnet sich sofort die Seite für die Inhalte.
- **Inhalte** eines Tests:
  - **Video**: Datei hochladen (MP4 oder WebM, höchstens 50 MB) oder einen Link eintragen, z. B. YouTube.
  - **Bild**: JPG, PNG, WebP oder GIF hochladen.
  - **Notizen**: Titel und Text schreiben **oder** eine PDF-Datei hochladen (höchstens 50 MB).
    Eine Leerzeile beginnt einen neuen Absatz, Links mit `https://` werden anklickbar.
  - **HTML-Quiz**: Eine `.html`-Datei hochladen oder den HTML-Code einfügen (höchstens 500 KB).
    Das Quiz erscheint auf der Testseite unter „Quiz“. Es läuft in einem abgeschotteten Rahmen
    und kommt nicht an Konten oder Daten der Seite. Mit **Groß anzeigen** füllt es den ganzen Bildschirm.
    Wer fertig ist, hakt es ab.
  - **Quiz mit eigenen Fragen** (aufklappen): Fragen in diesem Format eintragen:

    ```
    Was ist 3 · 4?
    + 12
    - 7
    - 34
    > Drei Vierer sind zwölf.

    Nächste Frage …
    ```

    `+` steht vor der richtigen Antwort, `-` vor jeder falschen und `>` vor einer Erklärung (freiwillig). Zwischen zwei Fragen kommt eine Leerzeile.

    **Mit KI vorschlagen** schreibt 5 Fragen aus Thema, „Was drankommt“ und deinen Texten ins Feld. Prüf sie und klick dann **Quiz speichern**.
  - **Lernfortschritt der Klasse**: Unten auf der Inhalte-Seite siehst du, wie weit jedes Mitglied bei diesem Test ist.
- **Dashboard → Konten**: Konten freischalten, ablehnen, sperren oder zum Admin machen.
  **Hochladen erlauben** macht ein Konto zum **Uploader**: Es sieht oben „Hochladen“, legt Tests an
  und fügt Videos, Bilder, Notizen und Quiz hinzu. Löschen und ändern kann es nur seine eigenen Sachen.
  Alle anderen Mitglieder können nur ansehen, üben, die KI fragen und im Forum schreiben.
  **Name ändern** setzt den Namen, den alle sehen (auch deinen eigenen). Angemeldet wird weiter mit dem alten Benutzernamen.
  Feld leer lassen = wieder der Benutzername.
- **Dashboard → Klasse**: Den Klassennamen eintragen. Er steht dann oben auf der Startseite.

Für alle anderen zeigt die Startseite die anstehenden Tests mit ihrem Lernfortschritt. Ein Klick auf einen Test öffnet seine Seite:

- **Lernmaterial** (Videos, Bilder, Notizen, PDFs): Unter jedem Material steht **Als gelernt abhaken**.
- **Dein Lernfortschritt**: Balken oben auf der Testseite. Er zählt abgehakte Materialien und jedes Quiz, das einmal mit mindestens 80 % geschafft wurde.
- **KI-Lernhelfer**: Fragen zum Stoff stellen. Eigener Reiter **KI** oben: Allgemein, pro Test oder pro Abschnitt. Die KI kennt alle anstehenden Tests, den Lernstoff (Lektionen, Karten, Fragen, Texte) und die Seite.
- **Quiz**: HTML-Quiz und Quiz mit eigenen Fragen.

---

## 7. KI einschalten (OpenRouter, kostenlos)

Die KI läuft über die Supabase-Funktion `ki`. Dein OpenRouter-Schlüssel liegt **nur in Supabase**, nie auf der Website oder bei GitHub.

1. Auf <https://openrouter.ai> anmelden, oben rechts **Keys** öffnen und **Create Key** klicken (Name z. B. `lernplan`).
   Den Schlüssel kopieren, er beginnt mit `sk-or-`.
2. Der Schlüssel liegt im Supabase **Vault** unter `lernplan_openrouter` (schon eingerichtet).
   Neuen Schlüssel eintragen: im SQL Editor `select vault.update_secret((select id from vault.secrets where name='lernplan_openrouter'), 'sk-or-…');`
   Alternativ als Secret `OPENROUTER_API_KEY` unter **Edge Functions → Secrets** (hat Vorrang).
4. Fertig. Auf einer Testseite unter **KI-Lernhelfer** eine Frage stellen.

Gut zu wissen:

- **Limits**: Ein Gratis-Konto bei OpenRouter erlaubt **50 KI-Anfragen pro Tag für alle zusammen** (20 pro Minute).
  Wer einmal 10 $ Guthaben kauft, bekommt 1000 pro Tag (die Gratis-Modelle kosten trotzdem nichts).
  Zusätzlich hat jede Person 30 Fragen pro Tag. Die Zahl steht in `setup.sql` bei `grenze`.
- **Datenschutz**: Kostenlose Modelle dürfen Anfragen speichern. Deshalb keine Namen, Adressen oder anderes Persönliches eingeben.
- **Fehlermeldung mit „OpenRouter: …“**: Der Text in Klammern sagt, was OpenRouter stört.
  Steht dort etwas von *data policy* oder *privacy*, dann bei OpenRouter unter **Settings → Privacy** die kostenlosen Modelle erlauben.
- **Modelle**: Die Funktion holt die Liste der Modelle live von OpenRouter und nimmt **nur kostenlose** (`:free` und Preis 0).
  Wird ein Modell kostenpflichtig, fällt es automatisch raus. Ist eins ausgelastet, wird es 15 Minuten ausgelassen und das nächste genommen.
  und OpenRouter bekommt einen Höchstpreis von 0 $ mit. Es können also keine Kosten entstehen.
- Der Code der Funktion liegt in `supabase/functions/ki/index.ts`.

---

## Lernbereich und Lerninhalte

Jeder Test hat einen Lernbereich mit Start, Themen, Üben und Testsimulation.
Themen, Lektionen, Fragen und Karteikarten kommen als JSON dazu: im Dashboard den Test öffnen, dann „Lerninhalte importieren“.
Das Format und die Regeln (vor allem: Quellen nie erfinden) stehen in `tests/CLAUDE.md`. Claude kann die Datei aus deinem Material erstellen.
Bei jedem Inhalt gibt es „Im Forum fragen“. Der Beitrag zeigt dann den Inhalt mit Quelle.

## Fragen-Bereich und Testniveau
Unter **Üben → Fragen-Bereich** stehen alle Fragen eines Tests. Man filtert nach **Leicht, Mittel, Schwer** und **Testniveau** (so wie es im echten Test kommt), nach Thema und danach, ob man eine Frage noch nicht, falsch oder richtig beantwortet hat. Antippen öffnet die Frage zum Beantworten, „Als Quiz starten“ fragt die Auswahl ab. Die Anzeige „Testniveau“ auf der Start-Seite zeigt, wie viele Testfragen man richtig hat: ab 80 % ist man gut vorbereitet. Die Stufe steht bei jeder Frage in der JSON-Datei (`stufe`).

## Spiele

- Unter **Üben → Spiele**: Memory, Sortieren, Gleichungen ausgleichen, Atom-Baukasten und Blitzrunde (60 Sekunden). Bestwerte werden gespeichert.
- Neue Spiele kommen wie Lerninhalte per JSON (Typ `spiel`, siehe `tests/CLAUDE.md`).

## Klasse: Wo stehen die anderen?

- Im Lernbereich unter **Klasse**: ein Berg mit allen. Unten Start, oben der Test. Nach oben scrollen zeigt, wer schon weiter ist.
- Sichtbar sind nur Prozent und Lern-Serie. Wer das nicht will: Einstellungen → Klasse → ausschalten.

## App und Mitteilungen

- **Zum Homebildschirm:** Profil oben rechts → „Zum Homebildschirm“. iPhone: in Safari Teilen → „Zum Home-Bildschirm“.
- **Glocke** oben: neue Tests, neues Material, Forum, Antworten an dich, Tests in den nächsten 3 Tagen.
- **Aufs Handy:** Einstellungen → Mitteilungen → Einschalten. Am iPhone geht das nur in der App vom Homebildschirm.
- Technik: Supabase-Funktion `push`, Schlüssel im Supabase Vault (`lernplan_vapid_public`, `lernplan_vapid_private`, `lernplan_cron`), Tabellen `push_abos` und `push_log`. Die tägliche Erinnerung (16:07 Uhr UTC) läuft per `pg_cron`, Vorlage am Ende von `setup.sql`.

## Gut zu wissen

- **Benutzernamen**: 3 bis 20 Zeichen aus a bis z, 0 bis 9, Punkt, Minus oder Unterstrich, ohne Umlaute und Leerzeichen.
  Groß- und Kleinschreibung spielt beim Anmelden keine Rolle.
  Intern speichert Supabase jedes Konto als `benutzername@<dein-projekt>.supabase.co`.
  Das ist keine echte E-Mail-Adresse, und es wird nichts verschickt.
- **Speicher**: Der kostenlose Plan hat 1 GB für Videos, Bilder und PDFs, eine Datei darf höchstens 50 MB groß sein.
  Lange Videos lädst du bei YouTube als „nicht gelistet“ hoch und trägst den Link ein.
- **Pause**: Benutzt eine Woche lang niemand die Seite, pausiert Supabase das Projekt.
  Dann im Supabase-Dashboard beim Projekt auf **Restore** klicken.
- **Passwort vergessen**: Ein Zurücksetzen per E-Mail gibt es nicht. Lösung: In Supabase unter
  **Authentication → Users** das Konto löschen. Danach registriert sich die Person mit demselben Namen neu,
  und du schaltest sie wieder frei. Ihre Forenbeiträge gehen dabei verloren.
- **Abgelehnte Konten**: „Ablehnen“ entfernt das Profil, der Benutzername bleibt aber belegt.
  Soll er wieder frei werden, das Konto zusätzlich unter **Authentication → Users** löschen.
- **Dein Admin-Passwort** steht in keiner Datei. Gib es niemandem und schreib es nicht in `config.js`.

## WebUntis verbinden
Dashboard → Klasse → **WebUntis**: Server (z. B. `schule.webuntis.com`), Schule, Benutzer und Schlüssel eintragen.
Den Schlüssel gibt es in Untis unter Profil → Freigaben → „Anzeigen“. Er wird nur verschlüsselt in Supabase gespeichert und nie wieder angezeigt.
Danach werden Tests, Schularbeiten und Hausaufgaben alle 3 Stunden automatisch eingetragen. „Jetzt abrufen“ holt sofort. „Trennen“ löscht die Zugangsdaten.
