/** Mobile Abnahme der bewussten KI-Brücke. Keine Händler werden kontaktiert. */
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { chromium, devices } from 'playwright';
import { warteBis } from './warten.mjs';
import { mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
const url = 'http://localhost:8137/';
const server = spawn(process.execPath, ['tools/server.mjs'], { env: { ...process.env, PORT: '8137' }, stdio: 'ignore' });
let browser;
let checks = 0;
const ok = (bedingung, satz) => { assert.ok(bedingung, satz); console.log('✓ ' + satz); checks++; };
const errors = [], fremd = [];
try {
    for (let i = 0; i < 50; i++) { try { await fetch(url); break; } catch { await new Promise(r => setTimeout(r, 100)); } }
    browser = await chromium.launch(process.env.FOXI_CHROMIUM ? { executablePath: process.env.FOXI_CHROMIUM } : {});
    const kontext = await browser.newContext({ ...devices['iPhone 13'], permissions: ['clipboard-read', 'clipboard-write'] });
    const p = await kontext.newPage();
    p.on('pageerror', e => errors.push(String(e)));
    p.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
    p.on('request', r => { if (!r.url().startsWith(url) && !r.url().startsWith('blob:') && !r.url().startsWith('data:')) fremd.push(r.url()); });
    await p.goto(url, { waitUntil: 'networkidle' });
    await warteBis(p, async () => (await import('./src/zustand.js')).zustand.bereit, 'App geladen');
    await p.evaluate(async () => {
        const z = await import('./src/zustand.js');
        await z.marktSpeichern({ id: 'm1', haendler: 'REWE', markt: 'Weg 1, 45136 Essen', angebotsseite: 'https://www.rewe.de/angebote/' });
        await z.marktSpeichern({ id: 'm2', haendler: 'Lidl', markt: 'Weg 2, 45136 Essen', angebotsseite: 'https://www.lidl.de/' });
        const tag = new Date().toLocaleDateString('sv-SE');
        const daten = { typ: 'foxi-angebote', version: 3, demo: false, profilId: 'foxi-persoenlich', erzeugt: new Date().toISOString(), assistent: 'ChatGPT',
            marktPruefungen: [{ marktId: 'm1', haendler: 'REWE', status: 'vollstaendig', geprueftAm: tag, grund: '', quelle: 'https://www.rewe.de/angebote/' }], angebote: [] };
        await navigator.clipboard.writeText('```json\n' + JSON.stringify(daten) + '\n```');
    });
    await p.locator('#tab-mehr').click();
    await p.locator('.meine-maerkte > summary').click();
    ok(await p.getByText('⚪ Noch nicht geprüft', { exact: true }).count() === 2, 'Neue Märkte sind ungeprüft');
    await p.evaluate(async () => (await import('./src/ui/angebote.js')).ergebnisEinfuegen());
    ok(await p.getByRole('dialog').textContent().then(s => s.includes('1 von 2 Märkten vollständig geprüft')), 'Zwischenablage mit Codeblock zeigt Importzusammenfassung');
    await p.getByRole('button', { name: 'Fertig', exact: true }).click();
    ok(await p.getByText('🟢 Vollständig geprüft', { exact: true }).count() === 1, 'Null Treffer können vollständig geprüft sein');
    await p.locator('#tab-liste').click();
    ok(await p.locator('.recherche-listenhinweis').textContent().then(s => s.includes('1 von 2')), 'Liste zeigt dezenten anklickbaren Prüfhinweis');
    await p.locator('.recherche-listenhinweis').click();
    ok(await p.getByRole('dialog').count() === 1, 'Hinweis öffnet dieselbe Übersicht');
    await p.getByRole('button', { name: 'Fertig', exact: true }).click();
    await p.reload({ waitUntil: 'networkidle' });
    ok(await p.locator('.recherche-listenhinweis').textContent().then(s => s.includes('1 von 2')), 'Prüfbericht überlebt Neustart');
    await p.evaluate(() => Object.defineProperty(navigator.clipboard, 'readText', { configurable: true, value: async () => { throw new DOMException('Denied', 'NotAllowedError'); } }));
    await p.evaluate(async () => (await import('./src/ui/angebote.js')).ergebnisEinfuegen());
    ok(await p.locator('textarea').count() === 1, 'Verweigerte Zwischenablage bietet manuelles Einfügen');
    await p.locator('textarea').fill('{kaputt');
    await p.getByRole('button', { name: 'Angebote übernehmen', exact: true }).click();
    ok(await p.locator('textarea').inputValue() === '{kaputt', 'Ungültiges JSON bleibt zur Korrektur stehen');
    await p.getByRole('button', { name: 'Abbrechen', exact: true }).click();
    await p.locator('#tab-mehr').click();
    if (!await p.locator('.meine-maerkte').evaluate(el => el.open)) await p.locator('.meine-maerkte > summary').click();
    await p.getByRole('button', { name: 'Markt bearbeiten', exact: true }).first().click();
    await p.getByRole('textbox', { name: 'Filiale oder Adresse', exact: true }).fill('Neuer Weg 3, 45136 Essen');
    await p.getByRole('button', { name: 'Fertig', exact: true }).click();
    ok(await p.evaluate(async () => (await import('./src/zustand.js')).maerkte()[0].id === 'm1'), 'Bearbeiten bewahrt die Filial-ID');
    ok(await p.evaluate(async () => (await import('./src/zustand.js')).maerkte()[0].markt === 'Neuer Weg 3, 45136 Essen'), 'Geänderte Adresse gespeichert');
    await p.getByRole('button', { name: 'Markt hinzufügen', exact: true }).click();
    await p.getByRole('combobox', { name: 'Händler' }).selectOption('REWE');
    await p.getByRole('textbox', { name: 'PLZ (optional)', exact: true }).fill('45136');
    await p.getByRole('textbox', { name: 'Ort', exact: true }).fill('Essen');
    ok(await p.getByRole('link', { name: '📍 Auf Google Maps suchen' }).getAttribute('href') === 'https://www.google.com/maps/search/?api=1&query=REWE%2045136%20Essen', 'Maps-Suche trägt nur Händler und eingegebenen Ort');
    ok(await p.getByRole('link', { name: 'Offizielle Filialsuche öffnen' }).getAttribute('href') === 'https://www.rewe.de/marktsuche/', 'Offizielle REWE-Suche erreichbar, ohne automatischen Aufruf');
    await p.getByRole('button', { name: 'Abbrechen', exact: true }).click();
    await p.evaluate(async () => {
        const f = await import('./src/ui/filialassistent.js');
        const tag = new Date().toLocaleDateString('sv-SE');
        f.filialvorschlaegeAnzeigen({ typ: 'foxi-maerkte', version: 1, erzeugt: new Date().toISOString(), maerkte: [{
            haendler: 'REWE', adresse: 'Auswahlweg 4', plz: '45136', ort: 'Essen', marktseite: 'https://www.rewe.de/marktseite/essen/',
            angebotsseite: '', status: 'vollstaendig', grund: '', geprueftAm: tag }] });
    });
    ok(await p.locator('.filialen-vorschlaege input:checked').count() === 0, 'KI-Filialen werden niemals vorausgewählt');
    await p.locator('.filialen-vorschlaege input').check();
    await p.getByRole('button', { name: 'Ausgewählte Filialen übernehmen', exact: true }).click();
    await warteBis(p, async () => (await import('./src/zustand.js')).maerkte().length === 3, 'ausgewählte Filiale gespeichert');
    ok(await p.evaluate(async () => (await import('./src/zustand.js')).maerkte().length === 3), 'Nur bewusst gewählte Filiale dauerhaft übernommen');
    await p.evaluate(async () => {
        const z = await import('./src/zustand.js'); await z.aufListeSetzen('milch'); await z.produktwunschSetzen('butter', '250 g');
    });
    ok(await p.locator('.recherche-daten').textContent().then(s => s.includes('1 Artikel der aktuellen Einkaufsliste') && s.includes('1 häufig gekaufte Artikel')), 'Datenübersicht zählt die tatsächlich exportierten Artikel');
    await p.getByRole('radio', { name: 'Nur aktuelle Einkaufsliste prüfen', exact: true }).check();
    await warteBis(p, async () => (await import('./src/zustand.js')).zustand.einstellungen.rechercheAuchHaeufig === false, 'Artikelwahl gespeichert');
    ok(await p.evaluate(async () => (await import('./src/ui/angebote.js')).persoenlichesRechercheprofil().artikel.every(a => a.id === 'milch')), 'Nur aktuelle Liste gibt keinen häufig gekauften Artikel weiter');
    await p.evaluate(async () => {
        const a = await import('./src/ui/angebote.js'); await a.rechercheAuftragKopieren(); window.__alterStand = a.persoenlichesRechercheprofil().profilStand;
        const z = await import('./src/zustand.js');
        await z.produktwunschSetzen('milch', '2 Liter'); await z.aufListeSetzen('eier');
    });
    ok(await p.locator('.recherche-warnung').count() === 0, 'Einkaufsliste und Produktwünsche machen den KI-Auftrag nicht veraltet');
    await p.evaluate(async () => (await import('./src/zustand.js')).ortSetzen('45136 Essen'));
    ok(await p.locator('.recherche-warnung').textContent().then(s => s.includes('Aktualisiere bitte')), 'Geänderter Ort kennzeichnet den gespeicherten KI-Auftrag als veraltet');
    await p.evaluate(async () => {
        const a = await import('./src/ui/angebote.js'); window.__zeit = Date.now();
        window.__fremd = { typ: 'foxi-angebote', version: 3, demo: false, profilId: 'foxi-persoenlich', erzeugt: new Date(window.__zeit).toISOString(),
            profilStand: window.__alterStand, assistent: 'ChatGPT', marktPruefungen: [], angebote: [] };
        await a.ergebnisUebernehmen(window.__fremd);
    });
    ok(await p.getByRole('dialog').textContent().then(s => s.includes('älteren Recherchestand')), 'Älteres Profil braucht vor dem Übernehmen eine ausdrückliche Entscheidung');
    await p.getByRole('button', { name: 'Abbrechen', exact: true }).click();
    ok(await p.evaluate(async () => !(await import('./src/zustand.js')).angebotsergebnis().profilStand), 'Abbrechen bewahrt das vorherige Ergebnis');
    for (const status of ['nicht_lesbar', 'vollstaendig']) {
        await p.evaluate(async status => {
            const a = await import('./src/ui/angebote.js');
            const erzeugt = new Date(++window.__zeit).toISOString(), tag = new Date().toLocaleDateString('sv-SE');
            await a.ergebnisUebernehmen({ typ: 'foxi-angebote', version: 3, demo: false, profilId: 'foxi-persoenlich', erzeugt,
                profilStand: a.persoenlichesRechercheprofil().profilStand, assistent: 'ChatGPT', angebote: [], marktPruefungen: [{
                    marktId: 'm1', haendler: 'REWE', status, geprueftAm: tag, grund: status === 'nicht_lesbar' ? 'Sicherheitsabfrage' : '', quelle: 'https://www.rewe.de/angebote/' }] });
        }, status);
        if (status === 'vollstaendig') ok(await p.getByRole('dialog').textContent().then(s => s.includes('Gute Nachrichten!')), 'Wieder lesbarer Markt erhält positive Rückmeldung');
        await p.getByRole('button', { name: 'Fertig', exact: true }).click();
    }
    const bilanz = await p.evaluate(async () => {
        const z = await import('./src/zustand.js'), r = await import('./src/recherche.js');
        return r.rechercheBilanz(z.zustand.einstellungen.rechercheHistorie, z.maerkte()[0]);
    });
    ok(bilanz.gesamt === 2 && bilanz.erfolgreich === 1, 'Historie trennt frühere Adresse von aktueller Filiale und zählt Erfolge');
    await p.evaluate(async () => {
        const db = await import('./src/db.js'), s = await import('./src/sicherung.js');
        window.__sicherungGueltig = s.pruefeSicherung(await db.sicherungLesen());
    });
    ok(await p.evaluate(() => window.__sicherungGueltig), 'Vollsicherung akzeptiert neue Recherchehistorie und Auswahl');
    /* 0.20.1: Teilweise brauchbare Ergebnisse, Adresse, Rückfrage, Sicherung. */
    await p.evaluate(async () => {
        const a = await import('./src/ui/angebote.js'), tag = new Date().toLocaleDateString('sv-SE');
        const angebot = werte => ({ artikelId: 'eier', artikelName: 'Eier', haendler: 'Lidl', markt: 'Weg 2, 45136 Essen', produkt: 'Eier', preis: 1.99,
            waehrung: 'EUR', menge: '10 Stück', grundpreis: '0,20 €/Stück', gueltigVon: tag, gueltigBis: tag, treffer: 'genau', hinweis: '', quelle: 'https://www.lidl.de/', ...werte });
        window.__teil = { typ: 'foxi-angebote', version: 3, demo: false, profilId: 'foxi-persoenlich', erzeugt: new Date(++window.__zeit).toISOString(),
            profilStand: a.persoenlichesRechercheprofil().profilStand, angebote: [angebot(), angebot({ artikelName: 'Ei ohne Grundpreis', grundpreis: '' })] };
        await a.ergebnisUebernehmen(window.__teil);
    });
    ok(await p.locator('.recherche-fehler').textContent().then(s => s.includes('1 Eintrag nicht übernommen') && s.includes('Ei ohne Grundpreis · Lidl: kein lesbarer Grundpreis')), 'Fehlerhaftes Angebot wird mit Grund genannt');
    await p.getByRole('button', { name: 'Fertig', exact: true }).click();
    await p.evaluate(async () => (await import('./src/ui/angebote.js')).ergebnisUebernehmen({ ...window.__teil, angebote: window.__teil.angebote.slice(1) }));
    ok(await p.evaluate(async () => (await import('./src/zustand.js')).angebotsergebnis().angebote.length === 1), 'Ganz unbrauchbares Ergebnis ersetzt das bisherige nicht');
    await p.locator('#tab-liste').click();
    ok(await p.locator('.karte-angebot').count() === 1, 'Das brauchbare Angebot steht am Artikel');
    await p.locator('#tab-mehr').click();
    if (!await p.locator('.meine-maerkte').evaluate(el => el.open)) await p.locator('.meine-maerkte > summary').click();
    await p.getByRole('button', { name: 'Markt hinzufügen', exact: true }).click();
    ok(await p.getByRole('textbox', { name: 'PLZ (optional)', exact: true }).inputValue() === '' &&
        await p.getByRole('textbox', { name: 'Ort', exact: true }).inputValue() === 'Essen', 'Vom eigenen Ort wird nur die Stadt vorgeschlagen, nicht die PLZ');
    ok(await p.getByRole('link', { name: '📍 Auf Google Maps suchen' }).getAttribute('href').then(h => h.endsWith('ALDI%20Nord%2045136%20Essen')), 'Maps sucht rund um den eigenen Ort');
    await p.getByRole('textbox', { name: 'PLZ (optional)', exact: true }).fill('45136');
    await p.getByRole('textbox', { name: 'Ort', exact: true }).fill('45138 Essen');
    await p.getByRole('textbox', { name: 'Straße und Hausnummer (optional)', exact: true }).fill('Weg 9');
    ok(await p.getByRole('textbox', { name: 'Filiale oder Adresse', exact: true }).inputValue() === 'Weg 9, 45138 Essen' &&
        await p.getByRole('textbox', { name: 'PLZ (optional)', exact: true }).inputValue() === '45138', 'Die PLZ steht nur einmal in der Adresse, die zuletzt getippte gilt');
    ok(await p.evaluate(() => { const g = sel => getComputedStyle(document.querySelector(sel)); const a = g('.dialog-koerper input[type=url]'), b = g('.dialog-koerper input[type=text]');
        return a.borderRadius === b.borderRadius && a.fontFamily === b.fontFamily && a.fontSize === b.fontSize && a.borderColor === b.borderColor; }), 'Adressfelder sehen aus wie die übrigen Felder');
    if (process.env.FOXI_BILDER) { mkdirSync(process.env.FOXI_BILDER, { recursive: true }); await p.locator('.dialog-koerper input[type=url]').first().scrollIntoViewIfNeeded(); await p.screenshot({ path: join(process.env.FOXI_BILDER, 'markt-dialog.png') }); }
    await p.getByRole('button', { name: 'Abbrechen', exact: true }).click();
    const lidl = p.locator('.maerkte-liste li', { hasText: 'Lidl' });
    await lidl.getByRole('button', { name: 'Entfernen', exact: true }).click();
    ok(await p.getByRole('dialog').textContent().then(s => s.includes('Lidl · Weg 2, 45136 Essen entfernen?')), 'Entfernen fragt vorher nach');
    await p.getByRole('button', { name: 'Abbrechen', exact: true }).click();
    ok(await p.evaluate(async () => (await import('./src/zustand.js')).maerkte().length === 3), 'Abbrechen behält den Markt');
    await lidl.getByRole('button', { name: 'Entfernen', exact: true }).click();
    await p.getByRole('button', { name: 'Markt entfernen', exact: true }).click();
    await warteBis(p, async () => (await import('./src/zustand.js')).maerkte().length === 2, 'Markt entfernt');
    await p.locator('#tab-liste').click();
    ok(await p.locator('.karte-angebot').count() === 0, 'Angebote eines entfernten Marktes verschwinden von der Liste');
    await warteBis(p, () => Boolean(navigator.serviceWorker.controller), 'Offline-Fassung aktiv');
    await kontext.setOffline(true);
    await p.reload({ waitUntil: 'networkidle' });
    await warteBis(p, async () => (await import('./src/zustand.js')).zustand.bereit, 'Offline geladen');
    ok(await p.evaluate(async () => (await import('./src/zustand.js')).zustand.einstellungen.rechercheAuchHaeufig === false), 'Offline-Neustart bewahrt Artikelwahl und Recherche');
    const bilder = process.env.FOXI_BILDER || join(tmpdir(), 'foxi-recherche-bilder');
    mkdirSync(bilder, { recursive: true });
    await p.locator('#tab-mehr').click();
    if (!await p.locator('.meine-maerkte').evaluate(el => el.open)) await p.locator('.meine-maerkte > summary').click();
    ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'Mobile Ansicht ohne horizontalen Überlauf');
    await p.locator('.maerkte-liste').scrollIntoViewIfNeeded();
    await p.evaluate(async () => (await import('./src/farbwelt.js')).farbweltSetzen('pastel'));
    await p.screenshot({ path: join(bilder, 'recherche-tag.png') });
    await p.evaluate(async () => (await import('./src/farbwelt.js')).farbweltSetzen('night'));
    await p.screenshot({ path: join(bilder, 'recherche-nacht.png') });
    ok(errors.length === 0, 'Keine JavaScript- oder CSP-Fehler: ' + errors.join('; '));
    ok(fremd.length === 0, 'Keine fremden Netzwerkanfragen');
    console.log(`${checks}/${checks} Recherche-Prüfungen bestanden. Bilder: ${bilder}`);
} finally { await browser?.close(); server.kill(); }
