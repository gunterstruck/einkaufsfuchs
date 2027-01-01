/**
 * Was über das Teilen-Menü von Android hereinkommt.
 *
 * Der Service Worker nimmt die geteilte Datei entgegen und legt ihren Text in
 * den Eingang (siehe `geteiltesAnnehmen` in sw.js). Hier wird er genau einmal
 * abgeholt und gelesen. Das iPhone kennt diesen Weg nicht: Dort wertet niemand
 * `share_target` aus, und der Eingang bleibt leer.
 */
import { leseRechercheJson } from './angebotsradar.js';

/* Beides steht gleichlautend in sw.js; ein Test hält es zusammen. */
export const EINGANG = 'foxi-eingang';
export const EINGANG_ANKER = '#geteilt';

/** Aus den geteilten Texten das erste lesbare Objekt. Dateien stehen vorn,
 *  begleitender Text („Hier ist dein Ergebnis") dahinter. */
export function leseGeteiltes(texte) {
    for (const text of Array.isArray(texte) ? texte : []) {
        if (typeof text !== 'string') continue;
        /* Geteilter Chattext verliert oft die Codeblock-Zeichen. Dann zählt,
           was zwischen der ersten und der letzten Klammer steht. */
        const innen = text.slice(text.indexOf('{'), text.lastIndexOf('}') + 1);
        for (const versuch of [text, innen]) {
            try {
                const daten = leseRechercheJson(versuch);
                if (daten && typeof daten === 'object' && !Array.isArray(daten)) return daten;
            } catch { /* nächster Versuch */ }
        }
    }
    return null;
}

/** Den Eingang leeren und zurückgeben, was darin lag. */
export async function eingangAbholen(speicher = globalThis.caches) {
    try {
        const cache = await speicher.open(EINGANG);
        const antwort = await cache.match('./eingang');
        const texte = antwort ? await antwort.json() : [];
        await speicher.delete(EINGANG);
        return Array.isArray(texte) ? texte : [];
    } catch { return []; }
}
