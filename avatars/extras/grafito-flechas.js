/* ELEMENT AVATARS · extra para Grafito: flechas que apuntan en cualquier dirección.
 * Registra en el motor original (ElementUI.Grafito.engine.registrarForma) una flecha cada 15° y la dibuja con la mano
 * de Grafito. Es lo que usan examples/tour-grafito.html y examples/explicador-grafito.html.
 *
 *   GrafitoFlechas.apuntar(avatar, grados)     // 0 = derecha, 90 = abajo
 *   GrafitoFlechas.apuntarA(avatar, elemento)  // calcula el ángulo desde el avatar hasta el centro del elemento
 *   GrafitoFlechas.soltar(avatar)              // vuelve a la forma de su estado
 */
(function () {
  'use strict';
  function nombre(deg) {
    deg = ((Math.round(deg / 15) * 15) % 360 + 360) % 360;
    const M = window.ElementUI.Grafito.engine, n = 'flecha' + deg;
    if (!M.formas[n]) {
      const a = deg * Math.PI / 180, c = Math.cos(a), s = Math.sin(a);
      const R = (x, y) => [50 + (x - 50) * c - (y - 50) * s, 50 + (x - 50) * s + (y - 50) * c];
      const p = [R(12, 50), R(86, 50), R(66, 31), R(86, 50), R(66, 69)];
      M.registrarForma(n, { cerrada: false, ojos: R(38, 50), escalaOjos: .8, trazo: () => M.ayudas.poligono(p, false) });
    }
    return n;
  }
  const apuntar = (avatar, deg) => { avatar._m.forma(nombre(deg)); return avatar; };
  function apuntarA(avatar, el) {
    const a = avatar.root.getBoundingClientRect(), b = el.getBoundingClientRect();
    return apuntar(avatar, Math.atan2(b.top + b.height / 2 - (a.top + a.height / 2), b.left + b.width / 2 - (a.left + a.width / 2)) * 180 / Math.PI);
  }
  const soltar = avatar => { avatar._m.forma(null); return avatar; };
  window.GrafitoFlechas = { apuntar, apuntarA, soltar, nombre };
})();
