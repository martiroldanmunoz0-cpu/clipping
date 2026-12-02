# Cómo se produce un vídeo (pipeline)

```
guion .json  →  voz.py  →  sfx.py  →  anim/render.js  →  video.mp4
```

1. **Guion**: `guiones/shorts/NNN-tema.json` — cada línea tiene `id`, `emo` (emoción), `escena`,
   `texto` y opcionalmente `pausa_antes`.
2. **Voz**: `python3 herramientas/voz.py guiones/shorts/001-kola-superdeep.json salida/001`
   - Si existe `salida/001/voz/01.mp3`, `02.mp3`… (una por línea, **tu voz IA**) usa esas.
   - Si no, usa una voz GUÍA robótica (espeak-ng) solo para cuadrar tiempos.
   - Aplica la emoción de cada línea (`tono.py`; `--sin-tono` si tu programa ya la pone),
     y escribe `voz.wav` + `timeline.json` (cuándo empieza y acaba cada línea).
3. **Efectos**: `python3 herramientas/sfx.py salida/001` → `audio.wav` (voz + efectos
   sintetizados, sin derechos de autor, normalizado a -14 LUFS).
4. **Animación 3D (la buena)**: `node herramientas/anim3d/render.js salida/001` → `video3d.mp4`
   - Sale a **1440p** (más nítido en YouTube); `--k 1` = 1080p para pruebas rápidas.
   - **Planos**: cada frase se corta cada ~3 s (largos) / ~2,3 s (Shorts). Cortes impares = inserto de
     `anim3d/insertos.js` (12 decorados que cambian según el plano); pares = la escena desde otro ángulo.
     Campos opcionales por línea del guion: `"planos": ["main","pizarra"]`, `"insertos": false`, `"clave": "6,371 KM"`.
   - **Miniatura** (largos): `render.js salida/002 --portada` → `portada.jpg` 1920×1080 (miniatura.js; ajustes en
     "miniatura" del guion). Desde el panel: botón «🖼 Miniatura».
   - Revisar la variedad: `render.js salida/002 --planos --k .35` → `salida/002/planos/` (un fotograma por plano).
   (Three.js; ~0,5 s por fotograma → ~12 min un Short de 45 s; primera vez: `cd herramientas/anim3d && npm install`).
   - `nucleo.js`: render, personajes (Dummy, Otto, Bolt), bucle genérico (contador LIVES USED con `vidas`,
     texto `pantalla`, `bocadillo`, tarjeta de `capitulo`, subtítulos). Líneas con `habla` (bolt/otto/dummy): voz del
     personaje (`tono.py` VOCES + aviso SENAL), `env` de volumen en el timeline → primer plano + boca/luz sincronizada (`nucleo.js`, QUIÉN HABLA). Vertical 1080x1920 o horizontal 1920x1080.
   - `entornos.js`: escenarios compartidos (laboratorio con pantalla, estudio "REAL PROOF", océano, casco).
   - `ep/<motor>.js`: escenas de cada episodio (`kola`, `tierra`, `planetas`, `marianas`). El guion dice
     `"motor"` y `"tipo": "largo"` (horizontal) o `"short"`. Cada línea elige `escena` + parámetros.
   - Por trozos (lo que hace GitHub Actions en paralelo): `--trozo 3/12`, luego `--unir`, y `--portada`
     (miniatura con el texto de `"miniatura"`).
   - Los parámetros de escena se leen del guion actual: se pueden retocar sin rehacer la voz.
   Versión 2D antigua: `node herramientas/anim/render.js salida/001` → `video.mp4`.
   Vista rápida de fotogramas sueltos: `--preview 1,5,12`.
   Personajes y escenas en `herramientas/anim/lab.js` (Canvas 2D).

La animación se ajusta sola a la duración de la voz: si cambias la voz, se rehace todo.

## Vídeos largos (8+ min)
`producir.yml` reparte la voz clonada en 10 runners y el render en ~1 runner por cada 40 s de vídeo,
y luego une todo. Un largo tarda ~40–60 min en total. `herramientas/guion_md.py` genera el guion .md
(plantilla) desde el .json para pasar `repeticion.py`. `publicar.py` añade capítulos (de `capitulo`) y
sube la miniatura en los largos.

## Para meter tu voz
Genera **una pista por línea** del guion con tu voz IA, llámalas `01.mp3`, `02.mp3`… y ponlas en
`salida/001/voz/`. Luego vuelve a ejecutar los pasos 2–4.

## Limitaciones de esta prueba
- Es **2D vectorial** hecho por código; Zach D Films es 3D. Sirve para validar guion, ritmo,
  personajes, gags y tiempos. Para la calidad final: o mejoramos este estilo 2D propio (lo que
  también es una seña de identidad), o se generan los planos con una herramienta de vídeo IA 3D
  usando los prompts de `docs/interaccion.md`.
- La "Real proof" es una ilustración; en producción va una foto real con licencia libre.
