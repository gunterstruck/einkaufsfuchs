/**
 * Die Datenbank des Films: ein paar Maps, die mit dem Fenster verschwinden.
 *
 * Sie beherrscht genau das, was `db.js` in einer Transaktion benutzt. Wie
 * IndexedDB gibt sie Kopien heraus – sonst verhielte sich der Zustand im Film
 * anders als in der App.
 */
export function filmSpeicher(schluesselfelder) {
    const speicher = new Map(Object.keys(schluesselfelder).map((name) => [name, new Map()]));
    const bereich = (name) => ({
        put: (wert) => { speicher.get(name).set(wert[schluesselfelder[name]], structuredClone(wert)); },
        delete: (id) => { speicher.get(name).delete(id); },
        clear: () => { speicher.get(name).clear(); }
    });
    return {
        alle: (name) => [...speicher.get(name).values()].map((wert) => structuredClone(wert)),
        hole: (name, id) => structuredClone(speicher.get(name).get(id)),
        objectStore: bereich
    };
}
