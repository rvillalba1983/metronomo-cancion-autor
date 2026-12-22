/*
 * marcajes.js — Patrones rítmicos por estilo para el Metrónomo de canción de autor.
 * (Mismo formato que el metrónomo flamenco: el objeto global se sigue llamando FlamencoMarcajes
 *  y cada estilo ocupa el lugar de un «palo».)
 *
 * window.FlamencoMarcajes[estilo] = [ marcaje, ... ]
 *   marcaje = {
 *     id, nombre, nivel (1 básico .. 3 avanzado), uso ('estudio' | 'cante' = con voz | 'baile' = con banda),
 *     descripcion, pulsosPorCompas, subdivision,
 *     pistas: { instrumento: [vel 0..1, ...] },   // longitud = pulsosPorCompas * subdivision
 *     acentos: [n.º de pulso, ...]
 *   }
 * Instrumentos: ver FlamencoSonidos.CATALOGO en sonidos.js.
 *
 * Metadatos (no enumerables): FlamencoMarcajes.info[estilo] = { nombre, estado, grupo, cuenta, bpm: {min, max, defecto}, nota }
 *   bpm = tiempos por minuto como en cualquier metrónomo, con la escritura habitual de cada estilo:
 *   negra en 4/4, 3/4 y 2/4; blanca en la rumba; negra con puntillo en 6/8 y 12/8.
 *   info[estilo].pulsosPorTiempo (por defecto 1) = pulsos de la rejilla que caben en un tiempo del metrónomo;
 *   el motor suena a bpm × pulsosPorTiempo pulsos por minuto. FlamencoMarcajes.pulsosPorTiempo(estilo), figuraTiempo(estilo).
 *
 * Notación de los patrones: X = 1 (acento)   x = 0.7   o = 0.4 (suave)   . = silencio   espacios y | se ignoran
 * Cada grupo separado por espacios es un pulso.
 */
(function (global) {
  'use strict';

  const VALORES = { X: 1, x: 0.7, o: 0.4, '.': 0 };

  function parse(patron, longitud, donde) {
    const limpio = patron.replace(/[\s|]/g, '');
    if (limpio.length !== longitud) {
      throw new Error(`marcajes.js: ${donde} mide ${limpio.length} y debería medir ${longitud}`);
    }
    return [...limpio].map(c => {
      if (!(c in VALORES)) throw new Error(`marcajes.js: carácter '${c}' en ${donde}`);
      return VALORES[c];
    });
  }

  function marcaje(estilo, def) {
    const largo = def.pulsosPorCompas * def.subdivision;
    const pistas = {};
    Object.keys(def.pistas).forEach(k => {
      pistas[k] = parse(def.pistas[k], largo, `${estilo}/${def.id}/${k}`);
    });
    return Object.assign({}, def, { pistas });
  }
  // E(estilo, pulsos, subdivision, [defs]): los ids se escriben sin el estilo delante
  const E = (estilo, n, sub, defs) => defs.map(d => marcaje(estilo, Object.assign(
    { pulsosPorCompas: n, subdivision: sub }, d, { id: estilo + '-' + d.id })));

  // ======================= BALADA (4/4 en corcheas) =======================
  const balada = E('balada', 4, 2, [
    { id: 'pulso', nombre: 'Un rasgueo por tiempo', nivel: 1, uso: 'estudio', acentos: [1],
      descripcion: 'Un rasgueo hacia abajo en cada tiempo, el 1 más fuerte. Para asentar el tempo lento de la balada.',
      pistas: { rasgueoAbajo: 'X. x. x. x.' } },
    { id: 'rasgueo', nombre: 'Rasgueo clásico ↓ ↓↑ ↑↓↑', nivel: 1, uso: 'estudio', acentos: [1, 3],
      descripcion: 'El rasgueo de toda la vida en las baladas de guitarra: abajo, abajo-arriba, arriba-abajo-arriba.',
      pistas: { rasgueoAbajo: 'X. x. .. x.', rasgueoArriba: '.. .o .o .o' } },
    { id: 'arpegio', nombre: 'Bordón y acorde suave', nivel: 2, uso: 'cante', acentos: [1, 3],
      descripcion: 'El pulgar en el bordón en el 1 y el 3 y el acorde suave por medio: deja todo el sitio a la voz.',
      pistas: { bordon: 'X. .. x. ..', rasgueoAbajo: '.. o. .. o.', rasgueoArriba: '.. .o .. .o' } },
    { id: 'escobillas', nombre: 'Escobillas', nivel: 2, uso: 'cante', acentos: [1, 3],
      descripcion: 'Bombo muy suave y escobillas en la caja, como en un café-teatro.',
      pistas: { bombo: 'x. .. o. ..', escobilla: 'o. x. o. x.' } },
    { id: 'cajon', nombre: 'Cajón de balada', nivel: 2, uso: 'cante', acentos: [1, 3],
      descripcion: 'Grave en el 1 y el 3 (con un empujón antes del 1) y agudo en el 2 y el 4.',
      pistas: { cajonBajo: 'X. .. x. .o', cajonAgudo: '.. x. .. x.' } },
    { id: 'banda', nombre: 'Balada con banda', nivel: 2, uso: 'baile', acentos: [1, 2, 3, 4],
      descripcion: 'Bombo, aro en el 2 y el 4 y charles en corcheas, con un rasgueo al principio del compás.',
      pistas: { bombo: 'X. .. x. .o', aro: '.. x. .. x.', charles: 'oo oo oo oo', rasgueoAbajo: 'x. .. .. ..' } },
  ]);

  // ======================= FOLK (4/4 en corcheas) =======================
  const folk = E('folk', 4, 2, [
    { id: 'boomchick', nombre: 'Bajo y rasgueo (bum-chas)', nivel: 1, uso: 'estudio', acentos: [1, 3],
      descripcion: 'Bordón en el 1, bordón alterno en el 3 y rasgueo en el 2 y el 4: la base del folk de guitarra.',
      pistas: { bordon: 'X. .. .. ..', bordonAlto: '.. .. x. ..', rasgueoAbajo: '.. x. .. x.' } },
    { id: 'rasgueo', nombre: 'Rasgueo continuo ↓ ↓↑ ↓↑ ↓↑', nivel: 1, uso: 'estudio', acentos: [1],
      descripcion: 'Abajo en cada tiempo y arriba en cada «y». El rasgueo del folk de los sesenta.',
      pistas: { rasgueoAbajo: 'X. x. x. x.', rasgueoArriba: '.. .o .o .o' } },
    { id: 'apagados', nombre: 'Rasgueo con apagados', nivel: 2, uso: 'estudio', acentos: [1, 2, 3, 4],
      descripcion: 'Rasgueo en el 1 y el 3 y la mano apagando las cuerdas en el 2 y el 4 (el «chas»).',
      pistas: { rasgueoAbajo: 'X. .. x. ..', rasgueoApagado: '.. x. .. x.', rasgueoArriba: '.. .o .. .o' } },
    { id: 'voz', nombre: 'Folk para la voz', nivel: 2, uso: 'cante', acentos: [1, 3],
      descripcion: 'Bajos alternos y un rasgueo arriba muy suave: acompaña sin tapar la letra.',
      pistas: { bordon: 'X. .. .. ..', bordonAlto: '.. .. x. ..', rasgueoArriba: '.. o. .. o.' } },
    { id: 'banda', nombre: 'Folk con banda', nivel: 3, uso: 'baile', acentos: [1, 2, 3, 4],
      descripcion: 'Bombo en el 1 y el 3, caja y pandereta en el 2 y el 4 y la guitarra rasgueando.',
      pistas: { bombo: 'X. .. x. ..', caja: '.. x. .. x.', pandero: '.. x. .. x.', rasgueoAbajo: 'x. x. x. x.', rasgueoArriba: '.. .o .o .o' } },
  ]);

  // ======================= VALS (3/4) =======================
  const vals = E('vals', 3, 2, [
    { id: 'pulso', nombre: 'Bajo y dos acordes (bum-chas-chas)', nivel: 1, uso: 'estudio', acentos: [1],
      descripcion: 'Bordón en el 1 y rasgueo en el 2 y el 3: el vals de siempre.',
      pistas: { bordon: 'X. .. ..', rasgueoAbajo: '.. x. x.' } },
    { id: 'rasgueo', nombre: 'Rasgueo de vals ↓ ↓↑ ↓↑', nivel: 1, uso: 'estudio', acentos: [1],
      descripcion: 'Abajo en cada tiempo y arriba en los «y» del 2 y el 3.',
      pistas: { rasgueoAbajo: 'X. x. x.', rasgueoArriba: '.. .o .o' } },
    { id: 'voz', nombre: 'Vals para la voz', nivel: 2, uso: 'cante', acentos: [1],
      descripcion: 'Bordón en el 1 y un acorde suave en el 2 y el 3.',
      pistas: { bordon: 'X. .. ..', rasgueoArriba: '.. o. o.' } },
    { id: 'cajon', nombre: 'Vals con cajón', nivel: 2, uso: 'cante', acentos: [1],
      descripcion: 'Grave en el 1 y agudos en el 2 y el 3.',
      pistas: { cajonBajo: 'X. .. ..', cajonAgudo: '.. x. x.' } },
    { id: 'banda', nombre: 'Vals con escobillas', nivel: 2, uso: 'baile', acentos: [1],
      descripcion: 'Bombo en el 1, escobillas en el 2 y el 3 y la guitarra apagando: vals de chanson.',
      pistas: { bombo: 'X. .. ..', escobilla: '.. x. x.', rasgueoAbajo: 'x. .. ..', rasgueoApagado: '.. x. x.' } },
    { id: 'musette', nombre: 'Vals musette, vivo', nivel: 3, uso: 'baile', acentos: [1],
      descripcion: 'El vals rápido del París de los acordeones: bajo seco y dos «chas» muy cortos.',
      pistas: { bordon: 'X. .. ..', rasgueoApagado: '.. X. x.', charles: '.. o. o.' } },
  ]);

  // ======================= 6/8 (el pulso es la corchea) =======================
  const seisOcho = E('seisOcho', 6, 2, [
    { id: 'pulso', nombre: 'Seis corcheas, en dos', nivel: 1, uso: 'estudio', acentos: [1, 4],
      descripcion: 'Un rasgueo en cada corchea, con el 1 y el 4 marcados: el 6/8 se siente en dos.',
      pistas: { rasgueoAbajo: 'X. o. o. x. o. o.' } },
    { id: 'rasgueo', nombre: 'Rasgueo ↓ ↓ ↑ ↓ ↓ ↑', nivel: 1, uso: 'estudio', acentos: [1, 4],
      descripcion: 'El rasgueo típico del 6/8: abajo, abajo, arriba, dos veces.',
      pistas: { rasgueoAbajo: 'X. o. .. x. o. ..', rasgueoArriba: '.. .. o. .. .. o.' } },
    { id: 'voz', nombre: '6/8 para la voz', nivel: 2, uso: 'cante', acentos: [1, 4],
      descripcion: 'Bordón en el 1 y el 4 y el acorde suave por medio, como una canción de cuna.',
      pistas: { bordon: 'X. .. .. x. .. ..', rasgueoArriba: '.. o. o. .. o. o.' } },
    { id: 'cajon', nombre: '6/8 con cajón', nivel: 2, uso: 'cante', acentos: [1, 4],
      descripcion: 'Grave en el 1 (y una nota que prepara el siguiente) y agudo en el 4.',
      pistas: { cajonBajo: 'X. .. .. .. .. o.', cajonAgudo: '.. .. .. x. .. ..' } },
    { id: 'banda', nombre: '6/8 con banda', nivel: 2, uso: 'baile', acentos: [1, 4],
      descripcion: 'Bombo en el 1, caja en el 4 y charles en cada corchea.',
      pistas: { bombo: 'X. .. .. .. .. ..', caja: '.. .. .. X. .. ..', charles: 'o. o. o. o. o. o.', rasgueoAbajo: 'x. .. .. x. .. ..' } },
  ]);

  // ======================= BALADA EN 12/8 (cuatro pulsos en tresillo) =======================
  const docePorOcho = E('docePorOcho', 4, 3, [
    { id: 'pulso', nombre: 'Cuatro pulsos', nivel: 1, uso: 'estudio', acentos: [1],
      descripcion: 'Un rasgueo por pulso (negra con puntillo): para coger el balanceo lento del 12/8.',
      pistas: { rasgueoAbajo: 'X.. x.. x.. x..' } },
    { id: 'tresillos', nombre: 'Tresillos ↓↑↓', nivel: 1, uso: 'estudio', acentos: [1, 3],
      descripcion: 'Las tres corcheas de cada pulso, la primera más fuerte.',
      pistas: { rasgueoAbajo: 'Xoo xoo xoo xoo' } },
    { id: 'voz', nombre: 'Arpegio para la voz', nivel: 2, uso: 'cante', acentos: [1, 3],
      descripcion: 'Bordón en el 1 y el 3 y el acorde suave en las corcheas de en medio.',
      pistas: { bordon: 'X.. ... x.. ...', rasgueoArriba: '.oo .oo .oo .oo' } },
    { id: 'banda', nombre: '12/8 con banda', nivel: 2, uso: 'baile', acentos: [2, 4],
      descripcion: 'Bombo en el 1 y el 3, aro en el 2 y el 4 y charles en tresillos: la balada de los cincuenta.',
      pistas: { bombo: 'X.. ... x.. ..o', aro: '... x.. ... x..', charles: 'ooo ooo ooo ooo' } },
  ]);

  // ======================= SHUFFLE (4/4 con tresillo) =======================
  const shuffle = E('shuffle', 4, 3, [
    { id: 'rasgueo', nombre: 'Rasgueo shuffle (largo-corto)', nivel: 1, uso: 'estudio', acentos: [1],
      descripcion: 'Abajo en el tiempo y arriba en la última corchea del tresillo: el balanceo del blues.',
      pistas: { rasgueoAbajo: 'X.. x.. x.. x..', rasgueoArriba: '..o ..o ..o ..o' } },
    { id: 'boogie', nombre: 'Bajos de boogie', nivel: 2, uso: 'estudio', acentos: [1, 3],
      descripcion: 'Los bordones alternos con el ritmo largo-corto.',
      pistas: { bordon: 'X.o ... x.o ...', bordonAlto: '... x.o ... x.o' } },
    { id: 'voz', nombre: 'Shuffle para la voz', nivel: 2, uso: 'cante', acentos: [2, 4],
      descripcion: 'Bordón en el 1 y el 3, apagado en el 2 y el 4 y un arriba suave en cada tiempo.',
      pistas: { bordon: 'X.. ... x.. ...', rasgueoApagado: '... x.. ... x..', rasgueoArriba: '..o ..o ..o ..o' } },
    { id: 'cajon', nombre: 'Shuffle con cajón', nivel: 2, uso: 'cante', acentos: [2, 4],
      descripcion: 'Grave en el 1 y el 3 y agudo fuerte en el 2 y el 4.',
      pistas: { cajonBajo: 'X.. ..o x.. ...', cajonAgudo: '... X.. ... X.o' } },
    { id: 'banda', nombre: 'Shuffle con banda', nivel: 3, uso: 'baile', acentos: [2, 4],
      descripcion: 'Bombo, caja en el 2 y el 4 y charles con el largo-corto.',
      pistas: { bombo: 'X.. ..o x.. ...', caja: '... X.. ... X..', charles: 'x.o x.o x.o x.o' } },
  ]);

  // ======================= POP ACÚSTICO (4/4 en semicorcheas) =======================
  const pop = E('pop', 4, 4, [
    { id: 'corcheas', nombre: 'Corcheas', nivel: 1, uso: 'estudio', acentos: [1],
      descripcion: 'Un rasgueo abajo en cada corchea, el 1 más fuerte.',
      pistas: { rasgueoAbajo: 'X.x. x.x. x.x. x.x.' } },
    { id: 'sincopado', nombre: 'Rasgueo sincopado', nivel: 2, uso: 'estudio', acentos: [1, 3],
      descripcion: 'Rasgueo con semicorcheas a contratiempo, el del pop acústico de hoy.',
      pistas: { rasgueoAbajo: 'X..x ..x. ..x. x...', rasgueoArriba: '..o. .o.. o... ..o.' } },
    { id: 'apagados', nombre: 'Rasgueo con «chas» en el 2 y el 4', nivel: 2, uso: 'estudio', acentos: [2, 4],
      descripcion: 'La mano apaga las cuerdas en el 2 y el 4 y hace de caja.',
      pistas: { rasgueoAbajo: 'X.o. .... x.o. ....', rasgueoApagado: '.... X... .... X...', rasgueoArriba: '...o ..o. ...o ..o.' } },
    { id: 'voz', nombre: 'Pop para la voz', nivel: 2, uso: 'cante', acentos: [2, 4],
      descripcion: 'Bordón en el 1 y el 3, golpe en la tapa en el 2 y el 4 y un arriba suave.',
      pistas: { bordon: 'X... .... x... ....', nudillo: '.... x... .... x...', rasgueoArriba: '..o. ..o. ..o. ..o.' } },
    { id: 'cajon', nombre: 'Cajón y shaker', nivel: 2, uso: 'cante', acentos: [2, 4],
      descripcion: 'Cajón con el ritmo del pop y el shaker en semicorcheas.',
      pistas: { cajonBajo: 'X... ..x. x... ....', cajonAgudo: '.... X... .... X..o', shaker: '.o.o .o.o .o.o .o.o' } },
    { id: 'banda', nombre: 'Pop con banda', nivel: 3, uso: 'baile', acentos: [2, 4],
      descripcion: 'Bombo, caja en el 2 y el 4 y charles en corcheas.',
      pistas: { bombo: 'X... ..x. x... ....', caja: '.... X... .... X...', charles: 'x.o. x.o. x.o. x.o.', rasgueoAbajo: 'x... .... x... ....' } },
  ]);

  // ======================= RUMBA DE AUTOR (4/4 en semicorcheas) =======================
  const rumba = E('rumba', 4, 4, [
    { id: 'ventilador', nombre: 'Rasgueo de rumba', nivel: 1, uso: 'estudio', acentos: [2, 4],
      descripcion: 'Abajo en el 1 y el 3 y el «chas» apagado en el 2 y el 4, con arribas por medio: la rumba de guitarra.',
      pistas: { rasgueoAbajo: 'X... ..x. x... ....', rasgueoApagado: '.... X... .... X...', rasgueoArriba: '..o. ...o ..o. ..o.' } },
    { id: 'palmas', nombre: 'Palmas de rumba', nivel: 1, uso: 'estudio', acentos: [2, 4],
      descripcion: 'Palmas fuertes en el 2 y el 4 y suaves en los contratiempos.',
      pistas: { palmaClara: '..o. X.o. ..o. X.o.' } },
    { id: 'voz', nombre: 'Rumba para la voz', nivel: 2, uso: 'cante', acentos: [2, 4],
      descripcion: 'Bordón en el 1 y el 3 y el apagado en el 2 y el 4.',
      pistas: { bordon: 'X... .... x... ....', rasgueoApagado: '.... x... .... x...' } },
    { id: 'banda', nombre: 'Rumba con cajón y palmas', nivel: 3, uso: 'baile', acentos: [2, 4],
      descripcion: 'Cajón, palmas a contratiempo y el «chas» de la guitarra.',
      pistas: { cajonBajo: 'X... ..x. x... ....', cajonAgudo: '.... X... .... X..o', palmaClara: '..o. ..o. ..o. ..o.', rasgueoApagado: '.... x... .... x...' } },
    { id: 'pandereta', nombre: 'Rumba con pandereta', nivel: 2, uso: 'baile', acentos: [2, 4],
      descripcion: 'Bombo en el 1 y el 3 y pandereta con el 2 y el 4 marcados.',
      pistas: { bombo: 'X... .... x... ....', pandero: 'x.o. X.o. x.o. X.o.' } },
  ]);

  // ======================= BOSSA NOVA (dos compases de 2/4 en semicorcheas) =======================
  const bossa = E('bossa', 8, 2, [
    { id: 'clave', nombre: 'Clave de bossa', nivel: 1, uso: 'estudio', acentos: [1, 5],
      descripcion: 'El golpe de aro de la bossa nova, a lo largo de dos compases: el ritmo que la guitarra sigue con los acordes.',
      pistas: { aro: 'X. .x .. x. .. x. .x ..' } },
    { id: 'guitarra', nombre: 'Guitarra de bossa', nivel: 2, uso: 'estudio', acentos: [1, 5],
      descripcion: 'El pulgar en cada blanca y los acordes cortos siguiendo la clave.',
      pistas: { bordon: 'X. .. x. .. x. .. x. ..', rasgueoApagado: 'x. .x .. x. .. x. .x ..' } },
    { id: 'voz', nombre: 'Bossa para la voz', nivel: 2, uso: 'cante', acentos: [1, 5],
      descripcion: 'Bajo con su empujón antes de cada blanca, aro muy suave y shaker en corcheas.',
      pistas: { bordon: 'X. .. .x .. x. .. .x ..', aro: 'o. .o .. o. .. o. .o ..', shaker: '.o .o .o .o .o .o .o .o' } },
    { id: 'banda', nombre: 'Bossa con batería', nivel: 3, uso: 'baile', acentos: [1, 5],
      descripcion: 'Bombo de bossa, aro con la clave y charles en corcheas.',
      pistas: { bombo: 'X. .. .x .. X. .. .x ..', aro: 'x. .x .. x. .. x. .x ..', charles: 'xo xo xo xo xo xo xo xo' } },
  ]);

  // ======================= HABANERA (2/4 en semicorcheas) =======================
  const habanera = E('habanera', 2, 4, [
    { id: 'ritmo', nombre: 'Ritmo de habanera', nivel: 1, uso: 'estudio', acentos: [1],
      descripcion: 'Corchea con puntillo, semicorchea y dos corcheas: el balanceo de la habanera.',
      pistas: { rasgueoAbajo: 'X..x x.x.' } },
    { id: 'voz', nombre: 'Habanera para la voz', nivel: 2, uso: 'cante', acentos: [1],
      descripcion: 'Bordón en el 1, bordón alterno en el 2 y el acorde suave en los huecos.',
      pistas: { bordon: 'X... ....', bordonAlto: '.... x...', rasgueoArriba: '...o ..o.' } },
    { id: 'cajon', nombre: 'Habanera con cajón', nivel: 2, uso: 'cante', acentos: [1],
      descripcion: 'Grave con el ritmo de habanera y agudos al final de cada tiempo.',
      pistas: { cajonBajo: 'X..x ....', cajonAgudo: '.... x.x.' } },
    { id: 'banda', nombre: 'Habanera con banda', nivel: 2, uso: 'baile', acentos: [1],
      descripcion: 'Bombo y escobillas con el ritmo de habanera y la guitarra en cada tiempo.',
      pistas: { bombo: 'X..x x...', escobilla: '.... ..x.', rasgueoAbajo: 'x... x...' } },
  ]);

  // ======================= ZAMBA (6/8 lento, el pulso es la corchea) =======================
  const zamba = E('zamba', 6, 2, [
    { id: 'rasgueo', nombre: 'Rasgueo de zamba', nivel: 1, uso: 'estudio', acentos: [1, 4],
      descripcion: 'Abajo en el 1, abajo-arriba en el 3 y el golpe apagado en el 4: el rasgueo de zamba simplificado.',
      pistas: { rasgueoAbajo: 'X. .. x. .. .. x.', rasgueoApagado: '.. .. .. X. .. ..', rasgueoArriba: '.. .. .o .. .o ..' } },
    { id: 'voz', nombre: 'Zamba para la voz', nivel: 2, uso: 'cante', acentos: [1, 4],
      descripcion: 'Bordón en el 1 y el 4 y un arriba suave antes de cada uno.',
      pistas: { bordon: 'X. .. .. x. .. ..', rasgueoArriba: '.. .. o. .. .. o.' } },
    { id: 'bombo', nombre: 'Zamba con bombo', nivel: 2, uso: 'baile', acentos: [1, 4],
      descripcion: 'Bombo en el parche y el aro, al estilo del bombo legüero (aproximado).',
      pistas: { bombo: 'X. .. .. .. x. x.', aro: '.. x. x. X. .. ..' } },
  ]);

  // ======================= CHACARERA (6/8 vivo) =======================
  const chacarera = E('chacarera', 6, 2, [
    { id: 'rasgueo', nombre: 'Rasgueo de chacarera', nivel: 1, uso: 'estudio', acentos: [1, 3, 4, 6],
      descripcion: 'Abajo en el 1 y el 4, arribas por medio y el «chas» apagado en el 3 y el 6.',
      pistas: { rasgueoAbajo: 'X. .. .. x. .. ..', rasgueoArriba: '.. .o .. .. .o ..', rasgueoApagado: '.. .. X. .. .. X.' } },
    { id: 'voz', nombre: 'Chacarera para la voz', nivel: 2, uso: 'cante', acentos: [1, 4],
      descripcion: 'Bordón en el 1 y el 4 y el apagado suave en el 3 y el 6.',
      pistas: { bordon: 'X. .. .. x. .. ..', rasgueoApagado: '.. .. o. .. .. o.' } },
    { id: 'bombo', nombre: 'Chacarera con bombo', nivel: 3, uso: 'baile', acentos: [1, 3, 4, 6],
      descripcion: 'Parche y aro del bombo con el vaivén de la chacarera (aproximado).',
      pistas: { bombo: 'X. .. x. x. .. x.', aro: '.. x. .. .. x. ..' } },
  ]);

  // ======================= TROVA Y BOLERO (4/4 en corcheas) =======================
  const trova = E('trova', 4, 2, [
    { id: 'guitarra', nombre: 'Guitarra de trova', nivel: 1, uso: 'estudio', acentos: [1, 3],
      descripcion: 'Bordón en el 1 y el 3 y acorde en el 2, el «y» del 2 y el 4.',
      pistas: { bordon: 'X. .. x. ..', rasgueoAbajo: '.. x. .. x.', rasgueoArriba: '.. .o .. ..' } },
    { id: 'voz', nombre: 'Bolero para la voz', nivel: 2, uso: 'cante', acentos: [1, 3],
      descripcion: 'Bordón suave, maracas (shaker) y poco más.',
      pistas: { bordon: 'x. .. o. ..', shaker: 'xo xo xo xo' } },
    { id: 'banda', nombre: 'Bolero con percusión', nivel: 2, uso: 'baile', acentos: [1, 3],
      descripcion: 'Bombo, aro en el 2 y el 4 y maracas en corcheas.',
      pistas: { bombo: 'X. .. .. .x', aro: '.. x. .. x.', shaker: 'xo xo xo xo' } },
  ]);

  // ======================= MILONGA (dos compases de 2/4 en corcheas, 3+3+2) =======================
  const milonga = E('milonga', 2, 4, [
    { id: 'tresdos', nombre: 'Milonga 3+3+2', nivel: 1, uso: 'estudio', acentos: [1],
      descripcion: 'Tres, tres y dos semicorcheas: el ritmo de la milonga en el bordón.',
      pistas: { bordon: 'X..x ..x.' } },
    { id: 'voz', nombre: 'Milonga para la voz', nivel: 2, uso: 'cante', acentos: [1],
      descripcion: 'Bordón y bordón alterno con el 3+3+2 y un acorde suave al final.',
      pistas: { bordon: 'X... ....', bordonAlto: '...x ....', rasgueoArriba: '.... ..x.' } },
    { id: 'cajon', nombre: 'Milonga con cajón', nivel: 2, uso: 'baile', acentos: [1],
      descripcion: 'Cajón grave con el 3+3+2 y agudos en los huecos.',
      pistas: { cajonBajo: 'X..x ..x.', cajonAgudo: '..o. o...' } },
  ]);

  // ======================= CHANSON (4/4, la «pompe») =======================
  const chanson = E('chanson', 4, 2, [
    { id: 'pompe', nombre: 'Bajo y «chas» (pompe)', nivel: 1, uso: 'estudio', acentos: [1, 3],
      descripcion: 'Bordón en el 1, bordón alterno en el 3 y el acorde apagado en el 2 y el 4: la canción francesa de guitarra.',
      pistas: { bordon: 'X. .. .. ..', bordonAlto: '.. .. x. ..', rasgueoApagado: '.. x. .. x.' } },
    { id: 'voz', nombre: 'Chanson para la voz', nivel: 2, uso: 'cante', acentos: [1, 3],
      descripcion: 'La pompe suave con escobillas.',
      pistas: { bordon: 'x. .. .. ..', bordonAlto: '.. .. o. ..', escobilla: '.. x. .. x.' } },
    { id: 'manouche', nombre: 'Pompe manouche', nivel: 3, uso: 'baile', acentos: [2, 4],
      descripcion: 'Rasgueo corto en los cuatro tiempos con el 2 y el 4 más fuertes y un arriba casi tocando el siguiente.',
      pistas: { rasgueoApagado: 'x. X. x. X.', rasgueoArriba: '.o .. .o ..' } },
  ]);

  // ======================= FOLK DE PISOTÓN (4/4) =======================
  const pisoton = E('pisoton', 4, 2, [
    { id: 'basico', nombre: 'Pisotón y palmas', nivel: 1, uso: 'estudio', acentos: [2, 4],
      descripcion: 'Pie en el 1 y el 3 y palmas en el 2 y el 4, como en el folk de corro de hoy.',
      pistas: { bombo: 'X. .. x. ..', palmaClara: '.. X. .. X.' } },
    { id: 'voz', nombre: 'Pisotón y chasquidos', nivel: 2, uso: 'cante', acentos: [2, 4],
      descripcion: 'Más íntimo: pie suave y chasquidos de dedos en el 2 y el 4.',
      pistas: { bombo: 'x. .. x. ..', chasquido: '.. x. .. x.' } },
    { id: 'banda', nombre: 'Pisotón con banda', nivel: 3, uso: 'baile', acentos: [2, 4],
      descripcion: 'Bombo en los cuatro tiempos, palmas y pandereta en el 2 y el 4 y la guitarra rasgueando.',
      pistas: { bombo: 'X. x. X. x.', palmaClara: '.. X. .. X.', pandero: 'o. x. o. x.', rasgueoAbajo: 'x. x. x. x.', rasgueoArriba: '.o .o .o .o' } },
  ]);

  // ======================= COUNTRY Y TRAVIS (4/4) =======================
  const country = E('country', 4, 2, [
    { id: 'boomchicka', nombre: 'Bum-chica', nivel: 1, uso: 'estudio', acentos: [1, 3],
      descripcion: 'Bordón, apagado, bordón alterno, apagado: la guitarra country de toda la vida.',
      pistas: { bordon: 'X. .. .. ..', bordonAlto: '.. .. x. ..', rasgueoApagado: '.. x. .. x.' } },
    { id: 'travis', nombre: 'Punteo Travis', nivel: 2, uso: 'estudio', acentos: [1, 3],
      descripcion: 'El pulgar alterna los bajos en cada tiempo y los dedos pellizcan a contratiempo.',
      pistas: { bordon: 'X. .. x. ..', bordonAlto: '.. x. .. x.', rasgueoArriba: '.o .. .o .o' } },
    { id: 'voz', nombre: 'Country para la voz', nivel: 2, uso: 'cante', acentos: [1, 3],
      descripcion: 'Bajos alternos y un apagado suave.',
      pistas: { bordon: 'x. .. .. ..', bordonAlto: '.. .. x. ..', rasgueoApagado: '.. o. .. o.' } },
    { id: 'tren', nombre: 'Ritmo de tren', nivel: 3, uso: 'baile', acentos: [1, 3],
      descripcion: 'Escobillas en corcheas con acentos, bombo en el 1 y el 3 y bajos alternos.',
      pistas: { escobilla: 'Xo xo Xo xo', bombo: 'X. .. X. ..', bordon: 'x. .. .. ..', bordonAlto: '.. .. x. ..' } },
  ]);

  // ======================= MEDIO TIEMPO ACTUAL (4/4 en semicorcheas) =======================
  const medioTiempo = E('medioTiempo', 4, 4, [
    { id: 'guitarra', nombre: 'Rasgueo en medio tiempo', nivel: 1, uso: 'estudio', acentos: [1, 3],
      descripcion: 'Rasgueo en el 1 y el 3 y un chasquido en el 3: la caja suena en el 3, no en el 2 y el 4.',
      pistas: { rasgueoAbajo: 'X... .... x... ....', chasquido: '.... .... x... ....' } },
    { id: 'voz', nombre: 'Medio tiempo para la voz', nivel: 2, uso: 'cante', acentos: [1, 3],
      descripcion: 'Bordón y chasquido en el 3, con shaker suave.',
      pistas: { bordon: 'X... .... .... ..o.', chasquido: '.... .... X... ....', shaker: '..o. ..o. ..o. ..o.' } },
    { id: 'banda', nombre: 'Medio tiempo con batería', nivel: 3, uso: 'baile', acentos: [1, 3],
      descripcion: 'Bombo en el 1 (y un empujón), caja en el 3 y charles en corcheas: el pop de autor de hoy.',
      pistas: { bombo: 'X... .... ..x. ....', caja: '.... .... X... ....', charles: 'x.x. x.x. x.x. x.x.', rasgueoAbajo: 'x... .... .... ....' } },
  ]);

  // ======================= CONTRATIEMPO / REGGAE (4/4 en corcheas) =======================
  const offbeat = E('offbeat', 4, 2, [
    { id: 'skank', nombre: 'Acorde a contratiempo', nivel: 1, uso: 'estudio', acentos: [2, 4],
      descripcion: 'El acorde apagado en cada «y» y nada en el tiempo: el reggae de guitarra.',
      pistas: { rasgueoApagado: '.x .X .x .X' } },
    { id: 'voz', nombre: 'Contratiempo para la voz', nivel: 2, uso: 'cante', acentos: [2, 4],
      descripcion: 'Bordón en el 1 y el acorde a contratiempo.',
      pistas: { bordon: 'X. .. .. ..', rasgueoApagado: '.x .x .x .x' } },
    { id: 'onedrop', nombre: 'Reggae con batería', nivel: 2, uso: 'baile', acentos: [3],
      descripcion: 'Bombo y aro juntos en el 3, charles en corcheas y la guitarra a contratiempo.',
      pistas: { bombo: '.. .. X. ..', aro: '.. .. X. ..', charles: 'x. o. x. o.', rasgueoApagado: '.x .x .x .x' } },
    { id: 'patchanka', nombre: 'Contratiempo rápido', nivel: 3, uso: 'baile', acentos: [1, 2, 3, 4],
      descripcion: 'Bombo en los cuatro tiempos y el acorde a contratiempo, a toda mecha: el mestizaje de los noventa.',
      pistas: { bombo: 'X. x. X. x.', rasgueoApagado: '.x .x .x .x', caja: '.. x. .. x.' } },
  ]);

  // ======================= MARCHA / CANCIÓN PROTESTA (4/4 en corcheas) =======================
  const marcha = E('marcha', 4, 2, [
    { id: 'rasgueo', nombre: 'Rasgueo de himno', nivel: 1, uso: 'estudio', acentos: [1, 3],
      descripcion: 'Rasgueo firme en cada tiempo, el 1 y el 3 más fuertes.',
      pistas: { rasgueoAbajo: 'X. x. X. x.' } },
    { id: 'voz', nombre: 'Marcha para la voz', nivel: 2, uso: 'cante', acentos: [1, 3],
      descripcion: 'Bordón en el 1 y el 3 y rasgueo en el 2 y el 4.',
      pistas: { bordon: 'X. .. x. ..', rasgueoAbajo: '.. x. .. x.' } },
    { id: 'banda', nombre: 'Marcha con tambor', nivel: 3, uso: 'baile', acentos: [1, 3],
      descripcion: 'Bombo en el 1 y el 3 y caja con su redoble corto antes del 1.',
      pistas: { bombo: 'X. .. X. ..', caja: '.. x. .. xo', rasgueoAbajo: 'x. x. x. x.' } },
  ]);

  // ======================= CUECA (6/8 vivo) =======================
  const cueca = E('cueca', 6, 2, [
    { id: 'palmas', nombre: 'Palmas de cueca', nivel: 1, uso: 'estudio', acentos: [1, 4],
      descripcion: 'Palmas en el 1 y el 4 y suaves por medio.',
      pistas: { palmaClara: 'X. .. o. x. .. o.' } },
    { id: 'rasgueo', nombre: 'Rasgueo de cueca', nivel: 2, uso: 'cante', acentos: [1, 4],
      descripcion: 'Rasgueo con apagado, como en la nueva canción chilena.',
      pistas: { rasgueoAbajo: 'X. .. x. x. .. ..', rasgueoApagado: '.. x. .. .. x. x.' } },
    { id: 'banda', nombre: 'Cueca con pandero', nivel: 3, uso: 'baile', acentos: [1, 4],
      descripcion: 'Pandereta, palmas y bombo en el 1.',
      pistas: { bombo: 'X. .. .. .. .. ..', pandero: 'x. o. x. x. o. x.', palmaClara: '.. .. .. X. .. ..' } },
  ]);

  // ======================= PASODOBLE / COPLA (dos compases de 2/4 en corcheas) =======================
  const pasodoble = E('pasodoble', 4, 2, [
    { id: 'pulso', nombre: 'Bajo y acorde', nivel: 1, uso: 'estudio', acentos: [1, 3],
      descripcion: 'Bordón en cada tiempo fuerte y acorde en el débil: el «chunda» de la copla.',
      pistas: { bordon: 'X. .. x. ..', rasgueoApagado: '.. x. .. x.' } },
    { id: 'voz', nombre: 'Copla para la voz', nivel: 2, uso: 'cante', acentos: [1, 3],
      descripcion: 'Bajos alternos y rasgueo suave.',
      pistas: { bordon: 'X. .. .. ..', bordonAlto: '.. .. x. ..', rasgueoAbajo: '.. o. .. o.' } },
    { id: 'banda', nombre: 'Pasodoble con banda', nivel: 3, uso: 'baile', acentos: [1, 3],
      descripcion: 'Bombo en los fuertes y caja en los débiles, como una banda de pueblo.',
      pistas: { bombo: 'X. .. x. ..', caja: '.. x. .. x.', rasgueoAbajo: 'x. .. x. ..' } },
  ]);

  // ======================= JOTA (3/4 vivo) =======================
  const jota = E('jota', 3, 2, [
    { id: 'rasgueo', nombre: 'Rasgueo de jota', nivel: 1, uso: 'estudio', acentos: [1],
      descripcion: 'Abajo en cada tiempo y arriba en cada «y».',
      pistas: { rasgueoAbajo: 'X. x. x.', rasgueoArriba: '.o .o .o' } },
    { id: 'voz', nombre: 'Jota para la voz', nivel: 2, uso: 'cante', acentos: [1],
      descripcion: 'Bordón en el 1 y apagados en el 2 y el 3.',
      pistas: { bordon: 'X. .. ..', rasgueoApagado: '.. x. x.' } },
    { id: 'banda', nombre: 'Jota con pandereta', nivel: 2, uso: 'baile', acentos: [1],
      descripcion: 'Pandereta en cada corchea con el 1 marcado y bombo en el 1.',
      pistas: { bombo: 'X. .. ..', pandero: 'Xo xo xo' } },
  ]);

  const FlamencoMarcajes = {
    balada, folk, vals, seisOcho, pop, rumba, bossa, shuffle,
    docePorOcho, zamba, chacarera, trova, milonga, chanson, pisoton, country, medioTiempo, offbeat, habanera,
    marcha, cueca, pasodoble, jota,
  };

  Object.defineProperty(FlamencoMarcajes, 'info', {
    enumerable: false,
    value: {
      balada:      { nombre: 'Balada',          estado: 'listo', cuenta: 4, bpm: { min: 50,  max: 100, defecto: 72 },
                     nota: 'La canción lenta de guitarra y voz. Pulso: la negra.' },
      folk:        { nombre: 'Folk',            estado: 'listo', cuenta: 4, bpm: { min: 80,  max: 160, defecto: 108 },
                     nota: 'Guitarra y voz del folk de los sesenta a hoy: bajos alternos y rasgueo continuo.' },
      vals:        { nombre: 'Vals',            estado: 'listo', cuenta: 3, bpm: { min: 80,  max: 220, defecto: 138 },
                     nota: 'En tres: de la chanson y el vals criollo a la canción de autor en castellano.' },
      seisOcho:    { nombre: '6/8',             estado: 'listo', cuenta: 6, bpm: { min: 30,  max: 80,  defecto: 48 }, pulsosPorTiempo: 3, tiempo: 'negra con puntillo',
                     nota: 'Seis corcheas que se sienten en dos (1 y 4). Los bpm cuentan negras con puntillo, como en cualquier metrónomo.' },
      pop:         { nombre: 'Pop acústico',    estado: 'listo', cuenta: 4, bpm: { min: 70,  max: 140, defecto: 96 },
                     nota: 'El pop-rock de guitarra acústica: el acento del compás cae en el 2 y el 4.' },
      rumba:       { nombre: 'Rumba de autor',  estado: 'listo', cuenta: 4, bpm: { min: 42,  max: 80,  defecto: 58 }, pulsosPorTiempo: 2, tiempo: 'blanca',
                     nota: 'La rumba de guitarra de la canción española. Como en el flamenco, los bpm cuentan blancas (dos por compás).' },
      bossa:       { nombre: 'Bossa nova',      estado: 'listo', cuenta: 8, bpm: { min: 90,  max: 170, defecto: 130 },
                     nota: 'La rejilla son dos compases de 4/4 (se cuenta hasta 8): la clave de bossa dura los dos. Los bpm cuentan negras.' },
      shuffle:     { nombre: 'Shuffle y blues', estado: 'listo', cuenta: 4, bpm: { min: 60,  max: 160, defecto: 96 },
                     nota: 'Cada tiempo partido en largo-corto (tresillo): el balanceo del blues y del rock de autor.' },
      docePorOcho: { nombre: 'Balada 12/8',     estado: 'listo', grupo: 'mas', cuenta: 4, bpm: { min: 40, max: 90, defecto: 58 }, tiempo: 'negra con puntillo',
                     nota: 'Cuatro pulsos lentos partidos en tres: la balada de los cincuenta y muchos himnos de autor.' },
      zamba:       { nombre: 'Zamba',           estado: 'listo', grupo: 'mas', cuenta: 6, bpm: { min: 38,  max: 70,  defecto: 52 }, pulsosPorTiempo: 3, tiempo: 'negra con puntillo',
                     nota: 'Del folclore argentino a la nueva canción. 6/8 lento; los bpm cuentan negras con puntillo.' },
      chacarera:   { nombre: 'Chacarera',       estado: 'listo', grupo: 'mas', cuenta: 6, bpm: { min: 55,  max: 95,  defecto: 74 }, pulsosPorTiempo: 3, tiempo: 'negra con puntillo',
                     nota: '6/8 vivo del folclore argentino. Los bpm cuentan negras con puntillo.' },
      trova:       { nombre: 'Trova y bolero',  estado: 'listo', grupo: 'mas', cuenta: 4, bpm: { min: 60,  max: 120, defecto: 84 },
                     nota: 'La guitarra de la trova cubana y el bolero lento.' },
      milonga:     { nombre: 'Milonga',         estado: 'listo', grupo: 'mas', cuenta: 2, bpm: { min: 50,  max: 120, defecto: 80 },
                     nota: 'La milonga del Río de la Plata en 2/4, con su 3+3+2 en semicorcheas. Los bpm cuentan negras.' },
      chanson:     { nombre: 'Chanson',         estado: 'listo', grupo: 'mas', cuenta: 4, bpm: { min: 90,  max: 220, defecto: 150 },
                     nota: 'La canción francesa de guitarra: bajo y acorde apagado (la «pompe»).' },
      pisoton:     { nombre: 'Folk de pisotón', estado: 'listo', grupo: 'mas', cuenta: 4, bpm: { min: 90,  max: 170, defecto: 122 },
                     nota: 'El folk de hoy, de corro: pie, palmas y pandereta.' },
      country:     { nombre: 'Country y Travis', estado: 'listo', grupo: 'mas', cuenta: 4, bpm: { min: 80, max: 220, defecto: 140 },
                     nota: 'Bajos alternos con el pulgar: del bum-chica al punteo Travis.' },
      medioTiempo: { nombre: 'Medio tiempo',    estado: 'listo', grupo: 'mas', cuenta: 4, bpm: { min: 60,  max: 110, defecto: 80 },
                     nota: 'El pop de autor actual: la caja cae en el 3 y el compás parece ir a la mitad.' },
      offbeat:     { nombre: 'Contratiempo (reggae)', estado: 'listo', grupo: 'mas', cuenta: 4, bpm: { min: 65, max: 180, defecto: 120 },
                     nota: 'El acorde en el «y»: del reggae al mestizaje.' },
      habanera:    { nombre: 'Habanera',        estado: 'listo', grupo: 'raros', cuenta: 2, bpm: { min: 55,  max: 110, defecto: 76 },
                     nota: 'El vaivén de ida y vuelta entre Cuba y Cádiz, en 2/4.' },
      marcha:      { nombre: 'Marcha y protesta', estado: 'listo', grupo: 'raros', cuenta: 4, bpm: { min: 80, max: 132, defecto: 108 },
                     nota: 'La canción de lucha y los himnos: firme y al paso.' },
      cueca:       { nombre: 'Cueca',           estado: 'listo', grupo: 'raros', cuenta: 6, bpm: { min: 55,  max: 95,  defecto: 72 }, pulsosPorTiempo: 3, tiempo: 'negra con puntillo',
                     nota: 'La cueca chilena de la nueva canción. 6/8; los bpm cuentan negras con puntillo.' },
      pasodoble:   { nombre: 'Pasodoble y copla', estado: 'listo', grupo: 'raros', cuenta: 4, bpm: { min: 90, max: 130, defecto: 112 },
                     nota: 'El «chunda» de la copla y el pasodoble, en dos compases de 2/4.' },
      jota:        { nombre: 'Jota',            estado: 'listo', grupo: 'raros', cuenta: 3, bpm: { min: 140, max: 240, defecto: 180 },
                     nota: 'La jota en tres, viva, de la canción de autor aragonesa.' },
    },
  });

  // Pulsos de la rejilla por cada tiempo del metrónomo (ver arriba) y nombre de esa figura
  Object.defineProperty(FlamencoMarcajes, 'pulsosPorTiempo', { enumerable: false,
    value: e => { const i = FlamencoMarcajes.info[e]; return (i && i.pulsosPorTiempo) || 1; } });
  Object.defineProperty(FlamencoMarcajes, 'figuraTiempo', { enumerable: false,
    value: e => { const i = FlamencoMarcajes.info[e]; return (i && i.tiempo) || 'negra'; } });

  // ---------- Marcajes generados para todos los estilos ----------
  // A partir de los acentos de cada estilo: pulso simple (aro), solo cajón, solo golpes en la tapa.
  (function () {
    const contra = sub => sub === 2 ? 1 : sub === 3 ? 2 : 2;     // paso del «y» dentro del tiempo (en tresillo, el último)
    Object.keys(FlamencoMarcajes).forEach(estilo => {
      const lista = FlamencoMarcajes[estilo];
      const ref = lista.find(m => m.uso === 'estudio') || lista[0];
      const n = ref.pulsosPorCompas, sub = ref.subdivision, largo = n * sub;
      const acentos = ref.acentos.slice();
      const esAcento = i => acentos.includes(i + 1);
      const vacia = () => new Array(largo).fill(0);
      const base = { pulsosPorCompas: n, subdivision: sub, acentos, uso: 'estudio' };
      const nombre = (FlamencoMarcajes.info[estilo] || {}).nombre || estilo;
      const contraTiempoFuerte = n === 4 && !acentos.includes(1);
      const nuevos = [];
      // 1) Pulso simple: un clic de aro en cada tiempo, el 1 más fuerte (el metrónomo de siempre)
      {
        const a = vacia();
        for (let i = 0; i < n; i++) a[i * sub] = i === 0 ? 1 : 0.55;
        nuevos.push({ id: estilo + '-clic', nombre: 'Clic: solo el pulso', nivel: 1,
          descripcion: 'Un golpe de aro en cada tiempo con el 1 más fuerte: el metrónomo de toda la vida, con el compás de ' + nombre + '.',
          pistas: { aro: a } });
      }
      // 2) Solo cajón
      {
        const ba = vacia(), ag = vacia();
        for (let i = 0; i < n; i++) {
          if (contraTiempoFuerte) { if (esAcento(i)) ag[i * sub] = 1; else ba[i * sub] = i === 0 ? 1 : 0.7; }
          else if (i === 0 || esAcento(i)) ba[i * sub] = i === 0 ? 1 : 0.7; else ag[i * sub] = 0.55;
          if (sub >= 2 && esAcento((i + 1) % n)) ag[i * sub + contra(sub)] = Math.max(ag[i * sub + contra(sub)], 0.4);
        }
        nuevos.push({ id: estilo + '-solo-cajon', nombre: 'Solo cajón', nivel: 1,
          descripcion: contraTiempoFuerte ? 'Solo cajón: grave en el 1 y el 3 y agudo fuerte en el 2 y el 4.'
            : 'Solo cajón: grave en los acentos de ' + nombre + ', agudo en los demás tiempos y un agudo suave antes de cada acento.',
          pistas: { cajonBajo: ba, cajonAgudo: ag } });
      }
      // 3) Solo golpes en la tapa de la guitarra
      {
        const t = vacia();
        for (let i = 0; i < n; i++) t[i * sub] = i === 0 ? 1 : esAcento(i) ? 0.7 : 0.4;
        nuevos.push({ id: estilo + '-solo-tapa', nombre: 'Golpes en la tapa', nivel: 1,
          descripcion: 'Solo golpes con los nudillos en la tapa de la guitarra: fuertes en los acentos y suaves en el resto.',
          pistas: { nudillo: t } });
      }
      nuevos.forEach(d => lista.push(Object.assign({}, base, d)));
    });
  })();

  // ---------- Compás en silencio (para secuencias) ----------
  (function () {
    Object.keys(FlamencoMarcajes).forEach(estilo => {
      const lista = FlamencoMarcajes[estilo];
      const ref = lista.find(m => m.uso === 'estudio') || lista[0];
      if (!ref) return;
      lista.push({ id: estilo + '-silencio', nombre: 'Compás en silencio', nivel: 2, uso: 'estudio', soloSecuencia: true,
        descripcion: 'No suena nada: el compás lo llevas tú. Se usa en secuencias, entre compases que sí suenan.',
        pulsosPorCompas: ref.pulsosPorCompas, subdivision: ref.subdivision, acentos: ref.acentos.slice(),
        pistas: { aro: new Array(ref.pulsosPorCompas * ref.subdivision).fill(0) } });
    });
  })();

  // Esta web no lleva jaleos ni voces: el jaleador nunca dice nada (el motor lo sigue llamando).
  function crearJaleador() { const f = () => null; f.reiniciar = () => {}; return f; }
  Object.defineProperty(FlamencoMarcajes, 'crearJaleador', { enumerable: false, value: crearJaleador });

  // ---------- Marcajes complejos (22-dic, pedido de Lito): 4 más en cada estilo que tenía 4 o menos ----------
  // Aquí solo van los golpes; nombres, descripciones y traducciones están en musica-comun/v1/metronomo/complejos.js.
  if (global.MusicaComplejos) global.MusicaComplejos.poner(FlamencoMarcajes, {
    bossa: [
      ['cruzado',   { aro: 'X. .x .. x. .. x. .x ..', shaker: '.o o. oo .o oo .o o. oo' }],
      ['tresvoces', { bordon: 'X. .. .x .. x. .. .x ..', rasgueoApagado: 'x. .x .. x. .. x. .x ..', shaker: 'xo xo xo xo xo xo xo xo' }],
      ['contra',    { rasgueoApagado: '.x .. .x .x .. .x .x .o', bordon: 'X. .. .. .. x. .. .. ..', shaker: '.o .o .o .o .o .o .o .o' }],
      ['redoble',   { bombo: 'X. .. .x .. X. .. .x ..', aro: 'x. .x .. x. .. x. xx xx', charles: 'xo xo xo xo xo xo .. ..' }],
    ],
    docePorOcho: [
      ['tresdos',   { bordon: 'X.. x.. x.. x..', rasgueoApagado: 'X.x .x. x.x .x.' }],
      ['relleno',   { bombo: 'X.. ..o x.. ..o', caja: '.oo xoo .oo xoo', charles: 'x.x x.x x.x x.x' }],
      ['tresvoces', { bordon: 'X.. ..x x.. ...', rasgueoArriba: '.xo .xo .xo .xo', aro: '... x.. ... x..' }],
      ['redoble',   { bombo: 'X.. ..o x.. ...', caja: '... x.. ... xxx', charles: 'xoo xoo xoo x..' }],
    ],
    zamba: [
      ['tresdos',   { bombo: 'X. .. x. .. x. ..', rasgueoAbajo: 'X. .. .. x. .. ..' }],
      ['dobles',    { bombo: 'Xo .. .. .. xo xo', aro: '.. xo xo xo .. ..' }],
      ['relleno',   { bombo: 'X. .. .. .. x. x.', aro: '.o xo xo Xo .o .o', rasgueoArriba: '.. .. x. .. .. x.' }],
      ['tresvoces', { bordon: 'X. .. .. .. x. ..', rasgueoApagado: '.. x. x. x. .. x.', bombo: 'x. .. .. .. .. x.' }],
    ],
    chacarera: [
      ['tresdos',  { bombo: 'X. .. x. .. x. ..', rasgueoAbajo: 'X. .. .. x. .. ..' }],
      ['relleno',  { bombo: 'X. .. x. x. .. x.', aro: '.o xo .o .o xo .o', rasgueoAbajo: 'x. .. .. x. .. ..' }],
      ['completo', { bombo: 'X. .. x. x. .. x.', aro: '.o x. .o .o x. .o', rasgueoAbajo: 'X. .. .. x. .. ..', rasgueoArriba: '.. .x .. .. .x ..', palmaClara: '.. x. x. .. x. x.' }],
      ['redoble',  { bombo: 'X. .. x. X. .. ..', aro: '.. x. .. xx xx xx', rasgueoAbajo: 'x. .. .. x. .. ..' }],
    ],
    trova: [
      ['cruzado',   { bordon: 'X... ..x. x... ..x.', rasgueoArriba: '..xo x..o ..xo x..o' }],
      ['dobles',    { bordon: 'Xo.. .... xo.. ....', rasgueoApagado: '.... xo.. .... xo..', shaker: '..o. ..o. ..o. ..o.' }],
      ['cambiados', { rasgueoAbajo: 'X..x ..x. .x.. x.x.', bombo: 'x... .... x... ....', shaker: 'o.o. o.o. o.o. o.o.' }],
      ['relleno',   { bombo: 'X... ..x. x... ....', aro: '.... x... .... x...', shaker: 'xooo xooo xooo xooo', nudillo: '..oo .o.o ..oo .o.o' }],
    ],
    milonga: [
      ['cruzado',   { bordon: 'X..x ..x.', rasgueoArriba: '.oo. xo.o' }],
      ['tresvoces', { bordon: 'X..x ..x.', nudillo: 'o.o. o.o.', rasgueoApagado: '.... x..x' }],
      ['relleno',   { cajonBajo: 'X..x ..x.', cajonAgudo: '.oo. xo.o', shaker: 'o.o. o.o.' }],
      ['redoble',   { cajonBajo: 'X..x ....', cajonAgudo: '.... xxxx', bordon: 'x..x ..x.' }],
    ],
    chanson: [
      ['cruzado',   { escobilla: 'X. xo x. xo', rasgueoArriba: '.x .. .x ..' }],
      ['cambiados', { rasgueoApagado: 'X. .x .. X.', escobilla: 'o. o. o. o.', bordon: 'x. .. x. ..' }],
      ['contra',    { rasgueoArriba: '.x .o .x .X', bordon: 'X. .. .. ..', escobilla: '.o .o .o .o' }],
      ['remate',    { rasgueoApagado: 'xo X. X. ..', rasgueoArriba: '.. .x .. ..', bordon: 'x. .. X. ..' }],
    ],
    pisoton: [
      ['cruzado',  { bombo: 'X... X... X... X...', pandero: '.oxo .oxo .oxo .oxo' }],
      ['relleno',  { bombo: 'X... X... X... X...', palmaClara: '.... X... .... X...', pandero: 'xoxo xoxo xoxo xoxo' }],
      ['remate',   { bombo: 'X... X... X... ....', palmaClara: '..x. X.xx X... ....', pandero: 'x.x. x.xx x... ....' }],
      ['redoble',  { bombo: 'X... X... X... X...', palmaClara: '.... X... .... Xxxx', pandero: 'o.x. o.x. o.x. xxxx' }],
    ],
    country: [
      ['cruzado',   { bordon: 'X. .. x. ..', bordonAlto: '.. x. .. x.', rasgueoArriba: '.o .o .o .o' }],
      ['cambiados', { rasgueoAbajo: 'X. .x .. X.', bordon: 'x. .. x. ..', escobilla: 'o. o. o. o.' }],
      ['relleno',   { escobilla: 'xooo Xoxo xooo Xoxo', bombo: 'X... .... X... ....', bordonAlto: '.... .... x... ....' }],
      ['redoble',   { bordon: 'X... .... x... ....', caja: '.... x... .... xxxx', escobilla: 'x.oo x.oo x.oo ....' }],
    ],
    medioTiempo: [
      ['relleno',   { bombo: 'X... ...x ..x. ....', caja: '..o. .o.o X..o .oo.', charles: 'x.x. x.x. x.x. x.x.' }],
      ['cambiados', { charles: 'X..x ..x. .x.. x.x.', bombo: 'X... .... ..x. ....', caja: '.... .... X... ....' }],
      ['tresvoces', { bordon: 'X..x .... ..x. ....', chasquido: '.... .... X... ....', shaker: 'x.oo x.oo x.oo x.oo' }],
      ['redoble',   { bombo: 'X... .... ..x. ....', caja: '.... .... X... xxxx', charles: 'x.x. x.x. x.x. ....', rasgueoAbajo: 'x... .... .... ....' }],
    ],
    offbeat: [
      ['cruzado',  { rasgueoApagado: '.x .x .x .x', bordon: 'X. o. x. o.' }],
      ['completo', { bombo: '.... .... X... ....', aro: '.... .... X... ...o', charles: 'x.oo x.oo x.oo x.oo', rasgueoApagado: '..x. ..x. ..x. ..xo', bordon: 'X..x ..x. .... x...' }],
      ['remate',   { rasgueoApagado: '..x. ..xx X... ....', caja: '.... x.xx X... ....', bombo: 'X... x... X... ....' }],
      ['redoble',  { bombo: 'X... x... X... x...', rasgueoApagado: '..x. ..x. ..x. ....', caja: '.... x... .... xxxx' }],
    ],
    habanera: [
      ['cruzado',   { cajonBajo: 'X..x x...', cajonAgudo: '.oo. .oxo' }],
      ['tresvoces', { bordon: 'X..x x.x.', escobilla: 'o.o. o.o.', rasgueoArriba: '..x. .x.x' }],
      ['relleno',   { bombo: 'X..x x.x.', escobilla: 'xooo xooo', cajonAgudo: '.o.. .o.o' }],
      ['redoble',   { bombo: 'X..x x...', caja: '..o. xxxx', rasgueoAbajo: 'x... x...' }],
    ],
    marcha: [
      ['cruzado', { bombo: 'X... ...x X... ....', caja: '..oo x.o. ..oo x.oo' }],
      ['dobles',  { bombo: 'Xo.. .... Xo.. ....', caja: '.... xo.. .... xo..', rasgueoAbajo: 'x... x... x... x...' }],
      ['remate',  { caja: 'x.xx x.xx X... ....', bombo: 'X... x... X... ....', rasgueoAbajo: 'x... x... x... ....' }],
      ['redoble', { bombo: 'X... .... X... ....', caja: '.... x.oo .... Xxxx', rasgueoAbajo: 'x... x... x... x...' }],
    ],
    cueca: [
      ['tresdos',  { pandero: 'X. .. x. .. x. ..', bombo: 'X. .. .. x. .. ..' }],
      ['relleno',  { bombo: 'X. .. .. .. x. ..', pandero: 'xo oo xo xo oo xo', palmaClara: '.. .. .. X. .. ..' }],
      ['completo', { bombo: 'X. .. .. .. x. ..', pandero: 'xo o. xo xo o. xo', palmaClara: '.. .. x. X. .. x.', rasgueoAbajo: 'X. .. x. x. .. ..', rasgueoApagado: '.. x. .. .. x. x.' }],
      ['remate',   { palmaClara: 'x. xx x. X. .. ..', bombo: 'X. .. x. X. .. ..', pandero: 'xo xo xx X. .. ..' }],
    ],
    pasodoble: [
      ['cruzado', { bombo: 'X... .... x... ..x.', caja: '..oo x.oo ..oo x..o' }],
      ['dobles',  { bombo: 'Xo.. .... xo.. ....', caja: '.... xo.. .... xo..', bordon: 'x... .... x... ....' }],
      ['remate',  { caja: 'x.xx x.xx X... ....', bombo: 'X... x... X... ....', rasgueoAbajo: 'x... .... X... ....' }],
      ['redoble', { bombo: 'X... .... x... ....', caja: '.... x.xx .... Xxxx', rasgueoAbajo: 'x... .... x... ....' }],
    ],
    jota: [
      ['cruzado', { bordon: 'X. .x ..', pandero: '.o x. xo' }],
      ['tresdos', { rasgueoAbajo: 'X. .x ..', pandero: 'x. x. x.' }],
      ['relleno', { bombo: 'X... .... ....', pandero: 'xooo xoxo xoxo', rasgueoApagado: '.... x... x...' }],
      ['redoble', { bombo: 'X... .... ....', pandero: 'X... x.x. xxxx', rasgueoAbajo: 'x... .... ....' }],
    ],
  });

  global.FlamencoMarcajes = FlamencoMarcajes;
})(typeof window !== 'undefined' ? window : globalThis);
