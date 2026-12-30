# Now Showing / Current Shows (teampromptuai-dev.github.io/now/)
Dos listas, mismos archivos de video en esta carpeta; `now.js` reproduce los videos en el sitio (no manda a redes):
- `now.json` → **NOW SHOWING** de la página principal: solo lo recién salido del horno, videos publicados en las últimas 12 h (máx. 6). Si en 12 h no salió nada, se conservan solo los que sigan vigentes.
- `current.json` → **CURRENT SHOWS** de Films (`data-src="/now/current.json"`): videos publicados en las últimas 48 h (máx. 8), incluidos los de Now Showing.

Reglas de Stephen (30 dic 2026):
- Se actualiza dos veces al día, cada 12 h (9:51 y 21:51 hora Guatemala).
- Lo más nuevo primero.
- Prioridad (desde enero 2027): videos de FITNESS (AUREN FITNESS) y AUREN CHAPTERS (incluido su preámbulo, "Chapter 2 of the story that began with Signal From Orion", auren-chapter-2.mp4) van siempre en las dos secciones mientras estén vigentes; en Now Showing se quedan hasta 24 h, y si hay que recortar por el máximo se sacan primero los otros videos.
- Vigencia: fuera todo video con fechas o tiempos que ya no son ciertos hoy (cuentas regresivas con días equivocados, "coming"/pre-save después del lanzamiento, ofertas vencidas, festivos pasados). Se revisa el texto del post y lo que dice el propio video.
- Nunca un video que Stephen no haya aprobado ni uno aún no publicado. Nada de audio completo de álbumes sin lanzar.

Para agregar un video:
1. Versión web: `ffmpeg -i ORIGINAL.mp4 -vf scale=540:960 -c:v libx264 -preset veryfast -crf 27 -pix_fmt yuv420p -c:a aac -b:a 128k -movflags +faststart now/NOMBRE.mp4`
2. Portada (-ss 30, o la mitad de la duración si dura menos de 60 s): `ffmpeg -ss 30 -i ORIGINAL.mp4 -frames:v 1 -vf scale=540:960 -q:v 4 now/NOMBRE.jpg`
3. Entrada en la lista que toque: src, poster, series, title, time (m:ss).
4. Borrar los archivos de un video solo cuando ya no esté en ninguna de las dos listas.
