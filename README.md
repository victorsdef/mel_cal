# El mundo es tu escenario

Experiencia estática en HTML, CSS y JavaScript. Se puede publicar en GitHub Pages o abrir con un servidor estático local; no requiere Node.js.

## Personalización

Edita `config.js` para cambiar la firma, título, textos, rutas multimedia, colores de ambiente, cantidad de partículas y tiempos de cada acto. Los tiempos de `acts` se expresan en segundos del video de danza.

Agrega tus archivos en estas rutas:

```text
assets/videos/danza.webm
assets/videos/canto.webm       (opcional)
assets/audio/apertura.mp3      (opcional)
assets/audio/aplausos.mp3      (opcional)
assets/audio/caja-musical.mp3  (opcional)
assets/images/teatro.webp      (opcional)
assets/images/jardin.webp      (opcional)
assets/images/universo.webp    (opcional)
```

El escenario CSS y la silueta SVG provisional aparecen mientras no se encuentre el video de danza. El acto de canto se muestra solo si existe su video. Puedes reemplazar `danza.webm` por una composición MP4 opaca: el reproductor conserva el encuadre y la sombra, aunque un MP4 normal no tiene transparencia. El video se mantiene como un solo elemento mientras cambian los ambientes.

Para comprobar la página localmente, abre `index.html` en el navegador. Si el navegador bloquea archivos multimedia desde `file://`, usa cualquier servidor estático simple o GitHub Pages.

## Archivos

- `index.html`: estructura semántica de entrada, escenario, controles y cierre.
- `estilo.css`: boleto, telón, iluminación, escenarios, animaciones y reglas responsivas.
- `config.js`: contenido y rutas que se personalizan.
- `script.js`: reproducción, transiciones, canvas de partículas, controles y caja musical.
