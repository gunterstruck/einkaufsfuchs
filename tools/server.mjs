/**
 * Ein Webserver in fünfzig Zeilen, ohne Abhängigkeit.
 *
 * Foxi braucht keinen Bauschritt – aber `file://` reicht trotzdem nicht:
 * ES-Module und der Service Worker verlangen beide eine echte Herkunft
 * (origin). Deshalb dieses Minimum. Für die Veröffentlichung genügt jeder
 * statische Webspace; kopiert wird der Ordner, wie er ist.
 *
 *   node tools/server.mjs        →  http://localhost:8080
 */
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, join, normalize, extname } from 'node:path';

const wurzel = join(dirname(fileURLToPath(import.meta.url)), '..');
const hafen = Number(process.env.PORT || 8080);

const TYPEN = {
    '.html': 'text/html; charset=utf-8',
    '.js': 'text/javascript; charset=utf-8',
    '.mjs': 'text/javascript; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.json': 'application/json; charset=utf-8',
    '.webmanifest': 'application/manifest+json; charset=utf-8',
    '.svg': 'image/svg+xml',
    '.png': 'image/png',
    '.ico': 'image/x-icon',
    '.mp3': 'audio/mpeg',
    '.txt': 'text/plain; charset=utf-8'
};

/**
 * Dieselben Kopfzeilen wie in `vercel.json`.
 *
 * Nicht Bequemlichkeit, sondern der Grund, warum die Prüfstrecke etwas wert
 * ist: Ohne sie liefe sie ohne Content-Security-Policy, und ein Verstoß
 * fiele erst nach der Veröffentlichung auf. Wer hier etwas ändert, ändert es
 * in `vercel.json` mit.
 */
const SICHERHEITSKOPFZEILEN = {
    'Content-Security-Policy': [
        "default-src 'self'", "base-uri 'none'", "object-src 'none'",
        "frame-ancestors 'none'", "form-action 'none'", "script-src 'self'",
        "style-src 'self'", "img-src 'self' data:", "font-src 'self'",
        "connect-src 'self'", "manifest-src 'self'", "worker-src 'self'"
    ].join('; '),
    'Permissions-Policy':
        'geolocation=(), microphone=(), camera=(), usb=(), bluetooth=(), payment=(), midi=(), serial=(), idle-detection=()',
    'Referrer-Policy': 'no-referrer',
    'X-Content-Type-Options': 'nosniff'
};

createServer(async (anfrage, antwort) => {
    try {
        const adresse = new URL(anfrage.url, `http://localhost:${hafen}`);
        /* `normalize` allein reicht nicht – erst der Vergleich mit der Wurzel
           schließt „../" zuverlässig aus. */
        let pfad = join(wurzel, normalize(decodeURIComponent(adresse.pathname)));
        if (!pfad.startsWith(wurzel)) { antwort.writeHead(403).end('Verboten'); return; }

        const angaben = await stat(pfad).catch(() => null);
        if (angaben?.isDirectory()) pfad = join(pfad, 'index.html');

        const inhalt = await readFile(pfad);
        antwort.writeHead(200, {
            'Content-Type': TYPEN[extname(pfad)] || 'application/octet-stream',
            /* Beim Entwickeln nie aus dem Zwischenspeicher – sonst debuggt
               man eine Fassung, die es nicht mehr gibt. */
            'Cache-Control': 'no-store',
            ...SICHERHEITSKOPFZEILEN
        });
        antwort.end(inhalt);
    } catch {
        antwort.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
        antwort.end('Nicht gefunden');
    }
}).listen(hafen, () => {
    console.log(`Foxi läuft auf http://localhost:${hafen}`);
});
