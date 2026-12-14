/*
 * config.js — Lo propio de esta web para el código común (musica-comun, nivel 2 «metrónomo»).
 * Se carga el primero, en <head>. El código común vive en https://rvillalba1983.github.io/musica-comun/v1/
 *   web        columna web en Supabase e idioma (data-web de antes)
 *   prefijo    claves del navegador (localStorage, IndexedDB): NO cambiarlo o se pierde lo guardado
 *   inicio     palo o estilo (y marcaje) por defecto
 *   cuenta     sonido de la cuenta de entrada y de «Ajustar con toques»
 *   palabras, usos, voces, bpmLargo, bpmCorto, compasEn, notaGrabar: textos de esta web
 *   editorFilas  'todas' | 'usadas' | [ids]: filas del editor de marcajes
 */
window.MusicaApp = {
  "web": "autor",
  "nombre": "Metrónomo de canción de autor",
  "prefijo": "metronomo-autor",
  "inicio": {
    "palo": "balada",
    "marcaje": "balada-rasgueo"
  },
  "cuenta": "nudillo",
  "palabras": {
    "Palo": "Estilo",
    "palo": "estilo",
    "cante": "cante",
    "voces": "jaleos"
  },
  "usos": {
    "estudio": "Para estudiar",
    "cante": "Con voz",
    "baile": "Con banda"
  },
  "voces": {
    "uno": "jaleo",
    "varios": "jaleos"
  },
  "bpmLargo": "bpm",
  "bpmCorto": "bpm",
  "compasEn": "Bar",
  "notaGrabar": "Un solo golpe por toma: un rasgueo, un golpe de cajón, una sacudida de shaker… También valen notas de voz del móvil.",
  "editorFilas": [
    "rasgueoAbajo",
    "rasgueoArriba",
    "bombo",
    "caja"
  ],
  "escenario": {
    "nudillo": "guitarra"
  }
};
window.MusicaApp.version = ((document.currentScript && document.currentScript.src) || '').split('v=')[1] || '1';
