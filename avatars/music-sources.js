/* ELEMENT AVATARS · Música para probar.
 * Canciones que el panel «Música para probar» ofrece junto a «Compartir audio».
 * El avatar no puede leer el sonido de un reproductor de YouTube (iframe de otro dominio): la música llega al avatar
 * cuando la persona comparte el audio de la pestaña. Edita esta lista sin tocar las demos.
 *
 *   youtube      ID del vídeo oficial (o null). Si el dueño no permite insertarlo, el panel ofrece abrirlo en YouTube.
 *   query        Búsqueda para YouTube y Spotify cuando no hay ID o el vídeo no se deja insertar.
 *   sensitivity  Sensibilidad que el panel aplica al avatar: auto, voz, musica, graves, suave, fuerte.
 *   explicit     true: se marca en la lista.
 *
 * Las canciones son de sus autores y sellos; el sitio solo usa el reproductor oficial de YouTube y enlaces de búsqueda. */
window.EUI_MUSIC = {
  first: 'my-love',
  tracks: [
    { id: 'my-love', title: 'My Love', artist: 'Route 94 ft. Jess Glynne', youtube: 'BS46C2z5lVE', query: 'Route 94 My Love Jess Glynne', sensitivity: 'voz', genre: 'Deep house' },
    { id: 'im-tired', title: "I'm Tired", artist: 'Labrinth & Zendaya', youtube: 'ZFe55-p7XJc', query: 'Labrinth Zendaya I\'m Tired', sensitivity: 'voz', genre: 'Soul electrónico' },
    { id: 'keep-you-forever', title: 'Keep You Forever', artist: 'Hans Zimmer', youtube: '3KC11tr0qDw', query: 'Hans Zimmer Keep You Forever Euphoria', sensitivity: 'musica', genre: 'Banda sonora' },
    { id: 'flashing-lights', title: 'Flashing Lights', artist: 'Kanye West ft. Dwele', youtube: 'ila-hAUXR5U', query: 'Kanye West Flashing Lights Dwele', sensitivity: 'graves', genre: 'Hip hop' },
    { id: 'latch', title: 'Latch', artist: 'Disclosure ft. Sam Smith', youtube: '93ASUImTedo', query: 'Disclosure Latch Sam Smith', sensitivity: 'musica', genre: 'UK garage' },
    { id: 'fade-into-darkness', title: 'Fade Into Darkness (Vocal Radio Mix)', artist: 'Avicii', youtube: '_vBlDH5yk3I', query: 'Avicii Fade Into Darkness Vocal Radio Mix', sensitivity: 'musica', genre: 'Progressive house' }
  ]
};
