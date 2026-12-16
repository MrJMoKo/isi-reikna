# Arbeitsregeln für Claude in diesem Projekt (ISI reikna)

Lern-App zum Rechnen üben für ein Volksschulkind (Österreich), hauptsächlich auf dem iPad im Querformat.
Vollständiger Projektstand, Verlauf und alle Entscheidungen: **UEBERGABE.md** (zuerst lesen).

## Zusammenarbeit
- Immer auf **Deutsch** antworten (österreichische Begriffe: Volksschule, Rechnungsarten).
- **Vor jeder Umsetzung Rückfragen stellen**: nummerierte Liste, zu jeder Frage eine *Empfehlung*. Der Auftraggeber
  antwortet oft mit „passt“ oder „Deine Empfehlung“. Erst nach Antwort umsetzen.
- Bei Formulierungen, die das Kind sieht (Stufennamen, Texte), Auswahl mit Vorschlägen anbieten.
- Mehrdeutige Anforderungen nicht raten, sondern nachfragen (z. B. Grenzen wie „1–5“ vs. „5–7“).
- Nach der Umsetzung kurz berichten: was geändert, was getestet, was nicht getestet (echtes iPad kann Claude nicht testen).

## Ablauf einer Änderung
1. Umsetzen in `index.html`, `app.css`, `app.js` (kein Framework, kein Build).
2. Testen: `node tests/pruefung.js` (muss „Alle Prüfungen bestanden“ melden), bei sichtbaren Änderungen zusätzlich
   Screenshots mit Playwright in 1180 × 820 (großes iPad) und 1024 × 670 (9,7-Zoll-iPad), hell und dunkel.
   Neue Funktionen in `tests/pruefung.js` ergänzen.
3. Versionsnummer erhöhen: Kopfkommentar in `app.js` und `ISI reikna · Version x.y` in `index.html` (Elternbereich).
4. `README.md` aktualisieren (Funktionen, Stufen-Tabelle, offene Verbesserungen, Erweiterungen).
5. Commit **direkt auf `main`** und pushen – so freigegeben; GitHub Pages veröffentlicht `main` automatisch
   unter https://mrjmoko.github.io/isi-reikna/. Commit-Autor: `MrJMoKo <MrJMoKo@users.noreply.github.com>`.
6. Zugehörige Issues mit Kommentar („Umgesetzt in Version x.y (Commit)“) schließen. Issues, die nur am echten Gerät
   prüfbar sind (z. B. Darstellung am iPad), erst nach Bestätigung des Auftraggebers schließen.

## GitHub-Issues
- Anlegen/ändern über die REST-API (`gh api repos/MrJMoKo/isi-reikna/issues …`); GraphQL (`gh issue create`) ist in
  Claude-Code-Cloud-Sitzungen gesperrt. Issue-Text als JSON-Datei mit `--input` übergeben (Umlaute, Zeilenumbrüche).
- Labels: `bug`, `enhancement`, Priorität `prio 1` / `prio 2` / `prio 3` (nur setzen, wenn genannt; sonst nachfragen).
- Issues können über die API nicht gelöscht werden – nur schließen; Löschen macht der Auftraggeber in GitHub.

## Technische Leitplanken
- Muss per Doppelklick auf `index.html` laufen (file://): keine ES-Module, kein fetch auf lokale Dateien,
  Bilder/Schriften über relative Pfade.
- **iPadOS 15 muss funktionieren** (9,7-Zoll-iPad mit iPadOS 15.8): keine `cqi`-Einheiten und kein `color-mix()`
  direkt verwenden. Größen relativ zur App-Breite immer als `calc(N * var(--cq))`; Farben als feste Tokens in `:root`
  (hell) und den beiden Dunkel-Blöcken.
- Daten in `localStorage` unter `isi-reikna-daten` (Version 2). Bei Formatänderungen `migriere()` in `app.js`
  erweitern und alte Daten testen.
- Neue Rechenart/Stufe: in `RECHENARTEN` (Name, Zeichen, CSV-Zeichen, `stufenReihe`, Stufentexte) und `modusAus()`
  (Gruppen für die Gleichverteilung, `erzeuge` oder `festeRunde`, eigener `key` pro Übungsart).
- Rechenzeichen werden über `zeichenHtml()` orange dargestellt; das ÷ ist das Minuszeichen mit zwei Punkten per CSS.
- Kindgerecht: große Tasten, wenig Text, freundliche Rückmeldungen, nichts Bedrohliches.
