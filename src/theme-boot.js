/* Synchrones Farbwelt-Boot vor dem ersten Bild (extern -> CSP script-src 'self'). */
(function () {
    try {
        var q = new URLSearchParams(location.search).get('theme');
        var gespeichert = localStorage.getItem('foxi_farbwelt_v1');
        var welt = (q === 'pastel' || q === 'night')
            ? q
            : (gespeichert === 'pastel' || gespeichert === 'night')
                ? gespeichert
                : 'pastel';
        document.documentElement.dataset.theme = welt;
        var meta = document.querySelector('meta[name="theme-color"]');
        if (meta) meta.setAttribute('content', welt === 'night' ? '#0b0a1a' : '#0d9488');
    } catch (_e) {
        document.documentElement.dataset.theme = 'pastel';
    }
})();
