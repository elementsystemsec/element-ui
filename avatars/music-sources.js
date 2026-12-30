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
    { id: 'love-is-complicated', title: 'Love Is Complicated (The Angels Sing)', artist: 'Labrinth', youtube: 'kVFDEP0gE00', query: 'Labrinth Love Is Complicated The Angels Sing', sensitivity: 'voz', genre: 'Soul electrónico' },
    { id: 'im-tired', title: "I'm Tired", artist: 'Labrinth & Zendaya', youtube: 'ZFe55-p7XJc', query: 'Labrinth Zendaya I\'m Tired', sensitivity: 'voz', genre: 'Soul electrónico' },
    { id: 'still-dont-know-my-name', title: "Still Don't Know My Name", artist: 'Labrinth', youtube: 'fq8ZkL3-8Kg', query: "Labrinth Still Don't Know My Name", sensitivity: 'graves', genre: 'Soul electrónico' },
    { id: 'mount-everest', title: 'Mount Everest', artist: 'Labrinth', youtube: 'kwrYDTHKxiE', query: 'Labrinth Mount Everest', sensitivity: 'graves', genre: 'Soul electrónico' },
    { id: 'all-for-us', title: 'All For Us', artist: 'Labrinth', youtube: 'jAP0DeERqM0', query: 'Labrinth All For Us', sensitivity: 'graves', genre: 'Soul electrónico' },
    { id: 'never-felt-so-alone', title: 'Never Felt So Alone', artist: 'Labrinth', youtube: 'lVCNgOi4kFg', query: 'Labrinth Never Felt So Alone', sensitivity: 'graves', genre: 'Soul electrónico' },
    { id: 'forever', title: 'Forever', artist: 'Labrinth', youtube: '03nR6eWanXs', query: 'Labrinth Forever Euphoria', sensitivity: 'voz', genre: 'Soul electrónico' },
    { id: 'when-i-rip', title: 'When I R.I.P.', artist: 'Labrinth', youtube: '7mpe7ph5Ps4', query: 'Labrinth When I R.I.P.', sensitivity: 'graves', genre: 'Soul electrónico' },
    { id: 'jealous', title: 'Jealous', artist: 'Labrinth', youtube: '50VWOBi0VFs', query: 'Labrinth Jealous', sensitivity: 'voz', genre: 'Soul' },
    { id: 'beneath-your-beautiful', title: 'Beneath Your Beautiful', artist: 'Labrinth ft. Emeli Sandé', youtube: 'bqIxCtEveG8', query: 'Labrinth Beneath Your Beautiful Emeli Sandé', sensitivity: 'voz', genre: 'Soul pop' },
    { id: 'flashing-lights', title: 'Flashing Lights', artist: 'Kanye West ft. Dwele', youtube: 'ila-hAUXR5U', query: 'Kanye West Flashing Lights Dwele', sensitivity: 'graves', genre: 'Hip hop' },
    { id: 'latch', title: 'Latch', artist: 'Disclosure ft. Sam Smith', youtube: '93ASUImTedo', query: 'Disclosure Latch Sam Smith', sensitivity: 'musica', genre: 'UK garage' },
    { id: 'fade-into-darkness', title: 'Fade Into Darkness (Vocal Radio Mix)', artist: 'Avicii', youtube: '_vBlDH5yk3I', query: 'Avicii Fade Into Darkness Vocal Radio Mix', sensitivity: 'musica', genre: 'Progressive house' }
  ]
};
