# Cambios

## Element Avatars 1.5.0 · tag `v2.4.0` · diciembre de 2026

### Bismuto: por defecto, multicolor y solo líneas
- La portada arranca en multicolor (sin tinte) y con el teseracto de solo líneas. Los ajustes guardados con la versión anterior se descartan una vez para que todos vean los nuevos valores.
- El teseracto de Bismuto se dibuja ahora con solo líneas por defecto (`tesseractStyle: 'lines'`). Los paneles de color siguen disponibles con `data-bismuto-tesseract-style="panels"`.

### Música para probar
- Nueva lista: My Love, I'm Tired (Labrinth y Zendaya), Keep You Forever (Hans Zimmer), Flashing Lights, Latch y Fade Into Darkness.

### Imágenes
- Las tres fotografías de Magnific (`orbita`, `canon`, `noche`) se sustituyen por originales creados por código (`assets/photos/generar-originales.py`). Ya no hay material de Magnific en el repositorio ni hace falta su atribución.

### Demos «concepto»: los avatares en agentes conocidos
- Cinco demos no oficiales, una por avatar, con marquesina de aviso: ASCII en Claude Code (`claude-code.html`), Mercurio en Grok Bot (`grok-bot.html`), Bismuto en el modo de voz de ChatGPT (`chatgpt-voz.html`), Xenón en Gemini Deep Research (`deep-research.html`) y Grafito en Claude en Chrome (`claude-chrome.html`).
- Cada portada tiene una tarjeta ancha nueva en su galería. Aviso de marcas en `THIRD-PARTY.md`.

### Bismuto: una idea de su primera versión
- `tesseractStyle` / `data-bismuto-tesseract-style`: el teseracto exterior puede dibujarse solo con sus aristas, sin paneles de color (`lines`, como la primera versión; las aristas de adelante pasan por encima del núcleo) o con aristas de color (`color-lines`). Por defecto sigue `panels`.
- `tesseractLines` / `data-bismuto-tesseract-lines`: con las líneas, `front` (las de adelante pasan sobre el núcleo, por defecto) o `behind` (todas detrás, como la primera versión).
- Los paneles de color del teseracto tienen bordes transparentes (blanco translúcido), ya no del color de cada panel.
- Se prueba en el paso «Estilo» de la portada de Bismuto y en el playground de su documentación.

### Navegación en móvil
- Menú en pantallas angostas: un botón en la barra abre los enlaces que antes se ocultaban (en todo el sitio, también en las portadas y la documentación). La barra ya no se esconde al bajar.
- La búsqueda encuentra también los avatares y la instalación, y tiene botón para cerrar.
- En las portadas de avatares, tocar el indicador de abajo abre el índice del recorrido para saltar a cualquier paso, a los ejemplos o a la instalación.
- Deslizar el dedo sobre Bismuto ya desplaza la página (antes lo bloqueaba).
- En móvil el recorrido de las portadas avanza por pasos: cada deslizamiento lleva al paso siguiente completo, sin pasarse ni quedarse corto.

### Valores por defecto
- La portada de Bismuto recuerda en el navegador el color, el estilo del teseracto, el cristal y el tamaño que elijas.
- Cristal de Bismuto: empieza en 24 %, intensidad 44 px y opacidad 11 % (antes 55 %, 14 px y 34 %, como el widget de la app; el botón «Como en la app» de la portada vuelve a esos valores).
- Todos los avatares traen el rostro activado: Bismuto, Xenón y Mercurio ahora lo encienden por defecto (ASCII y Grafito ya lo tenían). `data-<avatar>-face="false"` lo quita.
- Ecualizador «Equilibrado» por defecto: más respuesta a la música, con los brazos limitados (`animation.coreScale` 0.8). Los valores originales de la app quedan en el preset `fabrica`.
- La barra «Música para probar» ya no cambia el ajuste del ecualizador al cambiar de canción, y el avatar se calma cuando la música está en pausa.

Demos de producto rehechas. Las portadas, la navegación, los configuradores, los motores y las animaciones son los originales.

### Demos

- **Bismuto · `asistente.html`**: sistema operativo simulado con Bismuto en una muesca dinámica (compacta con actividad en vivo, expandida y ventana independiente). Tiene paleta de comandos (⌥/Ctrl + Espacio), dictado con subtítulos palabra por palabra y voz opcional del sistema. La búsqueda sobre el proyecto de ejemplo es real. También hay pruebas en segundo plano con notificación y arreglo propuesto, resumen del PR abierto en el navegador, organización de ventanas, liberación de un puerto, modo concentración y un recorrido automático.
- **Bismuto · `incidentes.html`** (nueva, sustituye al inspector de logs): consola de observabilidad. Bismuto detecta la caída tras un despliegue, cruza métricas, logs y el diff, y explica la causa con evidencias que se pueden tocar. Después revierte y deja un borrador de postmortem.
- **Bismuto · `reproductor.html`**: nueva fuente «Música para probar».
- **Xenón · `investigacion.html`**: rehecha. Exploración lanza 3 búsquedas en paralelo sobre 14 documentos y acepta o descarta cada uno con su motivo. Extracción llena una tabla de evidencias celda por celda con citas. Contraste detecta un conflicto entre dos fuentes y excluye la que no es comparable. Redacción escribe el informe, con gráfico y confianza, a partir de la tabla.
- **Xenón · `reuniones.html`**: la reunión de prueba ya no usa el MP3 de eSpeak. Ahora usa las voces del sistema, una por persona, y pasa a subtítulos si no hay voces en español.
- **Mercurio · `escritorio.html`**: gota pegada al borde de la pantalla, que se puede arrastrar. Absorbe archivos y los procesa de verdad en el navegador: convierte imágenes a WebP, resume textos y analiza CSV. Incluye lanzador líquido, búsqueda, redacción de correo, calendario y micrófono.
- **Mercurio · `chat-mercurio.html`** (Forja): comunidad con feed, mensajes con un equipo de cuatro agentes y un creador de agentes que genera el código. Cada agente es Mercurio con otro acabado, tono y número de gotas.
- **ASCII · `terminal.html`** (bit): agente de terminal con comandos reales sobre archivos de ejemplo. La figura cambia según la tarea, se materializa al empezar, sube de nivel y desbloquea figuras. Con `bit beat`, el tecleo se convierte en ecualizador mediante `setSignal`.
- **ASCII · `status-ascii.html`** (Signal): panel de infraestructura. La densidad sigue a la carga y el material, al estado. Una caída aparece como calavera, y escalar o desplegar materializa piezas. El tráfico de 24 endpoints se muestra como espectro.
- **Grafito · `tour-grafito.html`**: tour guiado. Grafito vuela, se convierte en flecha hacia el elemento, lo rodea, espera la acción, revisa lo escrito y acompaña el despliegue. Incluye un modo de ayuda contextual.
- **Grafito · `explicador-grafito.html`**: lección dibujada a mano, «De la URL a la página», con línea de tiempo y preguntas al final.
- **Retiradas**: `widget.html`, `agentes-mercurio.html`, `arcade-ascii.html`, `revision.html`, `tutorial-grafito.html`, `agentes-grafito.html` y el laboratorio `avatars/productos/` con `avatar-palettes.css`. Repetían una misma plantilla con paletas terrosas.

### Sitio

- Fondos oscuros de cada portada con una luz pensada para el material de cada avatar (`avatars/theme.css`). El modo claro no cambia.
- «Música para probar» junto a «Compartir audio»: una barra fija abajo (`MusicPanel.dock`) que no tapa al avatar, con la canción, «Abrir en YouTube», «Escuchar con el avatar» y, con Bismuto, el ecualizador. Archivos: `music-sources.js`, `music-panel.js` y `music-cover.js`.
- Galerías y miniaturas de ejemplos actualizadas.

### Componentes

- `Xenon.build()`: el HTML entrante se limpia por defecto (quita `<script>`, `<object>`, `<embed>`, atributos `on*`, `srcdoc` y URL `javascript:`). Opciones nuevas: `{ sanitize: fn }` y `{ sanitize: false }`.
- Nuevo extra `avatars/extras/grafito-flechas.js`.
- Nuevo extra `avatars/extras/bismuto-eq.js`: ajustes del ecualizador de Bismuto (Sutil, Equilibrado, Ritmo, Voz, Intenso, De fábrica) y control de «Estiramiento», que limitan el largo de los brazos con música. «Equilibrado» se aplica por defecto en el reproductor y en la portada.

### Repositorio

- `LICENSE` (MIT), `THIRD-PARTY.md`, `avatars/INTEGRACION.md` y `avatars/examples/README.md`.
- Versiones unificadas: Element Avatars 1.5.0 y CDN `@v2.4.0` en los dos catálogos.
- Se quitaron las referencias a Iridio (ahora Xenón) y las instrucciones de `npm run build`, que no existe.

---

## Historial de Element UI (anterior)


## [2.0.0] - 2026-10-26

Primera versión pública.

### Componentes
- **Grilla viva** (`grid`): retícula en canvas donde una celda crece, sus vecinas la acompañan y dentro aparece una imagen o un texto, sin tapar lo marcado con `data-grid-avoid`. Desvanecidos (`radial`, `bottom`, `edges`), reacción al cursor (también con el componente transformado en 3D) y API `next()`, `pause()`, `resume()`, `update()`, `set({ gap, radius })` y `destroy()`.
- **Cubos isométricos** (`cubes`): cubos 3D que se despliegan con el cursor, en modos interactivo, ambiente, carga y estático. `<template data-eui-items>` pone logotipos, fotos y enlaces en cubos concretos, con color de tapa y de aristas por cubo y lista accesible para el teclado. Fotografías propias con `data-eui-artwork` y `data-eui-repeat`, apertura mínima con `data-eui-rest`, límite de cubos con `data-eui-max`, proporción conservada en pantallas pequeñas, `openItem(i)` y evento `eui-cubes:item`.
- **Olas** (`waves`): agua animada con tres olas que giran a distinto ritmo, marea opcional y nivel animable con `setLevel()`. El aire queda transparente, así que funciona sobre fotos y colores. Transiciones entre escenas con `await cover({ from })` y `await uncover({ exit })`.

### Ejemplos
- Páginas completas en `examples/`, agrupadas por uso y con variantes por componente: hero, inicio de sesión, pantalla de carga, banner de perfil, banners en cuatro formatos, pie de página, transición entre escenas, portafolio e integraciones. Índice en `examples/index.html`.

### Herramientas
- `npm run new` crea un componente desde `templates/component/` y lo registra en `components.json`; `npm run build` genera `dist/`; `npm run check` valida estructura y enlaces; `npm run serve` sirve el proyecto en local. Sin dependencias.
- `scripts/photos.py` regenera los recortes de las fotografías de los ejemplos a partir de un original (ver `assets/photos/PROMPTS.md`).
