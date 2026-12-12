/*
 * sonidos.js — Sonidos del metrónomo de canción de autor, sintetizados con Web Audio (sin dependencias).
 * (Mismo motor que el metrónomo flamenco; el objeto global se sigue llamando FlamencoSonidos.)
 *
 * Uso:
 *   const ctx = new AudioContext();
 *   FlamencoSonidos.init(ctx);                 // o init(ctx, nodoDestino)
 *   FlamencoSonidos.play('palmaClara', ctx.currentTime + 0.1, { vel: 1 });
 *
 * Nombres: ver FlamencoSonidos.CATALOGO (id, nombre, familia). Para añadir un instrumento:
 *   1) su función de síntesis aquí (y en SINTES), 2) su volumen en «volumenes», 3) una línea en CATALOGO.
 *   El resto de la web (filas del compás, editor, «Tus sonidos») lo lee del catálogo.
 *
 * Cualquier sonido puede sustituirse por una grabación real:
 *   await FlamencoSonidos.cargarMuestra('palmaClara', 'audio/palma.wav');
 *   (varias tomas: cargarMuestra('jaleo', ['ole1.mp3','ole2.mp3']) y se elige una al azar)
 *   Grabaciones hechas en el navegador: ponerGrabaciones('jaleo', [{pcm, sr, texto}])
 *
 * Jaleos: sin grabaciones no suenan (la voz del sistema solo con vozSintetica = true
 * o play('jaleo', t, {voz: true, texto}) para avisos hablados).
 *
 * Opciones de play: { vel: 0..1, humano: 0..1 (variación natural, por defecto 0.5) }
 * Volumen por instrumento: FlamencoSonidos.setVolumen('palmaClara', 0.8)
 */
(function (global) {
  'use strict';

  let ctx = null;
  let salida = null;
  let ruido = null;            // buffer de ruido blanco reutilizable
  const buses = {};            // un GainNode por instrumento
  const muestras = {};         // nombre -> [AudioBuffer]
  const volumenes = {
    nudillo: 0.9, cajonBajo: 0.85, cajonAgudo: 0.8,
    palmaSorda: 0.9, palmaClara: 0.8, jaleo: 0.9,
    chasquido: 0.85, bombo: 0.95, caja: 0.7, aro: 0.75, escobilla: 0.8, charles: 0.55,
    shaker: 0.6, pandero: 0.6, bordon: 0.8, bordonAlto: 0.75,
    rasgueoAbajo: 0.7, rasgueoArriba: 0.6, rasgueoApagado: 0.8,
  };

  // Instrumentos que se ven en la web, en orden (familia: para agrupar y filtrar).
  // largo: duración de un golpe en segundos (las grabaciones propias se igualan a esto).
  const CATALOGO = [
    { id: 'rasgueoAbajo',   nombre: 'Rasgueo ↓',        familia: 'guitarra',  largo: 0.45 },
    { id: 'rasgueoArriba',  nombre: 'Rasgueo ↑',        familia: 'guitarra',  largo: 0.35 },
    { id: 'rasgueoApagado', nombre: 'Rasgueo apagado',  familia: 'guitarra',  largo: 0.08 },
    { id: 'bordon',         nombre: 'Bordón',           familia: 'guitarra',  largo: 0.5 },
    { id: 'bordonAlto',     nombre: 'Bordón alterno',   familia: 'guitarra',  largo: 0.5 },
    { id: 'nudillo',        nombre: 'Golpe en la tapa', familia: 'guitarra',  largo: 0.1 },
    { id: 'bombo',          nombre: 'Bombo',            familia: 'bateria',   largo: 0.4 },
    { id: 'caja',           nombre: 'Caja',             familia: 'bateria',   largo: 0.2 },
    { id: 'aro',            nombre: 'Aro',              familia: 'bateria',   largo: 0.06 },
    { id: 'escobilla',      nombre: 'Escobillas',       familia: 'bateria',   largo: 0.18 },
    { id: 'charles',        nombre: 'Charles',          familia: 'bateria',   largo: 0.08 },
    { id: 'cajonBajo',      nombre: 'Cajón grave',      familia: 'cajon',     largo: 0.3 },
    { id: 'cajonAgudo',     nombre: 'Cajón agudo',      familia: 'cajon',     largo: 0.2 },
    { id: 'shaker',         nombre: 'Shaker',           familia: 'mano',      largo: 0.1 },
    { id: 'pandero',        nombre: 'Pandereta',        familia: 'mano',      largo: 0.2 },
    { id: 'palmaClara',     nombre: 'Palmas',           familia: 'mano',      largo: 0.18 },
    { id: 'chasquido',      nombre: 'Chasquidos',       familia: 'mano',      largo: 0.08 },
  ];

  const NOMBRES = Object.keys(volumenes);

  // ---------- utilidades ----------
  function azar(amp) { return (Math.random() * 2 - 1) * amp; }

  function crearRuido() {
    const len = Math.floor(ctx.sampleRate * 1.0);
    const b = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = b.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    return b;
  }

  function fuenteRuido(t, dur) {
    const s = ctx.createBufferSource();
    s.buffer = ruido;
    // empezar en un punto aleatorio para que cada golpe sea distinto
    s.start(t, Math.random() * 0.8, dur + 0.05);
    return s;
  }

  function envolvente(t, pico, ataque, caida) {
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(pico, t + ataque);
    g.gain.exponentialRampToValueAtTime(0.0001, t + ataque + caida);
    return g;
  }

  function filtro(tipo, freq, q) {
    const f = ctx.createBiquadFilter();
    f.type = tipo;
    f.frequency.value = freq;
    if (q !== undefined) f.Q.value = q;
    return f;
  }

  // ---------- síntesis de cada instrumento ----------

  // Nudillos sobre madera: golpe seco con dos resonancias de la tabla.
  function nudillo(t, vel, h, dest) {
    const modos = [[620, 0.09], [1480, 0.05], [2900, 0.025]];
    const base = 1 + azar(0.06 * h);
    modos.forEach(([f, dec], i) => {
      const o = ctx.createOscillator();
      o.type = 'sine';
      o.frequency.setValueAtTime(f * base * 1.15, t);
      o.frequency.exponentialRampToValueAtTime(f * base, t + 0.01);
      const g = envolvente(t, vel * [0.7, 0.35, 0.15][i], 0.001, dec);
      o.connect(g).connect(dest);
      o.start(t); o.stop(t + dec + 0.05);
    });
    // chasquido del contacto
    const n = fuenteRuido(t, 0.02);
    const bp = filtro('bandpass', 3200 * base, 1.2);
    const g = envolvente(t, vel * 0.5, 0.0005, 0.012);
    n.connect(bp).connect(g).connect(dest);
  }

  // Cajón, golpe grave (centro de la tapa).
  function cajonBajo(t, vel, h, dest) {
    const base = 1 + azar(0.04 * h);
    const o = ctx.createOscillator();
    o.type = 'sine';
    o.frequency.setValueAtTime(130 * base, t);
    o.frequency.exponentialRampToValueAtTime(58 * base, t + 0.08);
    const g = envolvente(t, vel * 1.0, 0.002, 0.32);
    o.connect(g).connect(dest);
    o.start(t); o.stop(t + 0.4);
    // cuerpo de madera
    const o2 = ctx.createOscillator();
    o2.type = 'triangle';
    o2.frequency.setValueAtTime(210 * base, t);
    const g2 = envolvente(t, vel * 0.25, 0.001, 0.06);
    o2.connect(g2).connect(dest);
    o2.start(t); o2.stop(t + 0.1);
    // golpe de la mano
    const n = fuenteRuido(t, 0.05);
    const lp = filtro('lowpass', 900, 0.7);
    const gn = envolvente(t, vel * 0.35, 0.001, 0.035);
    n.connect(lp).connect(gn).connect(dest);
    // un poco de bordón (cuerdas internas), muy suave
    const nb = fuenteRuido(t, 0.15);
    const hp = filtro('bandpass', 2500, 0.8);
    const gb = envolvente(t + 0.004, vel * 0.06, 0.002, 0.12);
    nb.connect(hp).connect(gb).connect(dest);
  }

  // Cajón, golpe agudo (borde / esquina): chasquido con bordón.
  function cajonAgudo(t, vel, h, dest) {
    const base = 1 + azar(0.05 * h);
    const o = ctx.createOscillator();
    o.type = 'triangle';
    o.frequency.setValueAtTime(360 * base, t);
    o.frequency.exponentialRampToValueAtTime(240 * base, t + 0.03);
    const g = envolvente(t, vel * 0.45, 0.001, 0.05);
    o.connect(g).connect(dest);
    o.start(t); o.stop(t + 0.1);
    const n = fuenteRuido(t, 0.25);
    const bp = filtro('bandpass', 1900 * base, 0.9);
    const gn = envolvente(t, vel * 0.9, 0.001, 0.06);
    n.connect(bp).connect(gn).connect(dest);
    // bordón: ruido agudo que vibra un poco más
    const hp = filtro('highpass', 3500);
    const gb = envolvente(t + 0.003, vel * 0.3, 0.002, 0.16);
    n.connect(hp).connect(gb).connect(dest);
  }

  // Palma clara (abierta, aguda): varias microrrafagas, como una palmada real.
  function palmaClara(t, vel, h, dest) {
    const centro = 1500 * (1 + azar(0.12 * h));
    const bp = filtro('bandpass', centro, 1.4);
    const hp = filtro('highpass', 500);
    const refuerzo = ctx.createGain();
    refuerzo.gain.value = 3.5;   // el filtro estrecho se come mucha energía
    bp.connect(hp).connect(refuerzo).connect(dest);
    const rafagas = [0, 0.007 + azar(0.002 * h), 0.015 + azar(0.003 * h)];
    rafagas.forEach((dt, i) => {
      const n = fuenteRuido(t + dt, 0.02);
      const g = envolvente(t + dt, vel * [0.6, 0.75, 1.0][i], 0.0008, 0.008);
      n.connect(g).connect(bp);
    });
    // cola
    const n = fuenteRuido(t + 0.017, 0.15);
    const g = envolvente(t + 0.017, vel * 0.8, 0.001, 0.09 + azar(0.015 * h));
    n.connect(g).connect(bp);
  }

  // Palma sorda (manos huecas): golpe grave y apagado.
  function palmaSorda(t, vel, h, dest) {
    const base = 1 + azar(0.1 * h);
    const lp = filtro('lowpass', 750 * base, 1.0);
    const bp = filtro('peaking', 380 * base, 2);
    bp.gain.value = 8;
    lp.connect(bp).connect(dest);
    const n = fuenteRuido(t, 0.08);
    const g = envolvente(t, vel * 3.0, 0.0015, 0.05);
    n.connect(g).connect(lp);
    const o = ctx.createOscillator();
    o.type = 'sine';
    o.frequency.setValueAtTime(170 * base, t);
    o.frequency.exponentialRampToValueAtTime(110 * base, t + 0.04);
    const go = envolvente(t, vel * 0.35, 0.001, 0.05);
    o.connect(go).connect(dest);
    o.start(t); o.stop(t + 0.1);
  }

  // Jaleos: voz del navegador (speechSynthesis) en español. Suena algo robótica:
  // para voces reales, cargar grabaciones con cargarMuestra('jaleo', [...]).
  const JALEOS = ['¡Olé!', '¡Eso es!', '¡Vamos!', '¡Arsa!', '¡Toma que toma!',
                  '¡Ay!', '¡Agua!', '¡Así se canta!', '¡Venga!', '¡Óle tu mare!'];
  let vozES = null;
  function buscarVoz() {
    if (!('speechSynthesis' in global)) return;
    const voces = global.speechSynthesis.getVoices();
    vozES = voces.find(v => /^es[-_]ES/i.test(v.lang)) ||
            voces.find(v => /^es/i.test(v.lang)) || null;
  }
  // Solo se usa si se pide expresamente ({voz: true}) o si API.vozSintetica es true:
  // por defecto los jaleos suenan únicamente con grabaciones reales.
  function jaleo(t, vel, h, dest, opciones) {
    if (!('speechSynthesis' in global)) return;
    if (!(opciones && opciones.voz) && !API.vozSintetica) return;
    const texto = (opciones && opciones.texto) ||
                  JALEOS[Math.floor(Math.random() * JALEOS.length)];
    const espera = Math.max(0, (t - ctx.currentTime) * 1000);
    setTimeout(() => {
      if (!vozES) buscarVoz();
      const u = new SpeechSynthesisUtterance(texto);
      u.lang = 'es-ES';
      if (vozES) u.voice = vozES;
      u.rate = 1.15 + azar(0.1 * h);
      u.pitch = 0.9 + Math.random() * 0.5;
      u.volume = Math.min(1, vel * volumenes.jaleo);
      global.speechSynthesis.speak(u);
    }, espera);
  }

  // ---------- Percusión de canción de autor ----------

  // Bombo: caída de tono grave y un golpecito del parche.
  function bombo(t, vel, h, dest) {
    const base = 1 + azar(0.03 * h);
    const o = ctx.createOscillator();
    o.type = 'sine';
    o.frequency.setValueAtTime(125 * base, t);
    o.frequency.exponentialRampToValueAtTime(46 * base, t + 0.09);
    const g = envolvente(t, vel * 1.1, 0.002, 0.38);
    o.connect(g).connect(dest);
    o.start(t); o.stop(t + 0.45);
    const n = fuenteRuido(t, 0.02);
    const lp = filtro('lowpass', 2600, 0.8);
    const gn = envolvente(t, vel * 0.35, 0.0005, 0.012);
    n.connect(lp).connect(gn).connect(dest);
  }

  // Caja con baqueta: parche (tono) y bordones (ruido).
  function caja(t, vel, h, dest) {
    const base = 1 + azar(0.04 * h);
    const o = ctx.createOscillator();
    o.type = 'triangle';
    o.frequency.setValueAtTime(230 * base, t);
    o.frequency.exponentialRampToValueAtTime(175 * base, t + 0.04);
    const g = envolvente(t, vel * 0.55, 0.001, 0.09);
    o.connect(g).connect(dest);
    o.start(t); o.stop(t + 0.15);
    const n = fuenteRuido(t, 0.22);
    const hp = filtro('highpass', 1400);
    const bp = filtro('peaking', 4200, 1); bp.gain.value = 5;
    const gn = envolvente(t, vel * 0.8, 0.001, 0.15 + azar(0.02 * h));
    n.connect(hp).connect(bp).connect(gn).connect(dest);
  }

  // Aro (golpe cruzado en el aro de la caja): clic de madera, típico de baladas y bossa.
  function aro(t, vel, h, dest) {
    const base = 1 + azar(0.04 * h);
    [[1750, 0.035, 1.6], [820, 0.045, 1.2]].forEach(([f, dec, a]) => {
      const o = ctx.createOscillator();
      o.type = 'square';
      o.frequency.setValueAtTime(f * base, t);
      const bp = filtro('bandpass', f * base, 6);
      const g = envolvente(t, vel * a, 0.0005, dec);
      o.connect(bp).connect(g).connect(dest);
      o.start(t); o.stop(t + dec + 0.03);
    });
    const n = fuenteRuido(t, 0.03);
    const bp = filtro('bandpass', 2600, 1.5);
    const g = envolvente(t, vel * 1.8, 0.0005, 0.018);
    n.connect(bp).connect(g).connect(dest);
  }

  // Escobillas sobre la caja: un roce suave con algo de cola.
  function escobilla(t, vel, h, dest) {
    const n = fuenteRuido(t, 0.25);
    const bp = filtro('bandpass', 3000 * (1 + azar(0.1 * h)), 0.7);
    const hp = filtro('highpass', 900);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vel * 1.1, t + 0.006);
    g.gain.exponentialRampToValueAtTime(vel * 0.25, t + 0.05);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.2);
    n.connect(hp).connect(bp).connect(g).connect(dest);
  }

  // Charles cerrado: metálico, agudo y muy corto.
  function charles(t, vel, h, dest) {
    const hp = filtro('highpass', 7000);
    const bp = filtro('bandpass', 10000, 0.8);
    hp.connect(bp).connect(dest);
    const n = fuenteRuido(t, 0.08);
    const g = envolvente(t, vel * 2.0, 0.0008, 0.035 + azar(0.008 * h));
    n.connect(g).connect(hp);
    [5400, 8100].forEach(f => {
      const o = ctx.createOscillator();
      o.type = 'square'; o.frequency.value = f;
      const go = envolvente(t, vel * 0.08, 0.0005, 0.03);
      o.connect(go).connect(hp);
      o.start(t); o.stop(t + 0.06);
    });
  }

  // Shaker (huevo): ruido agudo con ataque suave.
  function shaker(t, vel, h, dest) {
    const n = fuenteRuido(t, 0.12);
    const bp = filtro('bandpass', 6200 * (1 + azar(0.08 * h)), 1.4);
    const hp = filtro('highpass', 3000);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vel * 1.6, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.075 + azar(0.01 * h));
    n.connect(hp).connect(bp).connect(g).connect(dest);
  }

  // Pandereta: sonajas metálicas (dos ráfagas) con un poco de parche.
  function pandero(t, vel, h, dest) {
    const hp = filtro('highpass', 5500);
    hp.connect(dest);
    [0, 0.011 + azar(0.003 * h)].forEach((dt, i) => {
      const n = fuenteRuido(t + dt, 0.2);
      const g = envolvente(t + dt, vel * (i ? 0.6 : 0.9), 0.001, 0.13);
      n.connect(g).connect(hp);
      [5300, 7400, 9300].forEach((f, k) => {
        const o = ctx.createOscillator();
        o.type = 'sine'; o.frequency.value = f * (1 + azar(0.01));
        const go = envolvente(t + dt, vel * 0.05 / (k + 1), 0.001, 0.12);
        o.connect(go).connect(hp);
        o.start(t + dt); o.stop(t + dt + 0.15);
      });
    });
  }

  // Chasquido de dedos.
  function chasquido(t, vel, h, dest) {
    const n = fuenteRuido(t, 0.04);
    const bp = filtro('bandpass', 2300 * (1 + azar(0.08 * h)), 2.5);
    const refuerzo = ctx.createGain(); refuerzo.gain.value = 5.5;
    const g = envolvente(t, vel * 1.0, 0.0005, 0.025);
    n.connect(bp).connect(refuerzo).connect(g).connect(dest);
    const o = ctx.createOscillator();
    o.type = 'sine';
    o.frequency.setValueAtTime(1250, t);
    o.frequency.exponentialRampToValueAtTime(900, t + 0.02);
    const go = envolvente(t, vel * 0.25, 0.0005, 0.02);
    o.connect(go).connect(dest);
    o.start(t); o.stop(t + 0.05);
  }

  // ---------- Guitarra (cuerdas pulsadas, Karplus-Strong) ----------
  // Se calculan una vez al iniciar: acorde de Mi menor al aire (no molesta con casi ninguna tonalidad
  // cuando se usa como referencia rítmica), cuerdas medio apagadas para que suene a percusión.
  const MI_MENOR = [82.41, 123.47, 164.81, 196.0, 246.94, 329.63];   // E2 B2 E3 G3 B3 E4
  const guitarra = {};
  function cuerda(d, inicio, f, sr, amort, brillo, amp) {
    const N = Math.max(2, Math.round(sr / f));
    const lazo = new Float32Array(N);
    let prev = 0;
    for (let i = 0; i < N; i++) { const r = Math.random() * 2 - 1; prev = prev + brillo * (r - prev); lazo[i] = prev; }
    let k = 0;
    for (let i = inicio; i < d.length; i++) {
      const sig = (k + 1) % N;
      const v = lazo[k];
      lazo[k] = amort * 0.5 * (lazo[k] + lazo[sig]);
      d[i] += v * amp;
      k = sig;
    }
  }
  function renderGuitarra() {
    const sr = ctx.sampleRate;
    const hacer = (seg, fn) => {
      const b = ctx.createBuffer(1, Math.floor(sr * seg), sr);
      const d = b.getChannelData(0);
      fn(d, sr);
      // apagado de la mano: caída exponencial y fundido final
      const tau = seg * 0.35;
      let pico = 0;
      for (let i = 0; i < d.length; i++) { d[i] *= Math.exp(-(i / sr) / tau); pico = Math.max(pico, Math.abs(d[i])); }
      const f = Math.floor(sr * 0.02);
      for (let i = 0; i < f; i++) d[d.length - 1 - i] *= i / f;
      if (pico > 0) for (let i = 0; i < d.length; i++) d[i] *= 0.9 / pico;
      return b;
    };
    guitarra.rasgueoAbajo = hacer(0.5, (d, sr) => MI_MENOR.forEach((f, i) =>
      cuerda(d, Math.floor(sr * 0.011 * i), f, sr, 0.994, 0.55, i < 2 ? 0.8 : 1)));
    guitarra.rasgueoArriba = hacer(0.38, (d, sr) => MI_MENOR.slice(2).reverse().forEach((f, i) =>
      cuerda(d, Math.floor(sr * 0.009 * i), f, sr, 0.993, 0.75, 0.85)));
    guitarra.bordon = hacer(0.6, (d, sr) => cuerda(d, 0, MI_MENOR[0], sr, 0.997, 0.45, 1));
    guitarra.bordonAlto = hacer(0.55, (d, sr) => cuerda(d, 0, MI_MENOR[1], sr, 0.996, 0.5, 1));
  }
  function tocarGuitarra(nombre) {
    return function (t, vel, h, dest) {
      if (!guitarra[nombre]) renderGuitarra();
      const s = ctx.createBufferSource();
      s.buffer = guitarra[nombre];
      s.playbackRate.value = 1 + azar(0.004 * h);
      const g = ctx.createGain(); g.gain.value = vel;
      s.connect(g).connect(dest);
      s.start(t);
    };
  }
  // Rasgueo apagado («chas»): la mano cae sobre las cuerdas y las apaga.
  function rasgueoApagado(t, vel, h, dest) {
    const n = fuenteRuido(t, 0.06);
    const bp = filtro('bandpass', 1700 * (1 + azar(0.08 * h)), 0.9);
    const g = envolvente(t, vel * 2.8, 0.001, 0.035);
    n.connect(bp).connect(g).connect(dest);
    const o = ctx.createOscillator();
    o.type = 'triangle';
    o.frequency.setValueAtTime(140, t);
    o.frequency.exponentialRampToValueAtTime(90, t + 0.03);
    const go = envolvente(t, vel * 1.0, 0.001, 0.04);
    o.connect(go).connect(dest);
    o.start(t); o.stop(t + 0.07);
  }

  const SINTES = { nudillo, cajonBajo, cajonAgudo, palmaSorda, palmaClara, jaleo,
    bombo, caja, aro, escobilla, charles, shaker, pandero, chasquido, rasgueoApagado,
    rasgueoAbajo: tocarGuitarra('rasgueoAbajo'), rasgueoArriba: tocarGuitarra('rasgueoArriba'),
    bordon: tocarGuitarra('bordon'), bordonAlto: tocarGuitarra('bordonAlto') };

  // Sonidos de serie grabados (js/sonidos-reales.js: μ-law en base64, grabaciones CC0).
  // Suenan cuando no hay grabaciones propias; si no está el archivo, suena la síntesis.
  const deSerie = {};
  function cargarDeSerie() {
    const R = global.FlamencoSonidosReales;
    if (!R || !ctx) return;
    Object.keys(R.sonidos || {}).forEach(nombre => {
      deSerie[nombre] = R.sonidos[nombre].map(b64 => {
        const bin = atob(b64), n = bin.length;
        const b = ctx.createBuffer(1, n, R.sr);
        const d = b.getChannelData(0);
        for (let i = 0; i < n; i++) {
          const c = bin.charCodeAt(i), mag = (Math.pow(256, (c & 0x7f) / 127) - 1) / 255;
          d[i] = c & 0x80 ? -mag : mag;
        }
        return b;
      });
    });
  }

  // Grabaciones en crudo ({pcm: Float32Array, sr, texto}) que llegan antes o después de init.
  const crudas = {};
  function convertirCrudas(nombre) {
    if (!ctx || !crudas[nombre]) return;
    muestras[nombre] = crudas[nombre].map(c => {
      const b = ctx.createBuffer(1, c.pcm.length, c.sr);
      b.copyToChannel(c.pcm, 0);
      b.texto = c.texto;
      return b;
    });
    delete crudas[nombre];
  }
  const ultimaToma = {};
  function tocarMuestra(nombre, t, vel, dest, opciones, listaDada) {
    let lista = listaDada || muestras[nombre];
    // si hay una grabación de la frase pedida, se usa esa
    const texto = opciones && opciones.texto;
    const iguales = texto ? lista.filter(b => b.texto === texto) : [];
    if (iguales.length) lista = iguales;
    const s = ctx.createBufferSource();
    // Por defecto suena SIEMPRE la misma toma, sin variar el tono: el compás no cambia de timbre.
    // Solo se turnan las tomas si se pide (API.alternar[nombre]) o en los jaleos (frases distintas).
    const turnar = nombre === 'jaleo' || API.alternar[nombre];
    if (turnar && lista.length > 1) {
      const ultima = ultimaToma[nombre];
      const resto = lista.filter(b => b !== ultima);           // no repetir la misma dos veces seguidas
      s.buffer = resto[Math.floor(Math.random() * resto.length)];
    } else {
      s.buffer = lista[0];
    }
    ultimaToma[nombre] = s.buffer;
    const g = ctx.createGain();
    g.gain.value = vel;
    s.connect(g).connect(dest);
    s.start(t);
  }

  // ---------- API pública ----------
  const API = {
    NOMBRES: NOMBRES.slice(),
    CATALOGO: CATALOGO.map(c => Object.assign({}, c)),
    nombreDe(id) { const c = CATALOGO.find(x => x.id === id); return c ? c.nombre : id; },
    JALEOS: JALEOS.slice(),

    init(audioCtx, destino) {
      ctx = audioCtx;
      salida = ctx.createGain();
      salida.gain.value = 0.7;
      // compresor suave para que palmas y cajón no saturen al sumarse
      const comp = ctx.createDynamicsCompressor();
      comp.threshold.value = -4; comp.ratio.value = 3;   // solo evita saturar; no aplasta los acentos
      comp.attack.value = 0.002; comp.release.value = 0.1;
      salida.connect(comp).connect(destino || ctx.destination);
      ruido = crearRuido();
      NOMBRES.forEach(n => {
        buses[n] = ctx.createGain();
        buses[n].gain.value = volumenes[n];
        buses[n].connect(salida);
      });
      NOMBRES.forEach(convertirCrudas);
      cargarDeSerie();
      renderGuitarra();
      buscarVoz();
      if ('speechSynthesis' in global) {
        global.speechSynthesis.onvoiceschanged = buscarVoz;
      }
      return API;
    },

    play(nombre, tiempo, opciones) {
      if (!ctx) throw new Error('FlamencoSonidos: llama antes a init(audioCtx)');
      const o = opciones || {};
      const vel = Math.max(0, Math.min(1, o.vel === undefined ? 1 : o.vel));
      if (vel <= 0) return;
      const h = o.humano === undefined ? 0.5 : o.humano;
      const t = Math.max(tiempo || 0, ctx.currentTime);
      // Curva de dinámica: lo no acentuado baja mucho más que lineal (0.7 -> ~0.4, 0.4 -> ~0.1)
      // para que el acento destaque. Los jaleos no la usan.
      const curva = nombre === 'jaleo' ? 1 : API.contraste;
      const velH = Math.pow(vel, curva) * (1 + azar(0.06 * h));
      o.acento = vel >= 0.95;
      if (crudas[nombre]) convertirCrudas(nombre);
      if (muestras[nombre] && muestras[nombre].length && !o.voz) {
        tocarMuestra(nombre, t, velH, buses[nombre], o);
        return;
      }
      if (deSerie[nombre] && deSerie[nombre].length && !API.soloSintesis) {
        tocarMuestra(nombre, t, velH, buses[nombre], {}, deSerie[nombre]);
        return;
      }
      const f = SINTES[nombre];
      if (!f) throw new Error('FlamencoSonidos: sonido desconocido ' + nombre);
      f(t, velH, h, buses[nombre], o);
    },

    async cargarMuestra(nombre, urls) {
      if (!ctx) throw new Error('FlamencoSonidos: llama antes a init(audioCtx)');
      const lista = Array.isArray(urls) ? urls : [urls];
      muestras[nombre] = await Promise.all(lista.map(async u => {
        const r = await fetch(u);
        return ctx.decodeAudioData(await r.arrayBuffer());
      }));
    },

    quitarMuestra(nombre) { delete muestras[nombre]; delete crudas[nombre]; },

    // Grabaciones propias: lista de {pcm: Float32Array (mono), sr, texto}. Funciona antes de init.
    ponerGrabaciones(nombre, lista) {
      delete muestras[nombre];
      if (lista && lista.length) { crudas[nombre] = lista.slice(); convertirCrudas(nombre); }
      else delete crudas[nombre];
    },
    tieneMuestras(nombre) { return !!((muestras[nombre] && muestras[nombre].length) || crudas[nombre]); },

    // Voz del sistema para jaleos cuando no hay grabaciones (suena robótica; apagada por defecto)
    vozSintetica: false,

    // true = ignorar los sonidos de serie grabados y usar la síntesis
    soloSintesis: false,
    // instrumento -> true para turnar entre sus tomas grabadas (si no, siempre la primera)
    alternar: {},
    tieneDeSerie(nombre) {
      const R = global.FlamencoSonidosReales;
      return !!((deSerie[nombre] && deSerie[nombre].length) || (R && R.sonidos && R.sonidos[nombre] && R.sonidos[nombre].length));
    },

    // Exponente de la curva de dinámica (1 = lineal; más alto = acentos más marcados)
    contraste: 2.4,

    setVolumen(nombre, v) {
      volumenes[nombre] = v;
      if (buses[nombre]) buses[nombre].gain.setTargetAtTime(v, ctx.currentTime, 0.02);
    },
    getVolumen(nombre) { return volumenes[nombre]; },
    // GainNode de cada instrumento, para volumen y silencio desde la interfaz
    bus(nombre) { return buses[nombre]; },
    setVolumenGeneral(v) { if (salida) salida.gain.setTargetAtTime(v, ctx.currentTime, 0.02); },
  };

  global.FlamencoSonidos = API;
})(typeof window !== 'undefined' ? window : globalThis);
