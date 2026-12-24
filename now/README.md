# Now Showing (teampromptuai-dev.github.io/now/)
La sección "Now Showing" de la página principal lee `now.json` y reproduce los videos aquí mismo (no manda a redes).
Regla de Stephen (23 dic 2026): cada video nuevo o cambiado que ya esté aprobado y publicado entra aquí, lo más nuevo primero.

Para agregar un video:
1. Versión web: `ffmpeg -i ORIGINAL.mp4 -vf scale=540:960 -c:v libx264 -preset veryfast -crf 27 -pix_fmt yuv420p -c:a aac -b:a 128k -movflags +faststart now/NOMBRE.mp4`
2. Portada: `ffmpeg -ss 30 -i ORIGINAL.mp4 -frames:v 1 -vf scale=540:960 -q:v 4 now/NOMBRE.jpg`
3. Agregar al inicio de `videos` en now.json: src, poster, series, title, time (m:ss). Máximo 6; al pasar de 6, quitar el más viejo de la lista y borrar sus archivos.
4. Nunca un video que Stephen no haya aprobado ni uno aún no publicado. Nada de audio completo de álbumes sin lanzar.
