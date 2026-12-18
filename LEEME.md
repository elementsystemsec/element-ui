# Element UI + Element Avatars: el sitio completo

El ZIP trae la web entera, lista para reemplazar la anterior: borra la carpeta vieja y descomprime esta en su lugar.
La documentación principal está en `README.md`. Este archivo resume qué hay y qué cambió.

## Qué hay

- `index.html`, `docs/`, `components/`, `examples/`, `site/`: Element UI.
- `avatars/`: Element Avatars, con cinco portadas (Bismuto en `index.html`, `xenon.html`, `mercurio.html`, `ascii.html` y `grafito.html`), sus componentes en `avatars/components/`, la documentación con playground en `avatars/docs/` y las demos de producto en `avatars/examples/`.
- `tests/bismuto/`: la prueba que compara Bismuto con la app píxel a píxel (`node tests/bismuto/fidelidad.mjs <ruta al index.html de la app>`).

## Qué cambió en esta versión (1.5.0)

Ver `CHANGELOG.md`. En resumen:

- Dos demos fuertes por avatar, con las capacidades propias de cada uno. Se retiraron las demos genéricas y el laboratorio de productos.
- Fondos oscuros de las portadas afinados para cada material. El modo claro, las portadas y los motores no cambiaron.
- «Música para probar» junto a «Compartir audio». La lista de canciones se edita en `avatars/music-sources.js`.
- Preparación para GitHub: `LICENSE`, `THIRD-PARTY.md`, `avatars/INTEGRACION.md`, versiones y CDN unificados (`@v2.4.0`) y limpieza de seguridad en `Xenon.build()`.

## Pendiente antes de publicar

1. Crear el tag `v2.4.0` en GitHub para que funcionen las rutas CDN.
2. Decidir qué hacer con las tres fotografías de Magnific (ver `THIRD-PARTY.md`).
3. Confirmar que la licencia MIT de `LICENSE` es la que quieres, con «ELEMENT SYSTEMS» como titular.

## Probar

Sirve la raíz con `python3 -m http.server` (o `npx serve .`) y abre `http://localhost:8000/avatars/`. Con la página
abierta como archivo (`file://`), el micrófono y compartir audio no funcionan.
