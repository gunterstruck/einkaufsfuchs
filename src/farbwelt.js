/**
 * Farbwelt-Wechsler – am Fuchskopf und am Mond/Sonne-Knopf rechts oben.
 *
 * Ein Tipp auf einen von beiden wechselt sanft zwischen
 * „Pastell-Tag“ (hell, freundlich im Supermarkt) und „Sternennacht“ (ruhig
 * abends auf dem Sofa). Beim allerersten Besuch neigt der Fuchs einmal leicht
 * den Kopf als stillen Hinweis.
 */

import { t } from './texte.js';
import { melde } from './ui/schale.js';

export const FARBWELT_SCHLUESSEL = 'foxi_farbwelt_v1';
const HINWEIS_SCHLUESSEL = 'foxi_fuchs_hinweis_v1';

export function aktuelleFarbwelt() {
    const attr = document.documentElement.dataset.theme;
    if (attr === 'night' || attr === 'pastel') return attr;
    try {
        const gespeichert = localStorage.getItem(FARBWELT_SCHLUESSEL);
        if (gespeichert === 'night' || gespeichert === 'pastel') return gespeichert;
    } catch {
        /* Speicher gesperrt */
    }
    return 'pastel';
}

export function naechsteFarbwelt(welt) {
    return welt === 'pastel' ? 'night' : 'pastel';
}

export function farbweltName(welt) {
    return welt === 'night' ? t('farbwelt.night') : t('farbwelt.pastel');
}

export function farbweltSetzen(welt) {
    document.documentElement.dataset.theme = welt;
    try {
        localStorage.setItem(FARBWELT_SCHLUESSEL, welt);
    } catch {
        /* Speicher gesperrt */
    }
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
        meta.setAttribute('content', welt === 'night' ? '#0b0a1a' : '#0d9488');
    }
}

export function farbweltVerdrahten() {
    const fuchs = document.getElementById('brand-fox');
    const schalter = document.getElementById('farbwelt-knopf');
    const knoepfe = [fuchs, schalter].filter(Boolean);
    if (knoepfe.length === 0) return;

    const beschriften = (welt) => {
        const text = t('farbwelt.beschriftung', farbweltName(welt));
        for (const knopf of knoepfe) {
            knopf.setAttribute('aria-label', text);
            knopf.setAttribute('title', text);
        }
        /* Der Knopf zeigt, wohin er führt – nicht, wo man ist. */
        if (schalter) schalter.textContent = welt === 'night' ? '☀️' : '🌙';
    };

    const start = aktuelleFarbwelt();
    document.documentElement.dataset.theme = start;
    beschriften(start);

    const wechseln = () => {
        const neu = naechsteFarbwelt(aktuelleFarbwelt());
        farbweltSetzen(neu);
        beschriften(neu);
        melde(t('farbwelt.meldung', farbweltName(neu)));
        try {
            localStorage.setItem(HINWEIS_SCHLUESSEL, '1');
        } catch {
            /* egal */
        }
    };
    for (const knopf of knoepfe) knopf.addEventListener('click', wechseln);

    const reduziert = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches === true;
    let gesehen = false;
    try {
        gesehen = localStorage.getItem(HINWEIS_SCHLUESSEL) === '1';
    } catch {
        gesehen = false;
    }
    if (fuchs && !reduziert && !gesehen) {
        window.setTimeout(() => {
            if (document.visibilityState === 'hidden') return;
            fuchs.classList.add('fuchs-neigen');
            window.setTimeout(() => fuchs.classList.remove('fuchs-neigen'), 900);
        }, 1500);
    }
}
