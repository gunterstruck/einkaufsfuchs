/**
 * Die Uhr des Films: Sie steht still, solange er angehalten ist, und jede
 * Wartezeit endet sofort, wenn er beendet wird. Bauweise aus dem BergFuchs.
 */
export class FilmEnde extends Error {
    constructor() { super('Film beendet'); }
}

const TAKT = 50;

export class FilmUhr {
    constructor(beiWechsel = () => {}, jetzt = () => Date.now()) {
        this.angehalten = false;
        this.beendet = false;
        this.beiWechsel = beiWechsel;
        this.jetzt = jetzt;
    }

    anhalten() { if (!this.angehalten && !this.beendet) { this.angehalten = true; this.beiWechsel(); } }
    weiter() { if (this.angehalten && !this.beendet) { this.angehalten = false; this.beiWechsel(); } }
    beenden() { this.beendet = true; this.angehalten = false; }
    pruefe() { if (this.beendet) throw new FilmEnde(); }

    /** Wartet `ms` laufende Filmzeit. `schritt` bekommt den Anteil von 0 bis 1. */
    warte(ms, schritt = null) {
        let vergangen = 0;
        let zuletzt = this.jetzt();
        return new Promise((erfuellen, ablehnen) => {
            const weiter = () => {
                if (this.beendet) { ablehnen(new FilmEnde()); return; }
                const zeit = this.jetzt();
                if (!this.angehalten) vergangen += zeit - zuletzt;
                zuletzt = zeit;
                schritt?.(ms > 0 ? Math.min(1, vergangen / ms) : 1);
                if (vergangen >= ms) erfuellen();
                else setTimeout(weiter, schritt && !this.angehalten ? 16 : Math.min(TAKT, Math.max(1, ms - vergangen)));
            };
            weiter();
        });
    }

    /**
     * Spielt eine Aufnahme bis zum Ende, hält mit dem Film an und läuft mit
     * ihm weiter. `false`, wenn sie nicht zu hören ist – dann trägt die
     * Sprechblase den Satz allein.
     */
    spiele(ton, { stumm = () => false } = {}) {
        return new Promise((erfuellen, ablehnen) => {
            let laeuft = false;
            let gewartet = 0;
            let zuletzt = this.jetzt();
            const fertig = (ergebnis) => {
                clearInterval(zeitgeber);
                ton.removeEventListener('ended', beiEnde);
                ton.removeEventListener('error', beiFehler);
                if (ergebnis instanceof FilmEnde) ablehnen(ergebnis); else erfuellen(ergebnis);
            };
            const beiEnde = () => fertig(true);
            const beiFehler = () => fertig(false);
            const starten = () => {
                laeuft = true;
                Promise.resolve(ton.play()).catch((fehler) => {
                    /* Ein Anhalten kurz nach dem Start bricht `play()` ab; das ist kein Fehlschlag. */
                    if (fehler?.name === 'AbortError') laeuft = false;
                    else fertig(false);
                });
            };
            const zeitgeber = setInterval(() => {
                const zeit = this.jetzt();
                const seit = zeit - zuletzt;
                zuletzt = zeit;
                if (this.beendet) { ton.pause(); fertig(new FilmEnde()); return; }
                if (stumm()) { ton.pause(); fertig(false); return; }
                if (this.angehalten) {
                    if (laeuft) { laeuft = false; ton.pause(); }
                    return;
                }
                if (!laeuft) starten();
                gewartet += seit;
                const laenge = Number.isFinite(ton.duration) ? ton.duration * 1000 : 6000;
                if (gewartet > laenge + 5000) { ton.pause(); fertig(false); }
            }, TAKT);
            ton.addEventListener('ended', beiEnde);
            ton.addEventListener('error', beiFehler);
            if (!this.angehalten) starten();
        });
    }
}
