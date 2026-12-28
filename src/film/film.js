/**
 * Der Kurzfilm: Ein Zeiger bedient die echte App, eine Sprechkarte erklärt
 * jeden Schritt, Thorsten liest ihn vor.
 *
 * Es ist kein Video. Was man sieht, ist EinkaufsFuchs selbst – scharf auf
 * jedem Schirm, in der gewählten Farbwelt und ohne Megabytes. Die Sätze stehen
 * in `texte.js`, die Aufnahmen in `audio/film/<kennung>.mp3` (erzeugt von
 * `tools/stimme.mjs`). Ohne Ton trägt die Sprechkarte den Film allein.
 *
 * Der Zeiger ist eine SVG-Gruppe und bewegt sich über ihr `transform`-Attribut;
 * die Sprechkarte kennt nur zwei Plätze, oben und unten. So kommt auch der
 * Film ohne Inline-CSS aus.
 */
import { t } from '../texte.js';
import { zustand, aufListeSetzen } from '../zustand.js';
import { zeichneKatalog } from '../ui/katalog.js';
import { zeigeBereich, katalogAngedockt } from '../ui/schale.js';
import { schliesseDialog } from '../ui/dialog.js';
import { FilmEnde, FilmUhr } from './uhr.js';

const SVG_NS = 'http://www.w3.org/2000/svg';
const TON_ORDNER = 'audio/film';
const TAG = 86400000;

/** Was schon auf der Beispielliste steht, bevor der Film beginnt. */
export const BEISPIEL_LISTE = ['vollkornbrot', 'eier', 'kaffee'];
/** Was der Beispielhaushalt oft kauft – für die Szene „lernt mit". */
export const BEISPIEL_OFT = ['milch', 'bananen', 'butter', 'vollkornbrot', 'eier', 'tomaten'];

export function lesezeit(satz) {
    return Math.max(2400, satz.length * 62);
}

const uhr = new FilmUhr(() => bedienungZeigen());
const ton = typeof Audio === 'undefined' ? null : new Audio();
let stimmeAn = true;
let karte = null;
let zeiger = null;
let ort = { x: 0, y: 0 };
let teile = {};

function el(tag, klasse, text = '') {
    const knoten = document.createElement(tag);
    if (klasse) knoten.className = klasse;
    if (text) knoten.textContent = text;
    return knoten;
}

function knopf(klasse, text, tun, beschriftung = '') {
    const k = el('button', klasse, text);
    k.type = 'button';
    if (beschriftung) k.setAttribute('aria-label', beschriftung);
    k.addEventListener('click', tun);
    return k;
}

/* ── Zeiger ─────────────────────────────────────────────────────────────── */

function zeigerSetzen(x, y) {
    ort = { x, y };
    zeiger.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})`);
}

function zeigerBauen() {
    const ebene = document.createElementNS(SVG_NS, 'svg');
    ebene.setAttribute('class', 'film-zeiger');
    ebene.setAttribute('aria-hidden', 'true');
    zeiger = document.createElementNS(SVG_NS, 'g');
    const welle = document.createElementNS(SVG_NS, 'circle');
    welle.setAttribute('r', '20');
    welle.setAttribute('class', 'film-welle');
    const pfeil = document.createElementNS(SVG_NS, 'path');
    pfeil.setAttribute('d', 'M0 0 L0 22 L6 16.4 L10 25.4 L13.6 23.8 L9.6 15 L17.8 15 Z');
    zeiger.append(welle, pfeil);
    ebene.append(zeiger);
    document.body.append(ebene);
    zeigerSetzen(window.innerWidth * 0.5, window.innerHeight * 0.45);
}

function sichtbar(knoten) {
    if (!knoten || knoten.closest('[hidden]')) return null;
    const r = knoten.getBoundingClientRect();
    return r.width > 0 && r.height > 0 ? knoten : null;
}

async function finde(ziel) {
    for (let versuch = 0; versuch < 30; versuch++) {
        const knoten = sichtbar(typeof ziel === 'string' ? document.querySelector(ziel) : ziel());
        if (knoten) return knoten;
        await uhr.warte(100);
    }
    throw new Error(`Filmziel fehlt: ${ziel}`);
}

/** Bringt das Ziel ins Bild, rückt die Sprechkarte weg und fährt den Zeiger hin. */
async function zeigeAuf(ziel) {
    const knoten = await finde(ziel);
    /* Unten steht die Sprechkarte. Was dort läge, rollt zuerst in die Mitte;
       nur wenn das nicht reicht (Ende der Liste), weicht die Karte nach oben. */
    const kartenrand = window.innerHeight - 250;
    let r = knoten.getBoundingClientRect();
    const fest = Boolean(knoten.closest('.topbar, .tableiste, .suchzeile'));
    if (!fest && (r.top < 120 || r.bottom > kartenrand)) {
        knoten.scrollIntoView({ block: 'center', behavior: 'smooth' });
        await uhr.warte(520);
        r = knoten.getBoundingClientRect();
    }
    karte?.classList.toggle('oben', !fest && r.bottom > kartenrand);
    const von = { ...ort };
    const nach = { x: r.left + r.width * 0.55, y: r.top + r.height * 0.55 };
    await uhr.warte(620, (anteil) => {
        const sanft = anteil * anteil * (3 - 2 * anteil);
        zeigerSetzen(von.x + (nach.x - von.x) * sanft, von.y + (nach.y - von.y) * sanft);
    });
    return knoten;
}

async function tippe(ziel) {
    const knoten = await zeigeAuf(ziel);
    zeiger.classList.remove('tippt');
    void zeiger.getBoundingClientRect();
    zeiger.classList.add('tippt');
    await uhr.warte(150);
    /* Zwischen Hinfahren und Tippen kann die Liste neu gezeichnet worden sein. */
    (knoten.isConnected ? knoten : await finde(ziel)).click();
    await uhr.warte(420);
}

async function schreibe(auswahl, text) {
    const feld = await zeigeAuf(auswahl);
    for (let i = 1; i <= text.length; i++) {
        feld.value = text.slice(0, i);
        feld.dispatchEvent(new Event('input', { bubbles: true }));
        await uhr.warte(150);
    }
}

function sucheLeeren() {
    const feld = document.getElementById('katalog-suche');
    feld.value = '';
    feld.dispatchEvent(new Event('input', { bubbles: true }));
}

const kachel = (id) => `#katalog-inhalt .kachel[data-artikel-id="${id}"]`;
const zeile = (id) => `#liste-inhalt .listenkarte[data-artikel-id="${id}"]`;
const knopfMitText = (wurzel, text) => () =>
    [...document.querySelectorAll(`${wurzel} button`)].find((k) => k.textContent === text);

async function zumKatalog() {
    if (!katalogAngedockt()) await tippe('#tab-katalog');
}
async function zurListe() {
    if (!katalogAngedockt()) await tippe('#tab-liste');
}

/* ── Drehbuch ───────────────────────────────────────────────────────────── */

const SZENEN = [
    ['start'],
    ['kacheln', async () => {
        await zumKatalog();
        await tippe(kachel('aepfel'));
        await tippe(kachel('bananen'));
    }],
    ['suche', async () => {
        await schreibe('#katalog-suche', 'Milch');
        await tippe(kachel('milch'));
        await uhr.warte(300);
        sucheLeeren();
    }],
    ['liste', async () => {
        await zurListe();
        await zeigeAuf(zeile('aepfel'));
        await zeigeAuf(zeile('vollkornbrot'));
        await zeigeAuf(zeile('milch'));
    }],
    ['abhaken', async () => {
        await tippe(zeile('aepfel'));
        await tippe(zeile('bananen'));
        await uhr.warte(900);
        await tippe(`${zeile('bananen')}.ist-erledigt`);
    }],
    ['lernen', async () => {
        const jetzt = Date.now();
        BEISPIEL_OFT.forEach((id, i) => {
            const artikel = zustand.artikel.get(id);
            artikel.letzteKaeufe = [jetzt - (14 + i) * TAG, jetzt - (7 + i) * TAG];
        });
        zeichneKatalog();
        document.getElementById('bereich-katalog').scrollTop = 0;
        await zumKatalog();
        await zeigeAuf(kachel('milch'));
    }],
    ['experte', async () => {
        await uhr.warte(900);
        await tippe('#modus-schalter .seg[data-modus="experte"]');
        await tippe('#tab-mehr');
        await zeigeAuf('.rezept-knopf');
    }],
    ['teilen', async () => {
        await tippe('#modus-schalter .seg[data-modus="basis"]');
        await tippe(knopfMitText('#bereich-mehr', t('qr.knopf')));
        await uhr.warte(2600);
    }],
    ['privat', async () => {
        schliesseDialog();
        await tippe('#tab-liste');
    }],
    ['ende']
];

export const SZENEN_FOLGE = SZENEN.map(([kennung]) => kennung);

async function sprich(kennung) {
    const satz = t(`film.saetze.${kennung}`);
    if (stimmeAn && ton) {
        ton.src = `${TON_ORDNER}/${kennung}.mp3`;
        if (await uhr.spiele(ton, { stumm: () => !stimmeAn })) return;
    }
    await uhr.warte(lesezeit(satz));
}

async function abspielen() {
    try {
        for (const [i, [kennung, handlung]] of SZENEN.entries()) {
            teile.satz.textContent = t(`film.saetze.${kennung}`);
            teile.stand.textContent = `${i + 1}/${SZENEN.length}`;
            karte.dataset.szene = kennung;
            await Promise.all([sprich(kennung), handlung?.()]);
            await uhr.warte(350);
        }
        schlusskarte(t('film.schlussTitel'), t('film.schlussText'));
    } catch (fehler) {
        if (fehler instanceof FilmEnde) return;
        console.warn('[EinkaufsFuchs] Film angehalten', fehler);
        uhr.beenden();
        ton?.pause();
        schlusskarte(t('film.fehlerTitel'), t('film.fehlerText'));
    }
}

/* ── Bedienung ──────────────────────────────────────────────────────────── */

function verlassen() {
    uhr.beenden();
    ton?.pause();
    /* Ein neuer Aufruf statt Aufräumen: Er öffnet wieder die echte Datenbank. */
    window.location.replace('./');
}

function bedienungZeigen() {
    if (!karte) return;
    const steht = uhr.angehalten;
    karte.classList.toggle('steht', steht);
    teile.pause.textContent = steht ? '▶' : '❚❚';
    teile.pause.setAttribute('aria-label', t(steht ? 'film.weiter' : 'film.pause'));
    teile.stimme.setAttribute('aria-pressed', String(stimmeAn));
    teile.stimme.setAttribute('aria-label', t(stimmeAn ? 'film.stimmeAus' : 'film.stimmeAn'));
    teile.stimme.textContent = stimmeAn ? '🔊' : '🔇';
}

function pauseWechseln() {
    if (uhr.angehalten) uhr.weiter(); else uhr.anhalten();
}

function sprechkarteBauen() {
    karte = el('section', 'film-karte');
    karte.setAttribute('aria-label', t('film.titel'));
    const fuchs = el('img', 'film-fuchs');
    fuchs.src = document.querySelector('.brand-icon').src;
    fuchs.alt = '';
    teile.satz = el('p', 'film-satz');
    teile.satz.setAttribute('aria-live', 'polite');
    const fuss = el('div', 'film-fuss');
    const kopf = el('span', 'film-kopf', t('film.kopf'));
    teile.stand = el('span', 'film-stand');
    teile.stimme = knopf('film-knopf', '', () => { stimmeAn = !stimmeAn; bedienungZeigen(); });
    teile.pause = knopf('film-knopf', '', pauseWechseln);
    fuss.append(kopf, teile.stand, teile.stimme, teile.pause,
        knopf('film-knopf film-beenden', '✕', verlassen, t('film.beenden')));
    karte.append(fuchs, teile.satz, fuss);
    document.body.append(karte);
    bedienungZeigen();
}

function auflage(titel, text, ...knoepfe) {
    document.querySelector('.film-auflage')?.remove();
    const wand = el('div', 'film-auflage');
    const blatt = el('div', 'film-blatt');
    blatt.setAttribute('role', 'dialog');
    blatt.setAttribute('aria-modal', 'true');
    blatt.setAttribute('aria-label', titel);
    blatt.append(el('h2', '', titel), el('p', '', text), ...knoepfe);
    wand.append(blatt);
    document.body.append(wand);
    /* Das Blatt bekommt den Fokus, nicht der Knopf: So liest eine Vorlesehilfe
       zuerst die Überschrift. */
    blatt.tabIndex = -1;
    blatt.focus();
    return blatt;
}

function schlusskarte(titel, text) {
    karte?.remove();
    karte = null;
    zeiger?.ownerSVGElement?.remove();
    auflage(titel, text,
        knopf('primary', t('film.selbst'), verlassen),
        knopf('', t('film.nochmal'), () => window.location.reload())
    ).append(el('p', 'film-quelle', t('film.stimmeQuelle')));
}

function losgehts() {
    document.querySelector('.film-auflage')?.remove();
    zeigerBauen();
    sprechkarteBauen();
    abspielen();
}

/** Beispielliste aufsetzen und den Film beginnen. */
export async function filmStarten() {
    document.body.classList.add('film-laeuft');
    /* Tipps landen auf dem Schild und halten den Film an; die App darunter
       wird nur vom Film selbst bedient. */
    const schild = el('div', 'film-schild');
    schild.addEventListener('click', () => { if (karte) pauseWechseln(); });
    document.body.append(schild);
    document.getElementById('app').inert = true;
    document.addEventListener('keydown', (ereignis) => { if (ereignis.key === 'Escape') verlassen(); });
    document.addEventListener('visibilitychange', () => { if (document.hidden) uhr.anhalten(); });

    for (const id of BEISPIEL_LISTE) await aufListeSetzen(id);
    zeigeBereich('liste');

    /* Der Tipp auf „Film ansehen" lag noch auf der vorigen Seite. Manche
       Browser (Safari) verlangen für Ton einen Tipp auf dieser hier: Dann –
       und nur dann – fragt eine Startkarte danach. */
    try {
        ton.src = `${TON_ORDNER}/bereit.mp3`;
        await ton.play();
    } catch (fehler) {
        if (fehler?.name === 'NotAllowedError') {
            auflage(t('film.titel'), t('film.startText'),
                knopf('primary', t('film.starten'), () => {
                    ton.play().catch(() => {});
                    losgehts();
                }),
                knopf('', t('film.ohneTon'), () => { stimmeAn = false; losgehts(); }),
                knopf('film-leise', t('film.zurApp'), verlassen));
            return;
        }
    }
    losgehts();
}
