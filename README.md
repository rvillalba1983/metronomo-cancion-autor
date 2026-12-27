# Metrónomo de canción de autor

Metrónomo web por estilos para componer, estudiar y tocar canción de autor de todos los tiempos: de la trova y la chanson al folk, la bossa y el pop acústico de hoy. Funciona en el navegador y se puede instalar como app (sin conexión).

**Web:** https://rvillalba1983.github.io/metronomo-cancion-autor/
Hermano de: [Metrónomo flamenco](https://rvillalba1983.github.io/metronomo-flamenco/) · [Metrónomo latino](https://rvillalba1983.github.io/metronomo-latino/) · [Metrónomo de estilos](https://rvillalba1983.github.io/metronomo-estilos/)

## Qué hace

- **Estilos:** balada, folk, vals, 6/8, pop acústico, rumba de autor, bossa nova, shuffle y blues; además balada 12/8, zamba, chacarera, trova y bolero, milonga, chanson, folk de pisotón, country y Travis, medio tiempo y contratiempo (reggae); y habanera, marcha y protesta, cueca, pasodoble y copla y jota.
- **Marcajes** por estilo: para estudiar, con voz (acompañar sin tapar la letra) y con banda. En todos hay además «Clic: solo el pulso», «Solo cajón» y «Golpes en la tapa».
- **Tempo en bpm estándar**, como cualquier metrónomo: negra en 4/4, 3/4 y 2/4; blanca en la rumba; negra con puntillo en 6/8 y 12/8 (la figura sale junto al número).
- **Instrumentos:** rasgueo ↓, rasgueo ↑, rasgueo apagado, bordón y bordón alterno (guitarra con las cuerdas apagadas: solo percusión, sin notas), golpe en la tapa, bombo, caja, aro, escobillas, charles, cajón grave y agudo, shaker, pandereta, palmas y chasquidos. Cada uno se puede cambiar por una grabación propia.
- **Contar en voz alta** (opcional, apagado por defecto): una voz dice los números de cada pulso al ritmo, según cómo se cuenta el marcaje más fuerte en los acentos. Habla en el idioma de la web.
- **Tus marcajes** (editor sobre la rejilla), **secuencias por minutos** con plantillas (calentamiento, subida, escalera, compás en silencio, canción con estrofa y estribillo, estructura completa con banda), **modo visual**, cuenta de entrada, retraso para Bluetooth y control desde la pantalla bloqueada.
- **Común a los cuatro metrónomos:** vista en círculo, en fila o en escenario (con los palitos), silencios al azar, «Revisa tu compás» con el micrófono, grabar en audio o en vídeo, descargar el ritmo en un archivo, reloj MIDI, compartir por enlace o QR, «Mi práctica», rutinas, cuaderno de alumnos y copia de seguridad. 62 idiomas.

## Añadir un instrumento

1. En `js/sonidos.js`: su función de síntesis, añadirla a `SINTES`, su volumen en `volumenes` y una línea en `CATALOGO` (id, nombre, familia, largo).
2. Ya está: las filas del compás, el editor de marcajes, «Tus sonidos» y el filtro por instrumento lo leen del catálogo.

## Añadir un estilo

En `js/marcajes.js`: `const miEstilo = E('miEstilo', pulsos, subdivision, [ ...marcajes ])`, añadirlo a `FlamencoMarcajes` y su ficha en `info` (nombre, grupo, cuenta, bpm y, si el tiempo no es la negra, `pulsosPorTiempo` y `tiempo`).

## Supabase

Comparte proyecto con los otros tres metrónomos (y con Siguiente Capítulo: nunca se toca `auth.users`). Cada fila lleva su `web`; esta web usa `web = 'autor'`. Todo el SQL está en [musica-comun/supabase/](https://github.com/rvillalba1983/musica-comun/blob/main/supabase/README.md) (ya ejecutado) y la configuración en [docs/CONFIGURACION.md](docs/CONFIGURACION.md).

## Estructura

Mismo código que el metrónomo flamenco (scripts clásicos; los objetos globales siguen llamándose `FlamencoSonidos`, `FlamencoMarcajes`, `FlamencoMotor`). `index.html` carga los recursos con `?v=N`: súbelo al cambiar JS o CSS. Claves de navegador con prefijo `metronomo-autor:` y cachés del service worker con prefijo `autor-` (el dominio es el mismo que el del flamenco).

## Código común

El motor y las herramientas comunes viven en el repo [musica-comun](https://github.com/rvillalba1983/musica-comun) y se cargan desde `https://rvillalba1983.github.io/musica-comun/v1/`. Aquí queda solo lo propio de esta web: `js/config.js`, sonidos, marcajes, plantillas, `js/app.js`, diseño (`css/estilo.css`, `img/`) y traducciones (`i18n/`). Para probar en local hay que servir la carpeta que contiene este repo y `musica-comun` a la vez (`python3 -m http.server` desde la carpeta de arriba).

## Licencia

El código propio de este proyecto se publica bajo la **BSD Zero Clause License
(0BSD)**: puedes usarlo, copiarlo, modificarlo, venderlo e incluirlo en productos
cerrados sin pedir permiso, sin pagar y sin tener que citar al autor. Ver [LICENSE](LICENSE).

Las dependencias y recursos de terceros (tipografías, sonidos, librerías, voces…)
**mantienen su propia licencia**: ver [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md).
