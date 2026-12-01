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
4. **Animación**: `node herramientas/anim/render.js salida/001` → `video.mp4` 1080×1920, 30 fps.
   Vista rápida de fotogramas sueltos: `--preview 1,5,12`.
   Personajes y escenas en `herramientas/anim/lab.js` (Canvas 2D).

La animación se ajusta sola a la duración de la voz: si cambias la voz, se rehace todo.

## Para meter tu voz
Genera **una pista por línea** del guion con tu voz IA, llámalas `01.mp3`, `02.mp3`… y ponlas en
`salida/001/voz/`. Luego vuelve a ejecutar los pasos 2–4.

## Limitaciones de esta prueba
- Es **2D vectorial** hecho por código; Zach D Films es 3D. Sirve para validar guion, ritmo,
  personajes, gags y tiempos. Para la calidad final: o mejoramos este estilo 2D propio (lo que
  también es una seña de identidad), o se generan los planos con una herramienta de vídeo IA 3D
  usando los prompts de `docs/interaccion.md`.
- La "Real proof" es una ilustración; en producción va una foto real con licencia libre.
