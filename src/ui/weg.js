/**
 * Bildschirm „Der Weg“ – nach dem WanderFuchs-Prinzip.
 *
 * Eine geschwungene SVG-Linie verbindet die 5 Stationen vom ersten Tipp bis
 * zum entspannten Einkauf. Streng CSP-rein (default-src 'self'; style-src 'self'):
 * kein innerHTML, kein Inline-CSS, keine .style-Zuweisungen – der mitlaufende
 * EinkaufsFuchs bewegt sich als SVG-Gruppe per transform-Attribut.
 */

import { t } from '../texte.js';
import { zeigeBereich, beiBereichswechsel } from './schale.js';
import { FILM_ADRESSE } from '../film/modus.js';

const SVG_NS = 'http://www.w3.org/2000/svg';
const ICON_HREF = 'icons/foxi.svg?v=0.21.0';

let behaelter = null;
let scrollBereich = null;
let aufgebaut = false;
let leisteEl = null;

let trackEl = null;
let restPath = null;
let randPath = null;
let gegangenPath = null;
let clipRect = null;
let verlaufEl = null;
let fuchsGruppe = null;
let punkteEls = [];
let dotButtons = [];
let leisteTextEl = null;
let marken = [];

let fuchsPos = { x: 0, y: 12 };
let fuchsZiel = { x: 0, y: 12 };
let fuchsFrame = 0;

/**
 * Einstieg über einen Link: `./#weg` zeigt zuerst die Erklärung (Homepage).
 * Der Anker verschwindet sofort aus der Adresse – neu laden, merken und
 * installieren führen wieder zur eigenen Liste.
 */
export function wegAusAdresse(ort = window.location) {
    if (ort?.hash !== '#weg') return false;
    window.history.replaceState(null, '', ort.pathname + ort.search);
    zeigeBereich('weg');
    return true;
}

function el(tag, className = '', text = '') {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
}

function svgEl(tag, attrs = {}) {
    const node = document.createElementNS(SVG_NS, tag);
    for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, String(v));
    return node;
}

function flaggenIcon() {
    const svg = svgEl('svg', { viewBox: '0 0 24 24', 'aria-hidden': 'true' });
    svg.append(svgEl('path', { d: 'M5 22V3h1.6v1.2h12.2l-2.4 4.3 2.4 4.3H6.6V22z' }));
    return svg;
}

function qrMiniSvg() {
    const svg = svgEl('svg', {
        class: 'ef-mini-qr-svg',
        viewBox: '0 0 28 28',
        'aria-hidden': 'true'
    });
    const rects = [
        [2, 2, 8, 8], [4, 4, 4, 4],
        [18, 2, 8, 8], [20, 4, 4, 4],
        [2, 18, 8, 8], [4, 20, 4, 4],
        [12, 6, 3, 3], [12, 12, 4, 4], [18, 13, 3, 3],
        [13, 19, 3, 3], [18, 19, 4, 4], [23, 18, 3, 3], [22, 23, 4, 3]
    ];
    rects.forEach(([x, y, w, h], idx) => {
        const isHole = idx === 1 || idx === 3 || idx === 5;
        svg.append(svgEl('rect', {
            x, y, width: w, height: h, rx: 0.8,
            fill: isHole ? 'var(--color-surface-2)' : 'currentColor'
        }));
    });
    return svg;
}

function karteStation1() {
    const karte = el('div', 'ef-station-card');
    karte.append(el('span', 'ef-mini-badge', t('weg.karte1Badge')));
    const grid = el('div', 'ef-mini-tiles');
    t('weg.karte1Kacheln').forEach((label, idx) => {
        grid.append(el('span', idx < 2 ? 'ef-mini-tile ist-aktiv' : 'ef-mini-tile', label));
    });
    karte.append(grid);
    return karte;
}

function karteStation2() {
    const karte = el('div', 'ef-station-card');
    karte.append(el('span', 'ef-mini-badge', t('weg.karte2Badge')));
    const rows = el('div', 'ef-mini-rows');
    t('weg.karte2Zeilen').forEach((zeile) => rows.append(el('div', 'ef-mini-row', zeile)));
    karte.append(rows);
    return karte;
}

function karteStation3() {
    const karte = el('div', 'ef-station-card');
    const sw = el('div', 'ef-mini-switch');
    sw.append(el('span', 'ist-aktiv', t('tiefe.basis')), el('span', '', t('tiefe.experte')));
    const chips = el('div', 'ef-mini-chips');
    t('weg.karte3Chips').forEach((c) => chips.append(el('span', 'ef-mini-chip', c)));
    karte.append(sw, chips);
    return karte;
}

function karteStation4() {
    const karte = el('div', 'ef-station-card');
    karte.append(el('span', 'ef-mini-badge', t('weg.karte4Badge')));
    const wrap = el('div', 'ef-mini-qr-wrap');
    const chips = el('div', 'ef-mini-chips');
    t('weg.karte4Chips').forEach((c) => chips.append(el('span', 'ef-mini-chip', c)));
    wrap.append(qrMiniSvg(), chips);
    karte.append(wrap);
    return karte;
}

function karteStation5() {
    const karte = el('div', 'ef-station-card');
    const rows = el('div', 'ef-mini-rows');
    t('weg.karte5Zeilen').forEach((zeile) => rows.append(el('div', 'ef-mini-row', zeile)));
    karte.append(rows);
    return karte;
}

function stationBauen({ nr, seite, titel, text, karte, istZiel = false }) {
    const sec = el('section', `ef-punkt ${seite}`);
    sec.dataset.punkt = String(nr);

    const marke = el('span', 'ef-marke');
    marke.setAttribute('aria-hidden', 'true');
    if (istZiel) marke.append(flaggenIcon());
    else marke.textContent = String(nr);

    const textBox = el('div', 'ef-punkt-text');
    textBox.append(
        el('p', 'ef-punkt-dach', istZiel ? t('weg.zielDach') : t('weg.punktDach', nr)),
        el('h2', '', titel),
        el('p', '', text)
    );

    sec.append(marke, textBox, karte);

    if (istZiel) {
        const aktionen = el('div', 'ef-ziel-actions');
        const zurListe = el('button', 'ef-btn-haupt', t('weg.zurListe'));
        zurListe.type = 'button';
        zurListe.addEventListener('click', () => zeigeBereich('liste'));

        const zumKatalog = el('button', 'ef-btn-soft', t('weg.zumKatalog'));
        zumKatalog.type = 'button';
        zumKatalog.addEventListener('click', () => zeigeBereich('katalog'));

        aktionen.append(zurListe, zumKatalog);
        sec.append(aktionen);
    }

    return sec;
}

function startX() {
    if (!trackEl) return 220;
    return Math.round(trackEl.clientWidth * 0.78);
}

function mitte(node) {
    const r = node.getBoundingClientRect();
    const o = trackEl.getBoundingClientRect();
    return { x: r.left - o.left + r.width / 2, y: r.top - o.top + r.height / 2 };
}

function punktAufHoehe(y) {
    if (!gegangenPath || typeof gegangenPath.getTotalLength !== 'function') {
        return { x: startX(), y };
    }
    const total = gegangenPath.getTotalLength();
    if (!total) return { x: startX(), y };
    let lo = 0;
    let hi = total;
    for (let i = 0; i < 24; i++) {
        const m = (lo + hi) / 2;
        if (gegangenPath.getPointAtLength(m).y < y) lo = m;
        else hi = m;
    }
    const pt = gegangenPath.getPointAtLength(lo);
    return { x: pt.x, y: pt.y };
}

function setzeFuchsTransform(x, y) {
    if (!fuchsGruppe) return;
    fuchsGruppe.setAttribute('transform', `translate(${Math.round(x)} ${Math.round(y)})`);
}

function animiereFuchsZu(zielX, zielY) {
    fuchsZiel = { x: zielX, y: zielY };
    const reduziert = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduziert || (fuchsPos.x === 0 && fuchsPos.y === 12)) {
        fuchsPos = { ...fuchsZiel };
        setzeFuchsTransform(fuchsPos.x, fuchsPos.y);
        return;
    }
    if (fuchsFrame) return;
    const schritt = () => {
        const dx = fuchsZiel.x - fuchsPos.x;
        const dy = fuchsZiel.y - fuchsPos.y;
        if (Math.hypot(dx, dy) < 0.8) {
            fuchsPos = { ...fuchsZiel };
            setzeFuchsTransform(fuchsPos.x, fuchsPos.y);
            fuchsFrame = 0;
            return;
        }
        fuchsPos.x += dx * 0.18;
        fuchsPos.y += dy * 0.18;
        setzeFuchsTransform(fuchsPos.x, fuchsPos.y);
        fuchsFrame = requestAnimationFrame(schritt);
    };
    fuchsFrame = requestAnimationFrame(schritt);
}

function laufen() {
    if (!marken.length || !scrollBereich || !trackEl || !clipRect) return;
    const scRect = scrollBereich.getBoundingClientRect();
    const o = trackEl.getBoundingClientRect();
    const ziel = marken[marken.length - 1];

    const ankerY = scRect.top + scRect.height * 0.54;
    const targetY = Math.max(0, Math.min(ziel.y, ankerY - o.top));
    const pt = punktAufHoehe(targetY);

    clipRect.setAttribute('height', String(Math.max(0, Math.round(pt.y + 60))));

    let erreicht = 0;
    punkteEls.forEach((p, i) => {
        const ok = pt.y >= marken[i].y - 10;
        p.querySelector('.ef-marke')?.classList.toggle('erreicht', ok);
        if (ok) erreicht = i + 1;
    });

    let ort = { x: startX(), y: 18 };
    if (erreicht > 0 && marken[erreicht - 1]) {
        const m = marken[erreicht - 1];
        const cls = punkteEls[erreicht - 1].classList;
        const dx = cls.contains('rechts') ? -46 : cls.contains('links') ? 46 : -52;
        ort = { x: m.x + dx, y: m.y - 14 };
    }
    animiereFuchsZu(ort.x, ort.y);

    dotButtons.forEach((btn, i) => {
        btn.classList.toggle('erreicht', i < erreicht);
        btn.classList.toggle('aktuell', i + 1 === erreicht);
    });
    if (leisteTextEl) {
        leisteTextEl.textContent =
            erreicht === 0
                ? t('weg.startLabel')
                : erreicht >= 5
                    ? t('weg.zielLabel')
                    : t('weg.schrittVon', erreicht);
    }
}

export function aktualisiereWegGeometrie() {
    if (!aufgebaut || !trackEl || scrollBereich?.hidden) return;
    const breite = trackEl.clientWidth;
    if (!breite) return;

    const start = { x: startX(), y: 10 };
    marken = punkteEls.map((p) => mitte(p.querySelector('.ef-marke')));
    if (!marken.length) return;

    const alle = [start, ...marken];
    let d = `M ${start.x} ${start.y}`;
    for (let i = 1; i < alle.length; i++) {
        const a = alle[i - 1];
        const b = alle[i];
        const dy = b.y - a.y;
        const c1 = i === 1
            ? { x: a.x + 0.35 * dy * 0.3, y: a.y + dy * 0.35 }
            : { x: a.x, y: a.y + dy * 0.55 };
        const c2 = { x: b.x, y: b.y - dy * 0.55 };
        d += ` C ${c1.x} ${c1.y}, ${c2.x} ${c2.y}, ${b.x} ${b.y}`;
    }
    for (const p of [restPath, randPath, gegangenPath]) p?.setAttribute('d', d);
    verlaufEl?.setAttribute('y2', String(Math.round(marken[marken.length - 1].y)));
    laufen();
}

function springeZuStation(nr) {
    const ziel = punkteEls[nr - 1];
    if (!ziel) return;
    const reduziert = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    ziel.scrollIntoView({ behavior: reduziert ? 'auto' : 'smooth', block: 'center' });
}

function aufbauen() {
    if (!behaelter || aufgebaut) return;
    behaelter.textContent = '';

    const stage = el('div', 'ef-weg-stage');

    // Hero
    const hero = el('section', 'ef-weg-hero');
    hero.append(
        el('p', 'ef-weg-eyebrow', t('weg.eyebrow')),
        el('h1', '', t('weg.headline')),
        el('p', 'ef-weg-sub', t('weg.subline'))
    );
    const heroActions = el('div', 'ef-weg-hero-actions');
    const heroBtn = el('button', 'ef-weg-hero-btn', t('weg.heroCta'));
    heroBtn.type = 'button';
    heroBtn.addEventListener('click', () => zeigeBereich('liste'));
    const filmBtn = el('button', 'ef-weg-film-btn', t('weg.filmKnopf'));
    filmBtn.type = 'button';
    filmBtn.addEventListener('click', () => window.location.assign(FILM_ADRESSE));
    heroActions.append(heroBtn, filmBtn);
    hero.append(heroActions);
    stage.append(hero);

    // Track mit geschwungener SVG-Linie & SVG-Fuchs
    trackEl = el('div', 'ef-weg-track');

    const svg = svgEl('svg', { class: 'ef-weg-linie', 'aria-hidden': 'true' });
    const defs = svgEl('defs');
    const clip = svgEl('clipPath', { id: 'ef-weg-clip' });
    clipRect = svgEl('rect', { x: -60, y: -60, width: 900, height: 0 });
    clip.append(clipRect);

    const fuchsClip = svgEl('clipPath', { id: 'ef-fuchs-rund' });
    fuchsClip.append(svgEl('circle', { cx: 0, cy: 0, r: 18 }));

    /* Türkis → Blau → Violett, von der ersten Station bis zum Ziel. */
    verlaufEl = svgEl('linearGradient', {
        id: 'ef-weg-verlauf', gradientUnits: 'userSpaceOnUse', x1: 0, y1: 0, x2: 0, y2: 1000
    });
    verlaufEl.append(
        svgEl('stop', { offset: 0, class: 'ef-weg-farbe-a' }),
        svgEl('stop', { offset: 0.5, class: 'ef-weg-farbe-b' }),
        svgEl('stop', { offset: 1, class: 'ef-weg-farbe-c' })
    );
    defs.append(clip, fuchsClip, verlaufEl);
    svg.append(defs);

    restPath = svgEl('path', { class: 'ef-weg-rest', stroke: 'url(#ef-weg-verlauf)' });
    const gegangenGruppe = svgEl('g', { 'clip-path': 'url(#ef-weg-clip)' });
    randPath = svgEl('path', { class: 'ef-weg-rand' });
    gegangenPath = svgEl('path', { class: 'ef-weg-gegangen', stroke: 'url(#ef-weg-verlauf)' });
    gegangenGruppe.append(randPath, gegangenPath);

    fuchsGruppe = svgEl('g', { class: 'ef-weg-fuchs-gruppe', transform: 'translate(220 18)' });
    fuchsGruppe.append(
        svgEl('circle', { class: 'ef-weg-fuchs-halo', cx: 0, cy: 0, r: 21 }),
        svgEl('image', {
            href: ICON_HREF,
            x: -18,
            y: -18,
            width: 36,
            height: 36,
            'clip-path': 'url(#ef-fuchs-rund)'
        })
    );

    svg.append(restPath, gegangenGruppe, fuchsGruppe);
    trackEl.append(svg);

    const intro = el('p', 'ef-weg-intro');
    intro.append(el('strong', '', t('weg.introTitle')), document.createTextNode(t('weg.introSub')));
    trackEl.append(intro);

    punkteEls = [
        stationBauen({
            nr: 1, seite: 'rechts',
            titel: t('weg.schritt1Titel'), text: t('weg.schritt1Text'),
            karte: karteStation1()
        }),
        stationBauen({
            nr: 2, seite: 'links',
            titel: t('weg.schritt2Titel'), text: t('weg.schritt2Text'),
            karte: karteStation2()
        }),
        stationBauen({
            nr: 3, seite: 'rechts',
            titel: t('weg.schritt3Titel'), text: t('weg.schritt3Text'),
            karte: karteStation3()
        }),
        stationBauen({
            nr: 4, seite: 'links',
            titel: t('weg.schritt4Titel'), text: t('weg.schritt4Text'),
            karte: karteStation4()
        }),
        stationBauen({
            nr: 5, seite: 'ziel', istZiel: true,
            titel: t('weg.schritt5Titel'), text: t('weg.schritt5Text'),
            karte: karteStation5()
        })
    ];
    trackEl.append(...punkteEls);
    stage.append(trackEl);
    behaelter.append(stage);

    // Schwebende untere Fortschritts- & Aktionsleiste
    leisteEl = el('nav', 'ef-weg-leiste');
    leisteEl.setAttribute('aria-label', t('weg.eyebrow'));
    leisteEl.hidden = true;

    const cta = el('button', 'ef-weg-leiste-cta', t('weg.zurListe'));
    cta.type = 'button';
    cta.addEventListener('click', () => zeigeBereich('liste'));

    const fortschritt = el('div', 'ef-weg-fortschritt');
    const punkteWrap = el('span', 'ef-weg-punkte');
    dotButtons = [1, 2, 3, 4, 5].map((nr) => {
        const b = el('button', nr === 5 ? 'ziel-dot' : '');
        b.type = 'button';
        b.setAttribute('aria-label', nr === 5 ? t('weg.zielDach') : t('weg.punktDach', nr));
        b.addEventListener('click', () => springeZuStation(nr));
        punkteWrap.append(b);
        return b;
    });
    leisteTextEl = el('span', '', t('weg.startLabel'));
    fortschritt.append(punkteWrap, leisteTextEl);
    leisteEl.append(cta, fortschritt);
    document.body.append(leisteEl);

    scrollBereich?.addEventListener('scroll', laufen, { passive: true });
    window.addEventListener('resize', aktualisiereWegGeometrie);
    if (typeof ResizeObserver !== 'undefined') {
        new ResizeObserver(aktualisiereWegGeometrie).observe(trackEl);
    }

    aufgebaut = true;
}

export function wegVerdrahten() {
    behaelter = document.getElementById('weg-inhalt');
    scrollBereich = document.getElementById('bereich-weg');
    if (!behaelter || !scrollBereich) return;

    beiBereichswechsel((name) => {
        if (leisteEl) leisteEl.hidden = name !== 'weg';
        if (name === 'weg') requestAnimationFrame(aktualisiereWegGeometrie);
    });
}

export function zeichneWeg() {
    if (!behaelter) return;
    if (!aufgebaut) aufbauen();
    if (leisteEl) leisteEl.hidden = false;
    requestAnimationFrame(aktualisiereWegGeometrie);
}
