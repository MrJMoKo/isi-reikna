# Übergabe: ISI reikna

Stand: 16.12.2026 · Version **0.7** · letzter Code-Commit `d82d97e` auf `main`

Dieses Dokument enthält alles, was für die Weiterarbeit in einem neuen Claude-Account nötig ist: Ziel, Verlauf,
alle getroffenen Entscheidungen, Technik, offene Punkte und einen Startprompt. Die Arbeitsregeln für Claude stehen
kurz gefasst in `CLAUDE.md` (wird von Claude Code automatisch gelesen).

---

## 1. Auf einen Blick

| | |
|---|---|
| Projekt | Lern-App „ISI reikna“ zum Rechnen üben (Plus, Minus, Mal, Dividieren) für ein Volksschulkind |
| Gerät | iPad im Querformat (großes iPad und 9,7-Zoll-iPad mit iPadOS 15.8), getestet auch am PC und Handy |
| Repository | https://github.com/MrJMoKo/isi-reikna (öffentlich) |
| Live-Version | https://mrjmoko.github.io/isi-reikna/ (GitHub Pages, veröffentlicht automatisch `main`) |
| Issues | https://github.com/MrJMoKo/isi-reikna/issues |
| Technik | Reines HTML/CSS/JavaScript, kein Framework, kein Server; Daten im Browser (localStorage) |
| Tests | `node tests/pruefung.js` (Logik aller Übungsarten + Bedienung + alte Daten + iPadOS 15) |

---

## 2. So übernimmst du das Projekt in den neuen Claude-Account

1. **GitHub verbinden:** Im neuen Account unter https://claude.ai/connect-github das GitHub-Konto `MrJMoKo`
   verbinden und die **Claude GitHub App** für das Repository `isi-reikna` freigeben
   („Only select repositories“ → `isi-reikna`, oder „All repositories“).
2. **Neue Claude-Code-Sitzung** (claude.ai/code) mit dem Repository `MrJMoKo/isi-reikna` starten.
   Claude liest `CLAUDE.md` automatisch.
3. **Startprompt** aus Abschnitt 3 einfügen.
4. Optional: Im alten Account veröffentlichte Vorschauseiten (Mockup, Icon-Entwürfe) sind privat und im neuen
   Account nicht sichtbar. Ihr Inhalt liegt im Repository: `mockup/index.html` und `entwuerfe/icon-entwuerfe.html`
   (beide lassen sich per Doppelklick im Browser öffnen).
5. Aufräumen (optional, nur im GitHub-Konto möglich): Issue #2 ist geschlossen und kann gelöscht werden
   (Issue öffnen → rechte Seitenleiste ganz unten „Delete issue“).

---

## 3. Startprompt für den neuen Account (zum Kopieren)

```text
Wir arbeiten an der Lern-App „ISI reikna“ im Repository MrJMoKo/isi-reikna weiter.
Bitte lies zuerst UEBERGABE.md und CLAUDE.md vollständig. Dort stehen Ziel, Verlauf, alle bisherigen
Entscheidungen, die Arbeitsweise (vor jeder Umsetzung Rückfragen mit Empfehlung, danach testen, Version erhöhen,
README pflegen, direkt auf main pushen, Issues per REST-API) und die offenen Punkte.
Führe danach einmal `node tests/pruefung.js` aus und bestätige mir kurz den Stand (Version, offene Issues).
Dann besprechen wir den nächsten Schritt.
```

---

## 4. Ausgangsauftrag (Kurzfassung)

Software für ein Volksschulkind zum Üben des kleinen 1×1 auf einem Tablet, plattformunabhängig:
Name eingeben → Zufallsaufgaben, Zahlenreihen über max. 100 Übungen gleichmäßig verteilt → Eingabe wird geprüft,
Erfolgs- bzw. Falschmeldung, falsch gelöste Rechnung kommt nicht gleich wieder → nach 10 Rechnungen Zusammenfassung
mit Belohnungsbild je nach Erfolgsquote, Gesamtdauer, schnellste und langsamste Antwort → Ergebnisse für Eltern
gespeichert, Detailansicht mit allen Rechnungen, Dauer und Ergebnis.
Vorgehen laut Auftraggeber: erst Form/Setup/Design besprechen, dann Mockup, dann Prototyp; Technik und Design
möglichst einfach und pragmatisch; **vor jeder Umsetzung weiterführende Fragen stellen**.

Ursprünglich geplante Erweiterungen: Eltern-Dashboard (beste/schlechteste Reihen über die letzten 30 Übungen),
Auswahl der Rechenart, mehrere Kinder getrennt im Dashboard, Schwierigkeitsgrad. Rechenart und Schwierigkeit sind
inzwischen umgesetzt (mit geänderter Definition, siehe 6.3).

---

## 5. Verlauf (Versionen)

| Version | Inhalt |
|---|---|
| Mockup | Klickbares Mockup (4 Bildschirme, Belohnungsbilder selbst gezeichnet), 2 Runden Feedback |
| 0.1 | Prototyp: Name, Countdown, 10 Mal-Aufgaben mit Gleichverteilung, Rückmeldung mit Auto-Weiter, Abbruch mit Rückfrage, Belohnung, Elternbereich mit PIN, Export/Import |
| 0.2 | Plusrechnen und Schwierigkeitsstufen, Auswahl-Bildschirm, Gleichverteilung pro Kind und Übungsart |
| 0.2.1 | Kompatibilität iPadOS 15 (9,7-Zoll-iPad), Logo-Farben |
| 0.3 | Vorbereitung Minus/Dividieren: Rechenarten in zwei Zeilen, Plus „Einfach“ bis 10, „Meine Wahl“, orange Rechenzeichen |
| 0.4 | Minusrechnen |
| 0.5 | Fortschrittskreis sofort gefärbt (#1), Malreihe in Reihenfolge mit 11 Aufgaben (#7) |
| 0.6 | Dividieren mit Zeichen ÷ (#6) |
| 0.7 | Neues App-Icon („ISI“ mit Balken), neue Logo-Farben |
| (Übergabe) | `CLAUDE.md`, `UEBERGABE.md`, `tests/pruefung.js`, `entwuerfe/icon-entwuerfe.html` ergänzt, kein App-Code geändert |

---

## 6. Alle Entscheidungen (verbindlich)

### 6.1 Form, Setup, Hosting
- Web-App (HTML/CSS/JS) ohne Server; läuft per Doppelklick auf `index.html` (Windows 11, Edge/Chrome) und über
  GitHub Pages auf dem iPad („Zum Home-Bildschirm“).
- Hosting zunächst über Git/GitHub Pages; Ziel später eigener Webserver/Domain bzw. App (Erweiterung 5).
- Daten nur lokal im Browser (localStorage) – mittelfristig sollen sie gesichert und auf mehreren Geräten abrufbar
  sein (Issue #11, Voraussetzung für das Dashboard).
- Änderungen gehen **direkt auf `main`** (vom Auftraggeber so freigegeben).

### 6.2 Ablauf und Bedienung
- Startbildschirm: Name eingeben, **zuletzt verwendeter Name vorausgefüllt**; Text: „Übe das Rechnen mit allen
  Rechnungsarten.“ (Hinweis auf Rundenlänge wurde entfernt).
- Danach Auswahl-Bildschirm: Rechenart in zwei Zeilen **Plus | Minus** und **Mal | Dividieren**, darunter die
  Schwierigkeit, rechts Details/Optionen; letzte Auswahl vorausgewählt. Danach **Countdown 3 – 2 – 1**.
- Eingabe über eigenes großes Ziffernfeld (auch Tastatur am PC).
- Rückmeldung: richtig → automatisch weiter nach **2 s**, falsch → **Lösung zeigen**, weiter nach **5 s**;
  „Weiter“-Taste bleibt. Fortschrittskreis wird **sofort** grün/rot.
- Eine falsch gelöste Rechnung kommt in derselben Runde nicht mehr (keine Aufgabe doppelt pro Runde).
- Uhr läuft nur im Hintergrund (kein sichtbarer Zeitdruck). Töne an, mit Stumm-Taste.
- Abbrechen (✕) mit Rückfrage; abgebrochene Runden werden mit bisherigen Antworten gespeichert (z. B. 0/0, 9/9);
  das Kind sieht „Runde abgebrochen“.
- Rundenlänge 10; Ausnahme **Malrechnen · Einfach: ganze Reihe 0 × r … 10 × r = 11 Aufgaben, aufsteigend**.

### 6.3 Rechenarten und Stufen

| Rechenart | Einfach | Standard | 3. Stufe |
|---|---|---|---|
| Plus | Ergebnisse bis 10 | Ergebnisse bis 100 | **Meine Wahl**: höchstes Ergebnis 20/50/100/200/500/1000 |
| Minus | Zahlen bis 10 | Zahlen bis 100 | **Meine Wahl**: höchste Ausgangszahl 20/50/100/200/500/1000 |
| Mal | eine Reihe 0er–10er, aufsteigend, 11 Aufgaben | alle Reihen 0–10 | **Schwierig**: Reihen 5–10, Ergebnis > 25 |
| Dividieren | eine Reihe 1er–10er, aufsteigend r ÷ r … 10r ÷ r (ohne 0 ÷ r), 10 Aufgaben | alle Reihen 1–10 | **Schwierig**: Reihen 5–10, erste Zahl > 25 |

- Zahlen 0 bis 10 beim kleinen 1×1. **Der zweite Faktor bestimmt die Reihe** (1 × 10 = 10er-Reihe); bei Division
  der Teiler.
- Minus: Ergebnis **nie kleiner als 0**; Grenze gilt für die Ausgangszahl.
- Division: nie durch 0, immer ohne Rest, Ergebnis ganze Zahl 0–10; 0 ÷ r nur selten bei Standard.
- Plus/Minus: ca. die Hälfte mit Zehnerübergang (bei „bis 10“ kaum möglich), „+ 0“/„− 0“/Ergebnis 0 selten (~5 %).
- **Gleichverteilung** über die letzten 100 Rechnungen, **pro Kind (Name, Groß/Klein egal) und pro Übungsart**
  (eigene Statistik je Rechenart/Stufe/Reihe/Höchstwert, damit sich Stufen nicht verzerren). Mal/Division: nach
  Reihe; Plus: nach Ergebnisbereich; Minus: nach Ausgangszahl-Bereich (bis zu 10 Bereiche).
- Die frühere Definition aus dem Ausgangsauftrag (einfach: Reihen 0–5 überproportional usw.) gilt **nicht mehr**.

### 6.4 Belohnung und Ergebnis
| Richtig | Figur | Sterne |
|---|---|---|
| 10 (bzw. 10–11 bei ganzer Malreihe) | Kaffi (Pferd) | 5 |
| 8–9 | Flauschi (Hundewelpe) | 4 |
| 5–7 | Buh (Geist) | 3 |
| 1–4 | Pingu (Pinguin) | 2 |
| 0 | Rexi (T-Rex) | 1 |

- Gleiche Figuren und Grenzen für alle Rechenarten. Nur verdiente Sterne, zentriert unter dem Bild.
- Bilder selbst gezeichnet (SVG in `bilder/`); später soll es eine Bilderauswahl für Eltern geben.
- Ergebnis zeigt Übungsart, Anzahl richtig, Gesamtdauer, schnellste und langsamste Antwort.
  Bei 10 von 11 heißt es „Fantastisch“, „Perfekt“ nur bei allen richtig.

### 6.5 Elternbereich
- Geschützt mit **PIN** (Start-PIN `1234`), PIN ändern; „PIN vergessen?“ setzt nach einer Rechenfrage für
  Erwachsene auf 1234 zurück, Daten bleiben.
- Übersicht: Datum, Kind, Übung (Rechenart + Stufe), Ergebnis, Dauer, **Ø Antwortzeit**, schnellste, langsamste.
- Detailansicht: jede Rechnung mit Reihe bzw. Zehnerübergang, Eingabe, Lösung, richtig/falsch, Dauer.
- Export als Sicherung (.json) und für Excel (.csv), Import einer Sicherung.

### 6.6 Gestaltung
- Freundlich, ruhige Pastellfarben, große runde Schrift (Fredoka für Überschriften, Nunito für Text, lokal
  eingebunden), große Tasten; heller und dunkler Modus.
- **Logo** „ISI reikna“: beide **I blau**, **S orange**, „reikna“ in Schriftfarbe (dunkel auf hell, weiß auf dunkel).
- **Rechenzeichen überall orange**; Division als **÷** (Minuszeichen mit Punkt darüber und darunter).
- **App-Icon:** blaue Fläche, die beiden I als weiße Balken (so hoch und so dick wie das S), S orange in der Mitte
  (`bilder/app-icon.svg`, `bilder/app-icon-180.png` für den iPad-Startbildschirm). Entwürfe und gewählte Variante:
  `entwuerfe/icon-entwuerfe.html`.
- Hinweis: Das iPad merkt sich ein Startbildschirm-Icon; nach Icon-Änderungen die App vom Startbildschirm entfernen
  und neu hinzufügen (Daten bleiben erhalten).

---

## 7. Technik in Kürze

```
index.html        alle Bildschirme (start, auswahl, countdown, rechnen, abbruch, ergebnis, pin, eltern, detail)
app.css           Gestaltung; Farbtokens in :root + Dunkel-Blöcke; Größen als calc(N * var(--cq))
app.js            Logik; oben CONFIG (Zeiten, Stufen/Belohnungen, Start-PIN, Höchstwerte), RECHENARTEN, modusAus()
bilder/           Figuren, Stern, App-Icon
schriften/        Fredoka, Nunito (OFL-Lizenz)
mockup/           Mockup aus der Planungsphase
entwuerfe/        Icon-Entwürfe inkl. Ladebildschirm-Varianten
tests/pruefung.js automatische Prüfung (Playwright)
```

- **Datenmodell** (localStorage-Schlüssel `isi-reikna-daten`, `version: 2`):
  `{ pin, ton, letzterName, letzteAuswahl: {rechenart, stufe, reihe, max}, uebungen: [ { id, kind, kindKey, start, ende,
  dauerMs, abgebrochen, rechenart, stufe, option, modus, rechnungen: [ { op, a, b, loesung, gruppe, reihe?,
  uebergang?, eingabe, richtig, ms } ] } ] }`. Ältere Daten (0.1/0.2) werden beim Laden durch `migriere()` übernommen.
- **Übungsart (`modus`)**: z. B. `mal|einfach|7`, `plus|individuell|500`, `div|schwierig`; bestimmt die eigene
  Statistik für die Gleichverteilung.
- **iPadOS 15**: kennt `cqi`-Einheiten und `color-mix()` nicht. Deshalb setzt die App `--cq` (1 % der App-Breite)
  per JavaScript, neuere Browser nutzen `1cqi`. Farben sind feste Tokens.
- **Lange Aufgaben** (z. B. 555 + 444) werden automatisch verkleinert (`passeGleichungAn()`), die Spalten bleiben fest.

---

## 8. Offene Punkte

### Offene Issues
| Nr. | Thema | Prio | Stand / Hinweise |
|---|---|---|---|
| #10 | „Elternbereich“ in der Kopfzeile sieht wie eine Taste aus | 2 (Fehler) | Vorschlag: schlichte Beschriftung statt Feld; Namensfeld beim Rechnen mitprüfen |
| #3 | Export: einzelne oder alle Übungen auswählen | 3 | Idee: Auswahlkästchen + „Alle auswählen“ |
| #8 | Divisionszeichen ÷ wirkt unnatürlich | 3 | Rückmeldung: Punkte etwas kleiner, Abstände wirken ungleich (v. a. auf der Taste, dunkler Modus); Alternative: als SVG zeichnen |
| #9 | Erklärungstext auf den Schwierigkeits-Tasten entfernen | 3 | Erklärung steht rechts in den Details |
| #11 | Daten nur lokal im Browser | 3 | Ziel: gesichert, auf mehreren Geräten abrufbar; Voraussetzung für Dashboard; mit Erweiterung 5 planen |
| #12 | Ladebildschirm mit animiertem Icon | – | Zwei Varianten in `entwuerfe/icon-entwuerfe.html`: (1) Balken kreisen um das S, (2) S dreht sich. Offen: Variante, Dauer, wann, überspringbar |

Erledigt: #1, #4, #5, #6, #7; #2 in die Erweiterungen übernommen (geschlossen, kann gelöscht werden).

### Geplante Erweiterungen (README)
1. Eltern-Dashboard: beste und schlechteste Zahlenreihen über die letzten 30 Übungen
2. Mehrere Kinder getrennt im Dashboard (Übungen werden bereits pro Kind gespeichert)
3. Malrechnen: zusätzliche Stufe „Individuell“ (Definition offen)
4. Bilderauswahl für Eltern (aus Bildern im Repository)
5. Hosting auf eigenem Server mit eigener Domain bzw. Umsetzung als App

### Zuletzt besprochen
Version 0.6 (Dividieren) wurde vom Auftraggeber getestet („Tests soweit erfolgreich“). Icon und Logo wurden danach
in Version 0.7 umgesetzt und automatisch geprüft; eine Rückmeldung vom echten iPad zu 0.7 steht noch aus.
Ein nächster Schritt wurde noch nicht festgelegt; naheliegend ist #10 (höchste offene Priorität, kleine Änderung).
