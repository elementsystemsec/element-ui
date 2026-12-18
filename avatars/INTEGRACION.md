# Integrar Element Avatars en tu producto

Fragmentos para copiar y pegar. Cada avatar es un CSS y un JS sin dependencias. Las rutas suponen que tu página está en
la raíz del repositorio. Por CDN, cambia `avatars/` por `https://cdn.jsdelivr.net/gh/elementsystemsec/element-ui@v2.4.0/avatars/`.

## 1. El ciclo de un agente → estados del avatar

La idea es la misma para los cinco: tu código sabe qué hace el agente y el avatar lo muestra.

| Lo que pasa | Bismuto | Xenón | Mercurio | ASCII | Grafito |
|---|---|---|---|---|---|
| Esperando | `conversing` | `idle` | `idle` | `idle` | `idle` |
| La persona habla | `listening` | `listening` | `listening` | `listening` | `listening` |
| El modelo piensa | `thinking` | `thinking` | `thinking` | `thinking` | `thinking` |
| Busca / usa herramientas | `thinking` | subagentes | `searching` | `searching` | `reviewing` |
| Escribe la respuesta | `speaking` | `speaking` | `writing` | `writing` | `working` |
| Terminó bien | `express('feliz')` | `idle` | `succeed()` | `success` | `succeed()` |
| Error | `express('triste')` | `idle` | `fail()` | `error` | `fail()` |

```html
<link rel="stylesheet" href="avatars/components/mercurio/element-mercurio.css">
<div id="asistente" data-element-mercurio data-mercurio-face="eyes" style="width:160px;height:160px"></div>
<script src="avatars/components/mercurio/element-mercurio.js"></script>
<script>
  const avatar = ElementUI.Mercurio.get(document.getElementById('asistente'));

  // Respuesta de tu API en streaming (Server-Sent Events, fetch con ReadableStream, etc.)
  async function preguntar(texto) {
    avatar.setState('thinking');
    const res = await fetch('/api/chat', { method: 'POST', body: JSON.stringify({ texto }) });
    const lector = res.body.getReader();
    let primero = true;
    for (;;) {
      const { value, done } = await lector.read();
      if (done) break;
      if (primero) { avatar.setState('writing'); primero = false; }
      // … añade new TextDecoder().decode(value) a tu interfaz
    }
    avatar.succeed();
  }
</script>
```

## 2. Voz: que el avatar hable con tu audio real

```js
// Un archivo o URL de audio (por ejemplo, la respuesta de tu servicio de voz)
const bismuto = ElementUI.Bismuto.get(document.querySelector('[data-element-bismuto]'));
bismuto.speakAudio('/tts/respuesta.mp3');     // Bismuto habla siguiendo el volumen real

// El micrófono, mientras la persona habla
await bismuto.connectMicrophone();             // pide permiso; nada sale del navegador
bismuto.setState('listening');
```

La voz del sistema (`speechSynthesis`) no se puede analizar. Si la usas, envía un nivel por palabra con `setSpeech()`
(Bismuto) o `setVoice()` (Mercurio y Xenón), como hacen `examples/asistente.html` y `examples/incidentes.html`.

## 3. Música

```js
// Cualquier <audio>, MediaStream o AudioNode
const mercurio = ElementUI.Mercurio.get(document.querySelector('[data-element-mercurio]'));
mercurio.connect(document.querySelector('audio'));
mercurio.setState('music');

// ASCII recibe las bandas ya calculadas: 24 niveles de 0 a 1
const ascii = ElementUI.ASCII.get(document.querySelector('[data-element-ascii]'));
ascii.setState('music');
ascii.setSignal({ levels: niveles24, bass: 0.6, beat: 0, energy: 0.5 });
```

Para que Bismuto no se deforme con canciones muy cargadas de graves, usa los ajustes del ecualizador:

```html
<script src="avatars/extras/bismuto-eq.js"></script>
<script>
  BismutoEQ.apply(bismuto, 'equilibrado');            // o 'sutil', 'ritmo', 'voz', 'intenso', 'fabrica'
  BismutoEQ.mount(document.getElementById('eq'), bismuto);   // botones + control de estiramiento
</script>
```

Para dejar música lista para probar, usa `music-panel.js` + `music-sources.js`:

```html
<div id="musica"></div>
<script src="avatars/music-sources.js"></script>
<script src="avatars/music-panel.js"></script>
<script>
  MusicPanel.mount(document.getElementById('musica'), {
    connect: stream => mercurio.connect(stream),   // el audio de esta pestaña
    disconnect: () => mercurio.disconnect()
  });
</script>
```

## 4. Xenón: un equipo de agentes visible

```js
const xenon = ElementUI.Xenon.get(document.querySelector('[data-element-xenon]'));
const agente = xenon.spawnAgent({ label: 'Investigación', color: 'turquesa' });   // gasta créditos
await agente.spawnSubagent({
  label: 'lectura',
  targets: document.querySelectorAll('.fuente'),   // los subagentes vuelan a cada elemento
  action: 'select',
  work: async ({ target }) => { /* tu trabajo real con target */ }
});
agente.release();
```

`xenon.build(contenedor, html)` arma HTML que llega (texto, URL, `Response` o stream). Desde la 1.5.0 limpia por
defecto `<script>`, los atributos `on*` y las URL `javascript:`. Si el HTML viene de un modelo o de una persona, pasa
tu saneador completo: `xenon.build(contenedor, html, { sanitize: frag => DOMPurify.sanitize(frag, { RETURN_DOM_FRAGMENT: true }) })`.

## 5. Grafito como guía: flechas que señalan

```html
<script src="avatars/components/grafito/element-grafito.js"></script>
<script src="avatars/extras/grafito-flechas.js"></script>
<script>
  const guia = ElementUI.Grafito.get(document.querySelector('[data-element-grafito]'));
  GrafitoFlechas.apuntarA(guia, document.querySelector('#boton-nuevo'));   // se dibuja como flecha hacia el botón
  // … cuando la persona hace clic:
  guia.succeed();                                                          // ✓ y vuelve a su forma
</script>
```

`examples/tour-grafito.html` tiene el tour completo: mover a Grafito junto al elemento, rodearlo con un trazo, esperar
la acción y revisar lo que se escribió.

## 6. Mercurio: varias identidades con un componente

```js
const nova  = ElementUI.Mercurio.create(el1, { face: true, finish: 'pulido',    tone: 'oro',     drops: 6 });
const ferro = ElementUI.Mercurio.create(el2, { face: true, finish: 'granulado', tone: 'plata',   drops: 10 });
const lumen = ElementUI.Mercurio.create(el3, { face: true, finish: 'perforado', tone: 'cobalto', drops: 4 });
```

`examples/chat-mercurio.html` tiene un creador de agentes que genera este código.

## Seguridad y privacidad

- Los componentes no envían datos a ningún sitio. El micrófono y la captura de audio solo se usan con permiso y se procesan en el navegador.
- No insertes HTML de terceros sin sanear (ver Xenón `build`).
- Las demos simulan agentes y servicios. Donde algo es real (búsqueda en los archivos de ejemplo, conversión de imágenes, resumen de textos o análisis de CSV en `escritorio.html`), la demo lo indica.
