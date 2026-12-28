/**
 * Fuchs-Himmel – der gemeinsame, ruhige Hintergrund der Fuchs-Familie.
 *
 * Pastell-Tag: bunte Punkte, funkelnde Sternchen, ein paar kleine Luftballons.
 * Sternennacht: Sterne, wandernde Lichtpunkte, selten eine Sternschnuppe.
 *
 * Er liegt genau einmal hinter der ganzen App und nimmt keine Tipps an. Die
 * Gestaltung steht vollständig in `styles/himmel.css`; hier entstehen nur
 * Elemente mit Klassen, kein Inline-CSS.
 *
 * Wie auf der Homepage schweben Ballons und Lichtpunkte auch dann, wenn das
 * Gerät „weniger Bewegung" meldet – auf Firmen-PCs sind die Windows-Animationen
 * oft pauschal aus. Dafür gibt es unter „Mehr" einen echten Ausschalter.
 */

export const HIMMEL_SCHLUESSEL = 'foxi_himmel_v1';

export function himmelIstAus() {
    try {
        return localStorage.getItem(HIMMEL_SCHLUESSEL) === 'aus';
    } catch {
        return false;
    }
}

export function himmelSetzen(aus) {
    try {
        localStorage.setItem(HIMMEL_SCHLUESSEL, aus ? 'aus' : 'an');
    } catch {
        /* Speicher gesperrt: Die Wahl gilt dann bis zum Neuladen. */
    }
    document.querySelector('.fh-sky')?.classList.toggle('fh-aus', aus);
}

const TEILE = [
    'fh-stars fh-stars--far',
    'fh-stars fh-stars--near',
    'fh-spark fh-spark--1',
    'fh-spark fh-spark--2',
    'fh-spark fh-spark--3',
    'fh-spark fh-spark--4',
    'fh-shoot fh-shoot--1',
    'fh-shoot fh-shoot--2',
    'fh-drift fh-drift--1',
    'fh-drift fh-drift--2',
    'fh-drift fh-drift--3',
    'fh-balloon fh-balloon--1',
    'fh-balloon fh-balloon--2',
    'fh-balloon fh-balloon--3',
    'fh-balloon fh-balloon--4'
];

export function himmelAufziehen() {
    if (document.querySelector('.fh-sky')) return;

    const himmel = document.createElement('div');
    himmel.className = 'fh-sky';
    himmel.setAttribute('aria-hidden', 'true');
    for (const klasse of TEILE) {
        const teil = document.createElement('span');
        teil.className = klasse;
        himmel.append(teil);
    }
    himmel.classList.toggle('fh-aus', himmelIstAus());
    document.body.prepend(himmel);

    /* Im Hintergrund ruht der Himmel – das schont den Akku. */
    const abgleichen = () => himmel.classList.toggle('fh-paused', document.hidden);
    document.addEventListener('visibilitychange', abgleichen);
    abgleichen();
}
