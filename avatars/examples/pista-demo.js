/* ELEMENT AVATARS · pista de música para las demos de Bismuto, generada en el navegador (sin archivos ni derechos):
 * bombo, caja, platillos, bajo y acordes a 112 bpm, 8 compases. crearPistaDemo() devuelve la URL de un WAV.
 * No forma parte del componente: en tu proyecto, Bismuto se conecta a tu propio <audio>. */
(function () {
    'use strict';
    function crearPistaDemo() {
        var sr = 44100, bpm = 112, compases = 8, tiempo = 60 / bpm, dur = compases * 4 * tiempo;
        var n = Math.floor(dur * sr), L = new Float32Array(n), R = new Float32Array(n);
        var rnd = (function () { var s = 7; return function () { s = (s * 16807) % 2147483647; return s / 2147483647 * 2 - 1; }; })();
        function sumar(i0, muestras, pan) {
            for (var k = 0; k < muestras.length && i0 + k < n; k++) { L[i0 + k] += muestras[k] * (1 - pan); R[i0 + k] += muestras[k] * (1 + pan); }
        }
        function bombo() { var m = Math.floor(0.35 * sr), o = new Float32Array(m), f = 0; for (var k = 0; k < m; k++) { var t = k / sr, fr = 45 + 110 * Math.exp(-t * 30); f += 2 * Math.PI * fr / sr; o[k] = Math.sin(f) * Math.exp(-t * 9) * 0.9; } return o; }
        function caja() { var m = Math.floor(0.22 * sr), o = new Float32Array(m); for (var k = 0; k < m; k++) { var t = k / sr; o[k] = (rnd() * 0.55 + Math.sin(2 * Math.PI * 190 * t) * 0.35) * Math.exp(-t * 18) * 0.55; } return o; }
        function platillo(largo) { var m = Math.floor((largo ? 0.25 : 0.06) * sr), o = new Float32Array(m), prev = 0; for (var k = 0; k < m; k++) { var t = k / sr, x = rnd(); o[k] = (x - prev) * Math.exp(-t * (largo ? 14 : 70)) * 0.22; prev = x; } return o; }
        function nota(fr, largo, vol, forma) { var m = Math.floor(largo * sr), o = new Float32Array(m); for (var k = 0; k < m; k++) { var t = k / sr, ph = (fr * t) % 1, env = Math.min(1, t * 80) * Math.exp(-t * (forma === 'pad' ? 1.6 : 5)); o[k] = (forma === 'pad' ? (Math.sin(2 * Math.PI * fr * t) + 0.4 * Math.sin(4 * Math.PI * fr * t)) : (2 * ph - 1) * 0.6) * env * vol; } return o; }
        var B = bombo(), S = caja(), HC = platillo(false), HO = platillo(true);
        var acordes = [[220, 261.6, 329.6], [174.6, 220, 261.6], [196, 246.9, 293.7], [164.8, 207.7, 246.9]];
        var bajos = [55, 43.65, 49, 41.2];
        for (var c = 0; c < compases; c++) {
            var ini = c * 4 * tiempo, ac = c % 4;
            for (var b = 0; b < 4; b++) {
                var t0 = ini + b * tiempo, i0 = Math.floor(t0 * sr);
                sumar(i0, B, 0);
                if (b === 1 || b === 3) sumar(i0, S, 0.1);
                sumar(i0, HC, -0.3); sumar(Math.floor((t0 + tiempo / 2) * sr), b === 3 ? HO : HC, -0.3);
                sumar(i0, nota(bajos[ac], tiempo * 0.9, 0.35, 'bajo'), 0);
                if (c >= 2 && (b === 2)) sumar(Math.floor((t0 + tiempo * 0.75) * sr), nota(bajos[ac] * 2, tiempo * 0.4, 0.25, 'bajo'), 0);
            }
            if (c >= 1) acordes[ac].forEach(function (f, j) { sumar(Math.floor(ini * sr), nota(f, 4 * tiempo, 0.09, 'pad'), j - 1 > 0 ? 0.3 : -0.3); });
        }
        var pico = 0; for (var k = 0; k < n; k++) pico = Math.max(pico, Math.abs(L[k]), Math.abs(R[k]));
        var g = 0.9 / (pico || 1), buf = new ArrayBuffer(44 + n * 4), v = new DataView(buf);
        var esc = function (o, s) { for (var i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); };
        esc(0, 'RIFF'); v.setUint32(4, 36 + n * 4, true); esc(8, 'WAVE'); esc(12, 'fmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true);
        v.setUint16(22, 2, true); v.setUint32(24, sr, true); v.setUint32(28, sr * 4, true); v.setUint16(32, 4, true); v.setUint16(34, 16, true);
        esc(36, 'data'); v.setUint32(40, n * 4, true);
        for (var j = 0, o = 44; j < n; j++, o += 4) { v.setInt16(o, Math.max(-1, Math.min(1, L[j] * g)) * 32767, true); v.setInt16(o + 2, Math.max(-1, Math.min(1, R[j] * g)) * 32767, true); }
        return URL.createObjectURL(new Blob([buf], { type: 'audio/wav' }));
    }
    window.crearPistaDemo = crearPistaDemo;
})();
