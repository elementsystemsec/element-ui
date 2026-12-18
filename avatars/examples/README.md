# Demos de producto

Cada demo es una página autocontenida que usa el motor original del avatar. Todas simulan agentes, servicios y datos;
lo que es real está marcado en pantalla.

| Archivo | Avatar | Qué demuestra | Real / simulado |
|---|---|---|---|
| `asistente.html` | Bismuto | Asistente de escritorio: muesca dinámica de tres estados, comandos, voz con subtítulos, procesos, notificaciones | Búsqueda real sobre los archivos de ejemplo; micrófono real si lo permites (transcripción simulada) |
| `incidentes.html` | Bismuto | Copiloto de incidentes en una consola de observabilidad | Métricas, logs y despliegues simulados |
| `reproductor.html` | Bismuto | Reproductor que sigue el ritmo | Audio real: pista de prueba, tus archivos, audio compartido, Música para probar |
| `orquestador.html` | Xenón | Equipo de agentes que edita un sitio, con aprobación | Simulado |
| `codigo.html` | Xenón | Diff, pruebas que fallan y pull request | Simulado |
| `investigacion.html` | Xenón | Subagentes: explorar, extraer, contrastar, concluir | Corpus local de 14 documentos; cifras calculadas sobre la tabla |
| `reuniones.html` | Xenón | Notas en vivo de una reunión | Audio real de la llamada, una grabación o el micrófono; reunión de prueba con voces del sistema |
| `escaner.html` | Xenón | Escaneo de facturas, datos personales y texto en imágenes | Escaneo real del contenido de la página |
| `escritorio.html` | Mercurio | Asistente de escritorio que absorbe archivos | Conversión de imágenes, resumen de textos y análisis de CSV reales, en el navegador |
| `chat-mercurio.html` | Mercurio | Comunidad, mensajes con agentes, creador de agentes | Conversación simulada; el código generado es real |
| `terminal.html` | ASCII | Agente de terminal con progreso y figuras desbloqueables | Comandos reales sobre un sistema de archivos de ejemplo; agente simulado |
| `status-ascii.html` | ASCII | Panel de infraestructura para la pantalla del equipo | Tráfico simulado; espectro calculado en vivo |
| `tour-grafito.html` | Grafito | Tour guiado con flecha, trazos y ayuda contextual | La app es de ejemplo; la validación del comando es real |
| `explicador-grafito.html` | Grafito | Lección interactiva dibujada | Contenido educativo; tiempos aproximados |

### Conceptos: los avatares en agentes conocidos

Demos **no oficiales** que imaginan cada avatar como la cara de un tipo de agente que existe. Llevan una marquesina arriba (`concepto.js`) que dice de quién es la marca y que no hay relación, acuerdo ni respaldo. No usan logos ni copian las pantallas de esos productos; las personas, los negocios, los sitios (`.ejemplo`) y los datos son inventados.

| Archivo | Avatar | Agente imaginado (marca de) | Qué muestra |
|---|---|---|---|
| `claude-code.html` | ASCII | Claude Code (Anthropic) | Compañero de terminal: una figura por herramienta, permisos con 1/2/3, modos con Shift+Tab, Esc interrumpe |
| `grok-bot.html` | Mercurio | Grok Bot (xAI) | Compañeros que trabajan 24/7 en su propia computadora: procesan facturas, reproducen un error y se pasan el arreglo; te escriben solo para aprobar. Cada uno es Mercurio granulado o perforado con su tono; puedes crear uno nuevo |
| `chatgpt-voz.html` | Bismuto | ChatGPT, modo de voz (OpenAI) | Real: el micrófono mueve a Bismuto (con ecualizador), detecta inicio y fin de turno, interrupción hablando, silencio, cámara y subtítulos. Simulado: las respuestas (no hay modelo; guion corto). Incluye cómo conectar un servicio de voz real |
| `deep-research.html` | Xenón | Gemini Deep Research (Google) | Plan que apruebas, subagentes que leen sitios en paralelo e informe con citas; exporta el informe en Markdown |
| `claude-chrome.html` | Grafito | Claude en Chrome (Anthropic) | Sale del panel a la página: apunta, rodea, llena el formulario y pide permiso antes de pagar |

Archivos compartidos: `bismuto-app.css` (reproductor), `xenon-app.css` y `xenon-app.js` (demos de Xenón), y `pista-demo.js` (la pista de prueba).
Las miniaturas de las galerías están en `thumbs/` (720×450, WebP; las tarjetas anchas, 1440×540).

Para verlas, sirve la raíz del repositorio (`python3 -m http.server`) y abre `/avatars/examples/<archivo>`.
