/**
 * Läuft diese Seite als Kurzfilm? (`./?film=1`)
 *
 * Der Film bedient die echte App. Damit er dabei niemals die echte Liste
 * anfasst, bekommt er einen eigenen Seitenaufruf: `db.js` fragt hier nach und
 * öffnet die Datenbank dann gar nicht erst, sondern arbeitet im Speicher
 * dieses einen Fensters. Zu leihen und zurückzugeben gibt es nichts – auch
 * nicht, wenn jemand den Film mitten im Satz wegwischt.
 */
export const FILM_ADRESSE = './?film=1';

export function istFilm(ort = globalThis.location) {
    return new URLSearchParams(ort?.search || '').has('film');
}
