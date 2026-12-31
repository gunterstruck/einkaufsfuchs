/** Exakter, stabiler Konfigurationsvergleich ohne Zeitstempel oder Kaufgewichte. */
export function profilStand(profil, auchHaeufig = true) {
    const maerkte = (profil.maerkte || []).map(m => [m.id, m.haendler, m.markt, m.marktseite || '', m.angebotsseite || ''])
        .sort((a, b) => a[0].localeCompare(b[0]));
    const artikel = (profil.artikel || []).map(a => [a.id, a.name, a.wunsch || '']).sort((a, b) => a[0].localeCompare(b[0]));
    return JSON.stringify(['foxi-recherche-1', profil.region || '', Boolean(auchHaeufig), maerkte, artikel]);
}

export function rechercheHistorieFortschreiben(bisher = [], daten, maerkte) {
    const erlaubt = new Map(maerkte.map(m => [m.id, m]));
    let historie = bisher.filter(p => erlaubt.has(p.marktId));
    const wiederLesbar = [];
    if (daten.demo) return { historie, wiederLesbar };
    for (const p of daten.marktPruefungen || []) {
        const markt = erlaubt.get(p.marktId);
        if (!markt || markt.haendler !== p.haendler) continue;
        const bisherige = historie.filter(h => h.marktId === p.marktId && h.markt === markt.markt && h.haendler === markt.haendler)
            .sort((a, b) => a.geprueftAm.localeCompare(b.geprueftAm) || a.erzeugt.localeCompare(b.erzeugt));
        const wert = { marktId: p.marktId, haendler: markt.haendler, markt: markt.markt, status: p.status,
            geprueftAm: p.geprueftAm, grund: p.grund, quelle: p.quelle, assistent: daten.assistent || '', erzeugt: daten.erzeugt };
        const inhalt = h => JSON.stringify([h.marktId, h.haendler, h.markt, h.status, h.geprueftAm, h.grund, h.quelle, h.assistent]);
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
    const pruefungen = historie.filter(p => p.marktId === markt.id && p.haendler === markt.haendler && p.markt === markt.markt);
    return { gesamt: pruefungen.length, erfolgreich: pruefungen.filter(p => p.status === 'vollstaendig').length,
        teilweise: pruefungen.filter(p => p.status === 'teilweise').length };
}
