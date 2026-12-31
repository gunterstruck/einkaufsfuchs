import { gleicheFiliale } from './angebotsradar.js';

/**
 * Woran man erkennt, ob ein KI-Auftrag noch passt: Suchort und Märkte.
 *
 * Die Artikel gehören bewusst **nicht** dazu. Bis 0.20.0 standen sie darin –
 * und weil sich eine Einkaufsliste täglich ändert, galt praktisch jedes
 * Ergebnis als veraltet, und ein gespeicherter Wochenauftrag passte nie. Eine
 * Warnung, die immer kommt, warnt vor nichts.
 */
export function profilStand(profil) {
    const maerkte = (profil.maerkte || []).map(m => [m.id, m.haendler, m.markt, m.marktseite || '', m.angebotsseite || ''])
        .sort((a, b) => a[0].localeCompare(b[0]));
    return JSON.stringify(['foxi-recherche-2', profil.region || '', maerkte]);
}

/** Vergleicht zwei Stände, auch gegen Aufträge aus 0.20.0. Dort standen Artikel
 *  und Artikelwahl mit in der Zeichenfolge; verglichen wird nur, was auch heute
 *  zählt. Gelesen statt wörtlich verglichen, weil ein Assistent beim Abschreiben
 *  gern Leerzeichen einstreut. */
export function gleicherProfilStand(a, b) {
    if (a === b) return true;
    const kern = (stand) => {
        const teile = JSON.parse(stand);
        if (teile?.[0] === 'foxi-recherche-1') return JSON.stringify([teile[1], teile[3]]);
        if (teile?.[0] === 'foxi-recherche-2') return JSON.stringify([teile[1], teile[2]]);
        throw new Error('unbekannter Stand');
    };
    try { return kern(a) === kern(b); } catch { return false; }
}

export function rechercheHistorieFortschreiben(bisher = [], daten, maerkte) {
    const erlaubt = new Map(maerkte.map(m => [m.id, m]));
    let historie = bisher.filter(p => erlaubt.has(p.marktId));
    const wiederLesbar = [];
    if (daten.demo) return { historie, wiederLesbar };
    for (const p of daten.marktPruefungen || []) {
        const markt = erlaubt.get(p.marktId);
        if (!markt || markt.haendler !== p.haendler) continue;
        const bisherige = historie.filter(h => h.marktId === p.marktId && gleicheFiliale(h.markt, markt.markt) && h.haendler === markt.haendler)
            .sort((a, b) => a.geprueftAm.localeCompare(b.geprueftAm) || a.erzeugt.localeCompare(b.erzeugt));
        const wert = { marktId: p.marktId, haendler: markt.haendler, markt: markt.markt, status: p.status,
            geprueftAm: p.geprueftAm, grund: p.grund, quelle: p.quelle, assistent: daten.assistent || '', erzeugt: daten.erzeugt };
        const inhalt = h => JSON.stringify([h.marktId, h.haendler, h.status, h.geprueftAm, h.grund, h.quelle, h.assistent]);
        if (bisherige.some(h => inhalt(h) === inhalt(wert))) continue;
        const letzte = bisherige.at(-1);
        if (letzte?.status === 'nicht_lesbar' && p.status === 'vollstaendig' &&
            (p.geprueftAm > letzte.geprueftAm || (p.geprueftAm === letzte.geprueftAm && daten.erzeugt > letzte.erzeugt))) wiederLesbar.push(markt);
        const neu = [...historie.filter(h => h.marktId === p.marktId), wert]
            .sort((a, b) => a.geprueftAm.localeCompare(b.geprueftAm) || a.erzeugt.localeCompare(b.erzeugt)).slice(-8);
        historie = [...historie.filter(h => h.marktId !== p.marktId), ...neu];
    }
    return { historie, wiederLesbar };
}

export function rechercheBilanz(historie = [], markt) {
    const pruefungen = historie.filter(p => p.marktId === markt.id && p.haendler === markt.haendler && gleicheFiliale(p.markt, markt.markt));
    return { gesamt: pruefungen.length, erfolgreich: pruefungen.filter(p => p.status === 'vollstaendig').length,
        teilweise: pruefungen.filter(p => p.status === 'teilweise').length };
}
