# Terceros / Third-party notices

La licencia MIT de `LICENSE` cubre solo el código de este repositorio. Esto es lo que viene de terceros y sus condiciones.

## Fotografías (`assets/photos/`)

Detalle de cada imagen en `assets/photos/CREDITS.md`.

- **Generadas con ChatGPT** (`arquitectura`, `dalia`, `oleaje`, `linterna`, `petalos`, `helecho`, `cumbre`, `muelle`): según los términos de OpenAI, el resultado pertenece a quien lo generó. Se pueden redistribuir.
- **Originales de ELEMENT SYSTEMS** (`orbita`, `canon`, `noche`): imágenes creadas por código con `assets/photos/generar-originales.py`, bajo la misma licencia MIT que el resto. Sustituyen a las fotografías de Magnific que había antes; ya no hay material de Magnific en el repositorio.
- `CREDITS.md` menciona `scripts/photos.py` y `assets/photos/src/`: no vienen en este paquete. Si no se publican, conviene quitar esa línea.

## Bibliotecas cargadas desde CDN (solo en el sitio, no en los componentes)

- **GSAP 3.13** (jsDelivr): movimiento de las portadas. Licencia «Standard No Charge» de GSAP/Webflow: uso gratuito, también comercial. Los componentes de `avatars/components/` no dependen de GSAP.
- **Google Fonts**: Hanken Grotesk, JetBrains Mono, Montserrat y Libre Caslon Text, con licencia SIL Open Font License 1.1.

## Música de las demos (`avatars/music-sources.js`)

El panel «Música para probar» no incluye audio. Abre el **reproductor oficial de YouTube** (dominio `youtube-nocookie.com`, que solo se carga cuando la persona pulsa) o enlaces de búsqueda de YouTube y Spotify. Las canciones son de sus autores y sellos. No se descarga ni se redistribuye ningún archivo de audio.

## Audio de la reunión de prueba

Desde la versión 1.5.0, la reunión de prueba (`examples/reuniones.html`) usa las voces del sistema (`speechSynthesis`). Ya no hay un MP3 generado con eSpeak.

## Marcas de terceros en las demos «concepto»

`avatars/examples/claude-code.html`, `grok-bot.html`, `chatgpt-voz.html`, `deep-research.html` y `claude-chrome.html` nombran productos de otras empresas para imaginar cómo se verían los avatares en ese tipo de agente:

- Claude Code y Claude en Chrome son productos y marcas de Anthropic.
- Grok Bot es un producto y una marca de xAI.
- ChatGPT es un producto y una marca de OpenAI.
- Gemini Deep Research es un producto y una marca de Google.

Son demostraciones no oficiales. Element Avatars no tiene relación, acuerdo ni respaldo de esas empresas. Las páginas no incluyen sus logos ni copian sus interfaces, y cada una muestra arriba una marquesina con este aviso (`avatars/examples/concepto.js`). Si publicas el repositorio y alguna de esas empresas pide retirar su nombre, basta con borrar el archivo de la demo y su tarjeta en la portada.
