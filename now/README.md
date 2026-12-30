# Now Showing (teampromptuai-dev.github.io/now/)
La sección "Now Showing" de la página principal lee `now.json` y reproduce los videos aquí mismo (no manda a redes).
Regla de Stephen (30 dic 2026): aquí van SOLAMENTE los videos más frescos: los publicados en las últimas 24 h, lo más nuevo primero (máx. 6). Se actualiza dos veces al día (13:19 y 22:19 hora Guatemala). Si en 24 h no se publicó nada, se dejan solo los videos que sigan vigentes.
Regla de vigencia (30 dic 2026): fuera todo video con fechas o tiempos que ya no son ciertos hoy (cuentas regresivas con días equivocados, "coming"/pre-save después del lanzamiento, ofertas vencidas, festivos pasados). Se revisa el texto del post y lo que dice el propio video.

Para agregar un video:
1. Versión web: `ffmpeg -i ORIGINAL.mp4 -vf scale=540:960 -c:v libx264 -preset veryfast -crf 27 -pix_fmt yuv420p -c:a aac -b:a 128k -movflags +faststart now/NOMBRE.mp4`
2. Portada (usar -ss 30, o la mitad de la duración si el video dura menos de 60 s): `ffmpeg -ss 30 -i ORIGINAL.mp4 -frames:v 1 -vf scale=540:960 -q:v 4 now/NOMBRE.jpg`
3. Agregar al inicio de `videos` en now.json: src, poster, series, title, time (m:ss). Quitar de la lista (y borrar sus archivos) todo video que ya no sea de las últimas 24 h.
4. Nunca un video que Stephen no haya aprobado ni uno aún no publicado. Nada de audio completo de álbumes sin lanzar.
