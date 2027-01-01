/** Geteiltes an die vorhandenen Importwege geben – jeder mit seiner eigenen
 *  Prüfung und Rückfrage. Hier entsteht kein zweiter Import. */
import { EINGANG_ANKER, eingangAbholen, leseGeteiltes } from '../eingang.js';
import { DATEI_TYP } from '../logik.js';
import { t } from '../texte.js';
import { ergebnisUebernehmen } from './angebote.js';
import { filialvorschlaegeAnzeigen } from './filialassistent.js';
import { zeigeZusammenfuehrung } from './teilen.js';
import { zeigeDialog, dialogZeile } from './dialog.js';
import { melde } from './schale.js';

export function geteiltesAusAdresse(ort = window.location) {
    if (ort?.hash !== EINGANG_ANKER) return false;
    window.history.replaceState(null, '', ort.pathname + ort.search);
    void geteiltesUebernehmen();
    return true;
}

async function geteiltesUebernehmen() {
    const daten = leseGeteiltes(await eingangAbholen());
    if (daten?.typ === 'foxi-maerkte') { filialvorschlaegeAnzeigen(daten); return; }
    if (daten?.typ === DATEI_TYP) { zeigeZusammenfuehrung(daten); return; }
    if (daten?.typ !== 'foxi-angebote') { melde(t('eingang.unlesbar')); return; }
    /* Ohne Profilstand ist nicht erkennbar, dass dieses Ergebnis aus dem
       eigenen Auftrag stammt. Beim Auswählen von Hand hat ein Mensch das
       entschieden, hier noch niemand – also einmal fragen. */
    if (daten.profilStand) { await ergebnisUebernehmen(daten); return; }
    zeigeDialog({
        titel: t('eingang.titel'),
        koerper: [dialogZeile(t('recherche.profilUnbekannt'))],
        knoepfe: [{ text: t('angebote.uebernehmen'), betont: true, wirkung: () => ergebnisUebernehmen(daten) }]
    });
}
