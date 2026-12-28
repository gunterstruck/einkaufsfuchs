# Thorsten: die Stimme im Kurzfilm

Die MP3-Dateien unter `audio/film/` sind künstlich erzeugte Aufnahmen fester
Sätze aus `src/texte.js` (`film.saetze`), lokal erzeugt mit Piper
(`piper-tts` 1.3.0) und dem Modell `de_DE-thorsten-high`. Mono, 22 050 Hz,
64 kbit/s, auf −16 LUFS angeglichen.

Stimme: **Thorsten Müller / Thorsten-Voice**, Sprachdaten unter CC0 1.0:
[Projekt und Lizenz](https://github.com/thorstenMueller/Thorsten-Voice) ·
[Piper-Modellkarte](https://huggingface.co/rhasspy/piper-voices/blob/v1.0.0/de/de_DE/thorsten/high/MODEL_CARD)

SHA-256 von `de_DE-thorsten-high.onnx`:
`9df1c43c61149ef9b39e618e2b861fbe41e1fcea9390b2dac62e8761573ea4f1`

Piper und das Modell werden nicht ausgeliefert. Die App ruft keinen
Sprachdienst auf; sie lädt nur die fertigen Dateien vom eigenen Server.

## Neu aufnehmen

In eine eigene Python-Umgebung `piper-tts==1.3.0` installieren, Modell und
`.onnx.json` aus `rhasspy/piper-voices` daneben legen, dann:

```sh
PIPER_PYTHON=… PIPER_MODEL=…/de_DE-thorsten-high.onnx FFMPEG_PATH=… node tools/stimme.mjs
```

Aufgenommen wird nur, was sich geändert hat. `audio/film/aufnahmen.json` hält
fest, welcher Wortlaut zu welcher Datei gehört; `tests/film.test.js` vergleicht
ihn mit dem Text in der App.
