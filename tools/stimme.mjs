/**
 * Nimmt die Sätze des Kurzfilms auf – mit Piper und der Stimme Thorsten,
 * vollständig auf diesem Rechner. Aus dem BergFuchs übernommen.
 *
 * Piper und das Stimmmodell bleiben hier; die App lädt nur die fertigen
 * MP3-Dateien aus `audio/film/`. Einrichtung: `docs/STIMME.md`.
 *
 *   PIPER_PYTHON=…/python.exe PIPER_MODEL=…/de_DE-thorsten-high.onnx \
 *   FFMPEG_PATH=…/ffmpeg.exe node tools/stimme.mjs
 *
 * Unveränderte Sätze bleiben liegen; FORCE=1 nimmt alle neu auf.
 */
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import DE from '../src/texte.js';

const ziel = join(dirname(fileURLToPath(import.meta.url)), '..', 'audio', 'film');
const verzeichnis = join(ziel, 'aufnahmen.json');
const python = process.env.PIPER_PYTHON || 'python';
const modell = process.env.PIPER_MODEL;
const ffmpeg = process.env.FFMPEG_PATH || 'ffmpeg';
if (!modell) throw new Error('PIPER_MODEL fehlt (Pfad zu de_DE-thorsten-high.onnx)');

/**
 * Was die Stimme anders lesen soll, als es geschrieben steht. In doppelten
 * eckigen Klammern steht Lautschrift: Piper betont diese Wörter sonst falsch
 * („VERtippt“, „EXperte“).
 */
function gesprochen(satz) {
    return satz
        .replaceAll('EinkaufsFuchs', 'Einkaufsfuchs')
        .replace(/\bQR\b/g, 'Ku-Er')
        .replace(/\b480\b/g, 'vierhundertachtzig')
        .replaceAll('Cloud', 'Klaud')
        .replaceAll('abscannen', 'abskennen')
        .replaceAll('Vertippt?', '[[fɛɾtˈɪpt?]]')
        /* Eine Klammer mitten im Satz macht eine Pause. Deshalb der ganze Satz. */
        .replace('Unter Experte findest du mehr, zum Beispiel Rezepte und Produktfotos.',
            '[[ˈʊntɜ ɛkspˈɛɾtə fˈɪndəst duː mˈeːɾ, tsʊm bˈaɪʃpiːl reːtsˈɛptə ʊnt proːdˈʊktfoːtoːs.]]');
}

function starte(programm, argumente, eingabe = '') {
    return new Promise((fertig, fehlschlag) => {
        const lauf = spawn(programm, argumente, { stdio: ['pipe', 'ignore', 'pipe'], env: { ...process.env, PYTHONUTF8: '1' } });
        let meldung = '';
        lauf.stderr.on('data', (teil) => { meldung = (meldung + teil).slice(-2000); });
        lauf.on('error', fehlschlag);
        lauf.on('close', (code) => (code === 0 ? fertig() : fehlschlag(new Error(`${programm}: ${meldung}`))));
        lauf.stdin.end(eingabe);
    });
}

mkdirSync(ziel, { recursive: true });
const bisher = existsSync(verzeichnis) ? JSON.parse(readFileSync(verzeichnis, 'utf8')) : {};
const neu = {};
const ablage = mkdtempSync(join(tmpdir(), 'einkaufsfuchs-stimme-'));
try {
    for (const [kennung, satz] of Object.entries(DE.film.saetze)) {
        const datei = join(ziel, `${kennung}.mp3`);
        neu[kennung] = satz;
        if (bisher[kennung] === satz && existsSync(datei) && !process.env.FORCE) continue;
        const wav = join(ablage, 'satz.wav');
        await starte(python, ['-m', 'piper', '-m', modell, '-f', wav, '--length-scale', '1.04', '--sentence-silence', '0.3'], `${gesprochen(satz)}\n`);
        await starte(ffmpeg, ['-v', 'error', '-y', '-i', wav, '-af', 'loudnorm=I=-16:TP=-1.5',
            '-codec:a', 'libmp3lame', '-b:a', '64k', '-ar', '22050', '-ac', '1', datei]);
        console.log(`Thorsten: ${kennung}.mp3  ${satz.slice(0, 60)}`);
    }
    /* Ein Hauch Stille: Damit prüft und entsperrt der Film den Ton. */
    await starte(ffmpeg, ['-v', 'error', '-y', '-f', 'lavfi', '-i', 'anullsrc=r=22050:cl=mono', '-t', '0.15',
        '-codec:a', 'libmp3lame', '-b:a', '32k', join(ziel, 'bereit.mp3')]);
    writeFileSync(verzeichnis, `${JSON.stringify(neu, null, 2)}\n`);
} finally {
    rmSync(ablage, { recursive: true, force: true });
}
