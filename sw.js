/**
 * Service Worker – der Grund, warum Foxi im Laden funktioniert.
 *
 * Im Supermarkt ist das Netz schlecht oder gar nicht da; im Keller eines
 * Getränkemarktes ist es zuverlässig weg. Deshalb liegt die ganze App im
 * Zwischenspeicher. Seiten und Module kommen aus derselben gespeicherten Fassung.
 * Updates warten, bis alle alten Fenster geschlossen sind.
 *
 * So bleiben Eingaben und die laufende App-Schale bei einem Update erhalten.
 */

const CACHE = 'einkaufsfuchs-v0.21.0';

const SCHALE = [
    './',
    'index.html',
    'datenschutz.html',
    'manifest.webmanifest',
    'src/styles/stamm/variables.css',
    'src/styles/farben.css',
    'src/styles/datenschutz.css',
    'src/styles/stamm/base.css',
    'src/styles/himmel.css',
    'src/styles/foxi.css',
    'src/styles/weg.css',
    'src/styles/film.css',
    'src/app.js',
    'src/theme-boot.js',
    'src/farbwelt.js',
    'src/himmel.js',
    'src/film/modus.js',
    'src/film/speicher.js',
    'src/film/uhr.js',
    'src/film/film.js',
    'src/pwa-update.js',
    'src/texte.js',
    'src/logik.js',
    'src/sicherung.js',
    'src/angebotsradar.js',
    'src/maerkte.js',
    'src/recherche.js',
    'src/ui/filialassistent.js',
    'src/qrcode.js',
    'src/qrliste.js',
    'src/db.js',
    'src/zustand.js',
    'src/version.js',
    'src/ui/schale.js',
    'src/ui/liste.js',
    'src/ui/weg.js',
    'src/ui/assistent.js',
    'src/ui/katalog.js',
    'src/ui/mehr.js',
    'src/ui/dialog.js',
    'src/ui/teilen.js',
    'src/ui/angebote.js',
    'src/eingang.js',
    'src/ui/eingang.js',
    'src/ui/artikelblatt.js',
    'src/daten/katalog.json',
    'src/daten/rezepte.json',
    'audio/film/bereit.mp3',
    'audio/film/start.mp3',
    'audio/film/kacheln.mp3',
    'audio/film/suche.mp3',
    'audio/film/liste.mp3',
    'audio/film/abhaken.mp3',
    'audio/film/lernen.mp3',
    'audio/film/experte.mp3',
    'audio/film/teilen.mp3',
    'audio/film/privat.mp3',
    'audio/film/ende.mp3',
    'favicon.ico?v=0.21.0',
    'icons/foxi.svg?v=0.21.0',
    'icons/favicon-64.png?v=0.21.0',
    'icons/icon-192.png?v=0.21.0',
    'icons/icon-512.png?v=0.21.0',
    'icons/maskable-512.png?v=0.21.0',
    'icons/apple-touch-icon.png?v=0.21.0'
];

self.addEventListener('install', (ereignis) => {
    ereignis.waitUntil(
        caches.open(CACHE)
            .then((speicher) => speicher.addAll(SCHALE))
    );
});

self.addEventListener('activate', (ereignis) => {
    ereignis.waitUntil(
        caches.keys()
            .then(async (namen) => {
                const alteNamen = namen.filter(
                    (name) => name.startsWith('einkaufsfuchs-') && name !== CACHE
                );
                await Promise.all(alteNamen.map((name) => caches.delete(name)));
                await self.clients.claim();


            })
    );
});

self.addEventListener('fetch', (ereignis) => {
    const anfrage = ereignis.request;
    if (anfrage.method === 'POST' && anfrage.url === new URL('teilen', self.registration.scope).href) {
        ereignis.respondWith(geteiltesAnnehmen(anfrage));
        return;
    }
    if (anfrage.method !== 'GET') return;

    const adresse = new URL(anfrage.url);
    /* Fremde Adressen gehen Foxi nichts an. Es stellt keine – und wenn doch
       einmal eine entstünde, soll sie jedenfalls nicht auch noch hier
       zwischengespeichert werden. */
    if (adresse.origin !== self.location.origin) return;

    if (anfrage.mode === 'navigate') {
        ereignis.respondWith(schaleAusliefern(ereignis));
        return;
    }
    ereignis.respondWith(ausSpeicherOderNetz(ereignis));
});

/**
 * Android hat eine Datei an EinkaufsFuchs geteilt (`share_target` im Manifest).
 *
 * Die Anfrage sieht aus wie ein Hochladen, verlässt das Gerät aber nicht: Sie
 * endet hier. Der Text wartet im Eingang, bis die App ihn abholt, liest und
 * löscht (src/eingang.js). Geprüft wird dort, nicht hier.
 *
 * Gekürzt wird, damit eine versehentlich geteilte Riesendatei nicht den
 * Speicher füllt; über dieser Größe lehnt die App ohnehin ab. Der Name beginnt
 * nicht mit „einkaufsfuchs-", sonst räumte ein Update ihn weg.
 */
const EINGANG = 'foxi-eingang';
const EINGANG_GRENZE = 1024 * 1024;

async function geteiltesAnnehmen(anfrage) {
    try {
        const formular = await anfrage.formData();
        const texte = [];
        for (const teil of [...formular.getAll('datei').slice(0, 3), ...formular.getAll('text').slice(0, 1)]) {
            texte.push(typeof teil === 'string'
                ? teil.slice(0, EINGANG_GRENZE)
                : await teil.slice(0, EINGANG_GRENZE).text());
        }
        const eingang = await caches.open(EINGANG);
        await eingang.put(new URL('eingang', self.registration.scope).href, new Response(JSON.stringify(texte)));
    } catch (fehler) {
        /* Die App öffnet sich trotzdem und sagt, dass nichts Lesbares ankam. */
        console.debug('[Foxi] Geteiltes nicht gelesen', fehler);
    }
    return Response.redirect(new URL('./#geteilt', self.registration.scope).href, 303);
}

/**
 * Seiten und Module bleiben bis zur sicheren Aktivierung auf demselben Stand:
 * Solange die Schale im Zwischenspeicher liegt, wird sie ausgeliefert und
 * nichts gefragt. Nur wenn sie fehlt – etwa weil ein Install abgebrochen
 * wurde –, geht eine Anfrage hinaus.
 */
async function schaleAusliefern(ereignis) {
    const anfrage = ereignis.request;
    const cache = await caches.open(CACHE);
    const ziel = new URL(anfrage.url).pathname.endsWith('/datenschutz.html')
        ? 'datenschutz.html'
        : 'index.html';
    const treffer = ziel === 'datenschutz.html'
        ? await cache.match('datenschutz.html')
        : await cache.match('index.html');
    if (treffer) return treffer;

    /* Was jetzt ankommt, wird zur neuen Schale. Was mit einem Fehlercode
       ankommt, geht unverändert durch: Die Antwort des Servers ist für den
       Menschen davor brauchbarer als ein Netzwerkfehler aus dem Nichts. */
    const antwort = await fetch(anfrage);
    if (antwort && antwort.ok) sichere(ereignis, cache, ziel, antwort.clone());
    return antwort;
}

async function ausSpeicherOderNetz(ereignis) {
    const anfrage = ereignis.request;
    const cache = await caches.open(CACHE);
    const treffer = await cache.match(anfrage);
    if (treffer) return anfrage.headers.has('range') ? ausschnitt(anfrage, treffer) : treffer;

    const antwort = await fetch(anfrage);
    /* Ein Ausschnitt (206) ist keine vollständige Datei und gehört nicht in den Speicher. */
    if (antwort && antwort.status === 200 && antwort.type === 'basic') {
        sichere(ereignis, cache, anfrage, antwort.clone());
    }
    return antwort;
}

/**
 * Safari holt Ton stückweise und spielt nichts ab, wenn auf eine solche
 * Anfrage die ganze Datei kommt. Also wird der gewünschte Teil aus der
 * gespeicherten Aufnahme geschnitten.
 */
async function ausschnitt(anfrage, treffer) {
    const daten = await treffer.arrayBuffer();
    const [, von, bis] = /^bytes=(\d*)-(\d*)$/.exec(anfrage.headers.get('range')) || [];
    const anfang = von ? Number(von) : Math.max(0, daten.byteLength - Number(bis || 0));
    const ende = von && bis ? Math.min(Number(bis), daten.byteLength - 1) : daten.byteLength - 1;
    if (anfang > ende) {
        return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${daten.byteLength}` } });
    }
    return new Response(daten.slice(anfang, ende + 1), {
        status: 206,
        headers: {
            'Content-Type': treffer.headers.get('Content-Type') || 'audio/mpeg',
            'Content-Range': `bytes ${anfang}-${ende}/${daten.byteLength}`,
            'Content-Length': String(ende - anfang + 1),
            'Accept-Ranges': 'bytes'
        }
    });
}

/**
 * Zwischenspeichern, ohne die Auslieferung daran zu hängen.
 *
 * `waitUntil` hält den Service Worker so lange am Leben, dass das Schreiben
 * auch dann fertig wird, wenn die Antwort längst beim Fenster ist. Und ein
 * voller Speicher ist kein Grund, eine Seite scheitern zu lassen – sonst
 * bringt ausgerechnet das volle Gerät die App zum Stehen.
 */
function sichere(ereignis, cache, schluessel, antwort) {
    ereignis.waitUntil(
        cache.put(schluessel, antwort).catch((fehler) => {
            console.debug('[Foxi] nicht zwischengespeichert', fehler);
        })
    );
}
