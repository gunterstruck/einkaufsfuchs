import { HAENDLER, leseRechercheJson } from '../angebotsradar.js';
import { alsFilialauftrag, pruefeFilialergebnis, marktSchluessel } from '../maerkte.js';
import { maerkte, marktSpeichern, ort } from '../zustand.js';
import { t } from '../texte.js';
import { kopiereText } from './teilen.js';
import { fehlerListe } from './angebote.js';
import { zeigeDialog, dialogFeld, schliesseDialog } from './dialog.js';
import { melde } from './schale.js';

const absatz = text => { const p = document.createElement('p'); p.textContent = text; return p; };
const knopf = (text, wirkung) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = text; b.addEventListener('click', wirkung); return b; };
export function filialassistentStarten() {
    const region = dialogFeld({ beschriftung: t('ort.beschriftung'), platzhalter: t('ort.platzhalter') });
    region.value = ort();
    const auswahl = document.createElement('div'); auswahl.className = 'filialen-auswahl';
    const haken = HAENDLER.map(h => {
        const label = document.createElement('label'), feld = document.createElement('input');
        feld.type = 'checkbox'; feld.value = h.name;
        label.append(feld, document.createTextNode(h.name)); auswahl.append(label); return feld;
    });
    const auftrag = async teilen => {
        const namen = haken.filter(h => h.checked).map(h => h.value);
        if (!region.value.trim() || !namen.length) { melde(t('filialen.auswahlFehlt')); return; }
        const text = alsFilialauftrag(region.value, namen);
        if (teilen && typeof navigator.share === 'function') {
            try { await navigator.share({ text }); return; }
            catch (e) { if (e.name === 'AbortError') return; }
        }
        await kopiereText(text, t('angebote.auftragKopiert'), t('filialen.kiTitel'));
    };
    const aktionen = document.createElement('div'); aktionen.className = 'filialen-aktionen';
    aktionen.append(knopf(t('angebote.ergebnisEinfuegen'), filialergebnisEinfuegen), knopf(t('angebote.ergebnisdatei'), filialdateiEinlesen));
    zeigeDialog({ titel: t('filialen.kiTitel'), koerper: [absatz(t('filialen.kiIntro')), region, auswahl,
        absatz(t('filialen.kiDaten')), aktionen], knoepfe: [
        { text: t('angebote.auftragKopieren'), betont: true, offenLassen: true, wirkung: () => auftrag(false) },
        ...(typeof navigator.share === 'function' ? [{ text: t('angebote.anAppSenden'), offenLassen: true, wirkung: () => auftrag(true) }] : [])
    ] });
}

export function filialvorschlaegeAnzeigen(daten) {
    const ergebnis = pruefeFilialergebnis(daten);
    if (!ergebnis) { melde(t('filialen.importFehler')); return false; }
    const { vorschlaege, fehler } = ergebnis;
    if (!vorschlaege.length) {
        melde(fehler.length ? t('filialen.nichtsBrauchbar', t(`recherche.fehler_${fehler[0].grund}`)) : t('filialen.keineVorschlaege'));
        return false;
    }
    const liste = document.createElement('div'); liste.className = 'filialen-vorschlaege';
    const auswahl = vorschlaege.map(m => {
        const label = document.createElement('label'), feld = document.createElement('input'); feld.type = 'checkbox';
        const vorhanden = maerkte().some(a => marktSchluessel(a) === marktSchluessel(m));
        feld.disabled = vorhanden;
        const text = document.createElement('span');
        text.textContent = `${m.haendler} · ${m.markt} · ${t(`recherche.${m.status}`)} · ${m.geprueftAm}${m.grund ? ' · ' + m.grund : ''}${vorhanden ? ' · ' + t('filialen.bereitsVorhanden') : ''}`;
        const quelle = document.createElement('a'); quelle.textContent = t('filialen.marktseite'); quelle.href = m.marktseite; quelle.target = '_blank'; quelle.rel = 'noopener noreferrer';
        text.append(document.createElement('br'), quelle);
        if (m.angebotsseite) {
            const angebote = document.createElement('a'); angebote.textContent = t('filialen.angebotsseite'); angebote.href = m.angebotsseite; angebote.target = '_blank'; angebote.rel = 'noopener noreferrer';
            text.append(document.createElement('br'), angebote);
        }
        label.append(feld, text); liste.append(label); return { m, feld };
    });
    zeigeDialog({ titel: t('filialen.auswahlTitel'), koerper: [absatz(t('filialen.auswahlHinweis')), liste, ...(fehler.length ? [fehlerListe(fehler)] : [])], knoepfe: [{
        text: t('filialen.uebernehmen'), betont: true, offenLassen: true, wirkung: async () => {
            const gewaehlt = auswahl.filter(a => a.feld.checked && !a.feld.disabled);
            if (!gewaehlt.length) { melde(t('filialen.nichtsGewaehlt')); return; }
            let n = 0;
            for (const { m } of gewaehlt) if (await marktSpeichern(m)) n++;
            schliesseDialog(); melde(t('filialen.uebernommen', n));
        }
    }] });
    return true;
}

export async function filialergebnisEinfuegen() {
    try { if (filialvorschlaegeAnzeigen(leseRechercheJson(await navigator.clipboard.readText()))) return; } catch { /* manuell */ }
    const feld = document.createElement('textarea'); feld.rows = 10; feld.setAttribute('aria-label', t('filialen.jsonLabel'));
    zeigeDialog({ titel: t('filialen.importTitel'), koerper: [feld], fokus: true, knoepfe: [{ text: t('filialen.pruefen'), betont: true, offenLassen: true,
        wirkung: () => { try { filialvorschlaegeAnzeigen(leseRechercheJson(feld.value)); } catch { melde(t('filialen.importFehler')); } } }] });
}

function filialdateiEinlesen() {
    const feld = document.createElement('input'); feld.type = 'file'; feld.accept = '.json,application/json';
    feld.addEventListener('change', async () => {
        const datei = feld.files?.[0]; if (!datei) return;
        if (datei.size > 256 * 1024) { melde(t('angebote.ergebnisZuGross')); return; }
        try { filialvorschlaegeAnzeigen(leseRechercheJson(await datei.text())); } catch { melde(t('filialen.importFehler')); }
    });
    feld.click();
}
