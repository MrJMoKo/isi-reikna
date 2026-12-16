/* ISI reikna – automatische Prüfung (Logik + Bedienung) im Browser.
   Aufruf aus dem Projektordner:  node tests/pruefung.js
   Voraussetzung: Node.js und Playwright mit Chromium (in Claude-Code-Cloud-Umgebungen vorinstalliert;
   lokal: npm install playwright && npx playwright install chromium).
   Die App wird direkt aus der Datei geöffnet (file://), genau wie beim Doppelklick auf index.html. */
'use strict';
const path = require('path');
const fs = require('fs');
const { chromium } = require('playwright');

const APP = 'file://' + path.resolve(__dirname, '..', 'index.html');
let fehler = 0;
const ok = (bedingung, text) => { console.log((bedingung ? '  ✔ ' : '  ✘ ') + text); if (!bedingung) fehler++; };

(async () => {
  const browser = await chromium.launch();
  const neueSeite = async (opt = {}) => {
    const p = await browser.newPage({ viewport: { width: 1180, height: 820 }, ...opt });
    p.jsFehler = [];
    p.on('pageerror', e => p.jsFehler.push(e.message));
    p.on('console', m => { if (m.type() === 'error') p.jsFehler.push(m.text()); });
    return p;
  };

  /* 1) Aufgaben-Logik aller Übungsarten */
  console.log('1) Aufgaben-Logik (je 30 Runden pro Übungsart)');
  let p = await neueSeite();
  await p.goto(APP);
  const logik = await p.evaluate(() => {
    const modi = [
      { rechenart: 'plus', stufe: 'einfach' }, { rechenart: 'plus', stufe: 'standard' },
      { rechenart: 'plus', stufe: 'individuell', max: 20 }, { rechenart: 'plus', stufe: 'individuell', max: 1000 },
      { rechenart: 'minus', stufe: 'einfach' }, { rechenart: 'minus', stufe: 'standard' },
      { rechenart: 'minus', stufe: 'individuell', max: 50 }, { rechenart: 'minus', stufe: 'individuell', max: 1000 },
      { rechenart: 'mal', stufe: 'einfach', reihe: 7 }, { rechenart: 'mal', stufe: 'standard' }, { rechenart: 'mal', stufe: 'schwierig' },
      { rechenart: 'div', stufe: 'einfach', reihe: 7 }, { rechenart: 'div', stufe: 'standard' }, { rechenart: 'div', stufe: 'schwierig' },
    ];
    const erg = [];
    for (const w of modi) {
      const m = ISI.modusAus(w), kind = 'test-' + m.key, probleme = [];
      const soll = w.rechenart === 'mal' && w.stufe === 'einfach' ? 11 : 10;
      const max = w.stufe === 'einfach' ? 10 : w.stufe === 'standard' ? 100 : w.max;
      let uebergang = 0, anzahl = 0;
      for (let r = 0; r < 30; r++) {
        const runde = ISI.neueRunde(m, kind);
        if (runde.length !== soll) probleme.push(`Rundenlänge ${runde.length} statt ${soll}`);
        if (new Set(runde.map(t => t.a + t.op + t.b)).size !== runde.length) probleme.push('doppelte Aufgabe in einer Runde');
        runde.forEach(t => {
          anzahl++; if (t.uebergang) uebergang++;
          if (t.loesung !== m.rechne(t.a, t.b)) probleme.push(`falsche Lösung ${t.a}${t.op}${t.b}`);
          if (w.rechenart === 'plus' && t.loesung > max) probleme.push(`Plus über ${max}: ${t.a}+${t.b}`);
          if (w.rechenart === 'minus' && (t.loesung < 0 || t.a > max)) probleme.push(`Minus ungültig: ${t.a}-${t.b}`);
          if (w.rechenart === 'mal' && w.stufe === 'schwierig' && (t.b < 5 || t.loesung <= 25)) probleme.push(`Mal schwierig ungültig: ${t.a}×${t.b}`);
          if (w.rechenart === 'div' && (t.b === 0 || !Number.isInteger(t.loesung) || t.loesung > 10)) probleme.push(`Division ungültig: ${t.a}÷${t.b}`);
          if (w.rechenart === 'div' && w.stufe === 'schwierig' && (t.b < 5 || t.a <= 25)) probleme.push(`Division schwierig ungültig: ${t.a}÷${t.b}`);
        });
        if (w.stufe === 'einfach' && (w.rechenart === 'mal' || w.rechenart === 'div')) {
          const erste = runde.map(t => w.rechenart === 'mal' ? t.a : t.loesung);
          if (erste.some((v, i) => i && v <= erste[i - 1])) probleme.push('Reihe nicht aufsteigend');
        }
        ISI.db.uebungen.push({ id: 'sim' + r + Math.random(), kindKey: kind, modus: m.key, rechnungen: runde });
      }
      // Gleichverteilung über die letzten 100 Rechnungen
      const letzte = [];
      for (let i = ISI.db.uebungen.length - 1; i >= 0 && letzte.length < 100; i--) {
        const u = ISI.db.uebungen[i]; if (u.kindKey !== kind) continue;
        for (let j = u.rechnungen.length - 1; j >= 0 && letzte.length < 100; j--) letzte.push(u.rechnungen[j].gruppe);
      }
      const zaehl = {}; letzte.forEach(g => { zaehl[g] = (zaehl[g] || 0) + 1; });
      const werte = Object.values(zaehl), spanne = Math.max(...werte) - Math.min(...werte);
      if (spanne > 2) probleme.push(`ungleich verteilt (${werte.join(' ')})`);
      erg.push({ label: m.label, probleme: [...new Set(probleme)].slice(0, 3), verteilung: werte.join(' '), uebergang: Math.round(100 * uebergang / anzahl) });
    }
    ISI.db.uebungen = ISI.db.uebungen.filter(u => !String(u.id).startsWith('sim'));
    return erg;
  });
  logik.forEach(e => ok(!e.probleme.length, `${e.label}: Verteilung ${e.verteilung}${e.uebergang ? `, Zehnerübergang ${e.uebergang} %` : ''}${e.probleme.length ? ' – ' + e.probleme.join('; ') : ''}`));

  /* 2) Bedienung: ganze Runde, Fortschritt, Ergebnis, Abbruch, Elternbereich, Export */
  console.log('2) Bedienung');
  await p.evaluate(() => localStorage.clear()); await p.reload();
  await p.fill('#name', 'Testkind'); await p.click('#name-form button');
  ok(await p.isVisible('#s-auswahl'), 'Nach dem Namen erscheint die Auswahl');
  await p.click('[data-rechenart="plus"]'); await p.click('[data-stufe="standard"]'); await p.click('#a-start');
  await p.waitForSelector('#s-rechnen:not([hidden])', { timeout: 6000 });
  for (let i = 0; i < 10; i++) {
    const t = await p.evaluate(() => document.querySelector('#task').textContent);
    const [a, , b] = t.split(' '); const loesung = Number(a) + Number(b);
    for (const z of String(i === 2 ? loesung + 1 : loesung)) await p.click(`#pad [data-key="${z}"]`);
    await p.click('#pad [data-key="ok"]');
    if (i === 2) {
      const punkte = await p.evaluate(() => [...document.querySelectorAll('#dots i')].slice(0, 3).map(d => d.className).join(','));
      ok(punkte === 'ok,ok,no', 'Fortschrittskreis wird schon bei der Rückmeldung gefärbt');
      ok((await p.textContent('#feedback')).includes('Richtig ist'), 'Bei falscher Antwort wird die Lösung gezeigt');
    }
    await p.click('#next');
  }
  await p.waitForSelector('#s-ergebnis:not([hidden])');
  ok((await p.textContent('#r-correct')) === '9 von 10', 'Ergebnis zeigt 9 von 10');
  ok(await p.locator('#r-stars img').count() === 4, 'Flauschi mit 4 Sternen bei 9 von 10');
  // Abbruch mit Rückfrage
  await p.click('#s-ergebnis [data-action="again"]'); await p.waitForSelector('#s-rechnen:not([hidden])', { timeout: 6000 });
  await p.click('#abort'); ok(await p.isVisible('#overlay'), 'Abbrechen fragt nach');
  await p.click('#dlg-actions button:first-child'); ok(await p.isVisible('#s-rechnen'), '„Weiterrechnen“ bleibt in der Runde');
  await p.click('#abort'); await p.click('#dlg-actions button:nth-child(2)'); ok(await p.isVisible('#s-abbruch'), '„Ja, abbrechen“ zeigt „Runde abgebrochen“');
  // Elternbereich
  await p.click('#s-abbruch [data-go="start"]'); await p.click('#open-parents');
  for (const z of '1234') await p.click(`#pin-pad [data-key="${z}"]`);
  await p.waitForSelector('#s-eltern:not([hidden])', { timeout: 3000 });
  ok(await p.locator('#sessions tr').count() === 2, 'Elternbereich zeigt beide Runden (eine abgebrochen)');
  await p.click('#sessions tr:nth-child(2)'); ok(await p.locator('#calcs tr').count() === 10, 'Detailansicht zeigt 10 Rechnungen');
  await p.click('#s-detail [data-go="eltern"]');
  const [download] = await Promise.all([p.waitForEvent('download'), p.click('#export-csv')]);
  const csv = fs.readFileSync(await download.path(), 'utf8');
  ok(csv.split('\r\n').length === 11 && csv.includes('Plusrechnen'), 'Excel-Export enthält alle Rechnungen');
  ok(!p.jsFehler.length, 'Keine JavaScript-Fehler' + (p.jsFehler.length ? ': ' + p.jsFehler.join('; ') : ''));
  await p.close();

  /* 3) Übernahme alter Daten (Version 0.1 und 0.2) */
  console.log('3) Übernahme alter Daten');
  p = await neueSeite(); await p.goto(APP);
  await p.evaluate(() => localStorage.setItem('isi-reikna-daten', JSON.stringify({ version: 1, pin: '1234', ton: true, letzterName: 'Lena', uebungen: [
    { id: 'alt1', kind: 'Lena', kindKey: 'lena', start: '2026-11-15T13:43:00.000Z', dauerMs: 64000, abgebrochen: false, rechenart: 'mal', stufe: 'normal',
      rechnungen: [{ a: 8, b: 6, reihe: 6, eingabe: 46, richtig: false, ms: 6100 }] },
    { id: 'alt2', kind: 'Lena', kindKey: 'lena', start: '2026-11-19T10:00:00.000Z', dauerMs: 50000, abgebrochen: false, rechenart: 'plus', stufe: 'schwierig', option: { max: 500 }, modus: 'plus|schwierig|500',
      rechnungen: [{ op: 'plus', a: 120, b: 33, loesung: 153, gruppe: 2, uebergang: false, eingabe: 153, richtig: true, ms: 3000 }] }] })));
  await p.reload();
  const alt = await p.evaluate(() => ISI.db.uebungen.map(u => `${u.modus}|${u.stufe}|${u.rechnungen[0].loesung}`));
  ok(alt[0] === 'mal|standard|standard|48' && alt[1] === 'plus|individuell|500|individuell|153', 'Version 0.1/0.2 wird übernommen (' + alt.join(', ') + ')');
  ok((await p.inputValue('#name')) === 'Lena', 'Letzter Name ist vorausgefüllt');
  await p.close();

  /* 4) Älteres iPadOS (15): ohne Container-Einheiten rechnet die App --cq selbst */
  console.log('4) Kompatibilität iPadOS 15 und kleines iPad');
  p = await neueSeite({ viewport: { width: 1024, height: 670 } });
  await p.addInitScript(() => { const orig = CSS.supports.bind(CSS); CSS.supports = (a, v) => (String(a) + String(v)).includes('cqi') ? false : orig(a, v); });
  await p.goto(APP);
  const cq = await p.evaluate(() => getComputedStyle(document.querySelector('#app')).getPropertyValue('--cq').trim());
  ok(/px$/.test(cq), `Ersatz-Einheit gesetzt (--cq = ${cq})`);
  await p.fill('#name', 'Testkind'); await p.click('#name-form button');
  const passt = await p.evaluate(() => ['.choose-main', '.choose-side'].every(s => { const e = document.querySelector(s); return e.scrollHeight <= e.clientHeight + 1; }));
  ok(passt, 'Auswahl passt auf das 9,7-Zoll-iPad (1024 × 670) ohne Überlauf');
  ok(!p.jsFehler.length, 'Keine JavaScript-Fehler');
  await p.close();

  await browser.close();
  console.log(fehler ? `\n${fehler} Prüfung(en) fehlgeschlagen.` : '\nAlle Prüfungen bestanden.');
  process.exit(fehler ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
