# Element UI · Element Avatars

**Interfaces con rostro / Expressive interfaces for digital products.**

Element UI es una colección de componentes visuales en HTML, CSS y JavaScript. Element Avatars añade cinco avatares
interactivos para asistentes, agentes de IA, herramientas de desarrollo y audio. Cada uno es un CSS y un JS sin
dependencias, y no necesita ningún servicio de IA: tu código le dice qué está pasando y el avatar lo muestra.

Element UI ships animated grids, isometric cubes and waves. Element Avatars ships five interactive avatar engines
(Bismuto, Xenón, Mercurio, ASCII, Grafito) for assistants, AI agents and developer tools. Plain CSS + JS, no dependencies.

## Avatares / Avatars

| Avatar | Qué lo hace distinto | Demos |
|---|---|---|
| **Bismuto** | Teseracto de cristal con núcleo; voz, música y vidrio empañado | Asistente de escritorio con muesca dinámica · Copiloto de incidentes · Reproductor · *Concepto: modo de voz de ChatGPT* |
| **Xenón** | Orbe de cubos que crea agentes y subagentes, gasta créditos, construye y escanea | Orquestador · Agente de código · Investigación con subagentes · Reuniones · Escáner · *Concepto: Gemini Deep Research* |
| **Mercurio** | Metal líquido con acabados, tonos y gotas que escriben, buscan y cargan | Mercurio en el escritorio · Forja, comunidad de agentes · *Concepto: Grok Bot* |
| **ASCII** | Matriz modular: figuras, materiales, densidad, materialización y ecualizador | bit, agente de terminal · Signal, panel de infraestructura · *Concepto: Claude Code* |
| **Grafito** | Línea dibujada a mano que se transforma en formas con función (flecha, lupa, ✓) | Tour guiado · Lección dibujada «De la URL a la página» · *Concepto: Claude en Chrome* |

## Probar localmente / Run locally

No hay paso de compilación. Sirve la raíz del repositorio con cualquier servidor estático:

```sh
python3 -m http.server 8000
# o: npx serve .
```

- `http://localhost:8000/`: Element UI
- `http://localhost:8000/avatars/`: Element Avatars (portada de Bismuto; el selector lleva a los demás)
- Galería de demos: botón **Ver ejemplos** de cada portada, o `avatars/examples/`
- Demos «concepto» (no oficiales): cada avatar imaginado en un agente conocido, como Claude Code, Grok Bot, el modo de voz de ChatGPT, Gemini Deep Research o Claude en Chrome. Ver el aviso de marcas en `THIRD-PARTY.md`.

El micrófono y compartir audio piden permiso y un contexto seguro (`localhost` o HTTPS). Abierta como `file://`, la página no puede usar el micrófono.

## Publicar / Deploy

### 1. Repositorio en GitHub

```sh
git init && git add . && git commit -m "Element UI 2.4.0 · Element Avatars 1.5.0"
git branch -M main
git remote add origin https://github.com/elementsystemsec/element-ui.git
git push -u origin main
git tag v2.4.0 && git push --tags      # las rutas CDN apuntan a este tag
```

`.gitignore` deja fuera archivos del sistema, `node_modules/` y los `.zip`.

### 2. Web pública

- **GitHub Pages**: el flujo `.github/workflows/pages.yml` publica el sitio en cada push a `main`. Actívalo una vez en *Settings → Pages → Source: GitHub Actions*. Queda en `https://elementsystemsec.github.io/element-ui/`. No publica `tests/`, los `.md`, `.htaccess` ni `abrir-sitio.bat`. `404.html` es la página de error.
- **Tu propio servidor (Apache)**: sube la carpeta tal cual (por ejemplo a `/ui`). `.htaccess` ya pone el índice, la compresión, la caché y bloquea los archivos de trabajo (`.md`, `.json`, `.zip`…).
- Todas las rutas son relativas: el sitio funciona en la raíz de un dominio o dentro de una subcarpeta.
- Necesita HTTPS para el micrófono, compartir audio y la cámara.

## Integración rápida / Quick start

```html
<link rel="stylesheet" href="avatars/components/mercurio/element-mercurio.css">
<div data-element-mercurio data-mercurio-face="eyes" style="width:280px;height:280px"></div>
<script src="avatars/components/mercurio/element-mercurio.js"></script>
<script>
  addEventListener('DOMContentLoaded', () => {
    const avatar = ElementUI.Mercurio.get(document.querySelector('[data-element-mercurio]'));
    avatar.setState('thinking');
  });
</script>
```

Por CDN (con el tag `v2.4.0` publicado):

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/elementsystemsec/element-ui@v2.4.0/avatars/components/mercurio/element-mercurio.css">
<script src="https://cdn.jsdelivr.net/gh/elementsystemsec/element-ui@v2.4.0/avatars/components/mercurio/element-mercurio.js"></script>
```

- `avatars/INTEGRACION.md`: recetas reutilizables (ciclo de un agente, streaming, voz, música, equipos de agentes, guías con flechas).
- `avatars/docs/`: la API completa de cada avatar, con playground.
- `avatars/extras/`: ayudas opcionales (flechas de Grafito). `avatars/music-panel.js`: el panel «Música para probar».

## Estructura

```
index.html, components/, docs/, examples/, site/   Element UI
avatars/
  index.html, xenon.html, mercurio.html, ascii.html, grafito.html   portadas
  components/<avatar>/        el motor de cada avatar (CSS + JS)
  docs/<avatar>.html          documentación y playground
  examples/                   demos de producto (ver avatars/examples/README.md)
  extras/, music-*.js         ayudas opcionales
  registry.js                 catálogo de avatares (se edita a mano)
tests/bismuto/                prueba de fidelidad píxel a píxel de Bismuto (no se publica en la web)
.github/workflows/pages.yml   publicación en GitHub Pages
404.html                      página de error
```

`site/registry.js` y `avatars/registry.js` se editan a mano: no hay `npm run build`.

## Versiones

- Element Avatars **1.5.0**, publicado en el tag de repositorio **`v2.4.0`**. Las rutas CDN de los dos catálogos apuntan a ese tag; créalo al publicar (`git tag v2.4.0 && git push --tags`).
- Cambios: `CHANGELOG.md`.

## Licencia / License

Código bajo licencia **MIT** (`LICENSE`). Las fotografías, fuentes, bibliotecas de CDN y la música enlazada desde las
demos tienen sus propias condiciones: `THIRD-PARTY.md`. **Antes de hacer público el repositorio, revisa las tres
fotografías de Magnific** (ver `THIRD-PARTY.md`).

## Notas

- Las demos simulan agentes, servicios y datos, y lo dicen en pantalla. Lo que sí es real (búsquedas sobre los archivos de ejemplo, conversión de imágenes, resúmenes, análisis de CSV, micrófono, audio compartido) está marcado.
- Los motores de los avatares no cambiaron su API. Hay dos ajustes de comportamiento: una limpieza de seguridad en `Xenon.build()` y nuevos valores por defecto de Bismuto (rostro activado y ecualizador «Equilibrado»). Detalles en `CHANGELOG.md`.
- Las demos «concepto» llevan `noindex` para no aparecer en buscadores y una marquesina que aclara que no son oficiales.
