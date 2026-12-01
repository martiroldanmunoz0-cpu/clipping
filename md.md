# md.md — Memoria del proyecto (leer esto primero en cada conversación nueva)

## Qué es este proyecto
Canal de YouTube en **español** con **Shorts + vídeos largos**. Animación 3D explicativa al
estilo del **género** de Zach D Films ("¿qué pasaría si…?", "cómo funciona…"). Voz **IA** que
genera el usuario. Claude hace investigación, guiones, ganchos, títulos/miniaturas, SEO,
capítulos, planificación y control de originalidad.

## Decisiones tomadas
- **Nicho:** animación 3D "¿qué pasaría si…?" en español, con **protagonista propio fijo** y
  **ángulo hispano**. Misterios/historia real = uno de los formatos. Ver `docs/nicho.md`.
- **Originalidad (anti "contenido no auténtico"):** 10 medidas en `docs/originalidad.md`. Las 3
  clave: protagonista fijo, ángulo hispano, rotación de 5 formatos. Antes de grabar cualquier
  guion: `python3 herramientas/repeticion.py <guion>`.
- **Algoritmo:** resumen en `docs/algoritmo.md`. Reglas de oro:
  1. Shorts: los 2 primeros segundos deciden (visto vs. deslizado). Empezar en la acción, texto en
     pantalla, final que hace bucle con el inicio.
  2. Largos: título + miniatura como una unidad; la promesa se confirma en los primeros 30 s;
     un giro cada 60–90 s. Nunca recopilaciones de Shorts sin contenido nuevo.
  3. Búsqueda: 3 búsquedas objetivo por vídeo, en título + 2 primeras líneas de descripción +
     dichas en el primer minuto. Capítulos siempre.
  4. Evitar: consejo médico, crímenes recientes, política, tragedias. Salud = minoría y con fuente.
  5. Ritmo: máx. 1 Short/día + 1 largo/semana al principio.
- **Herramientas:** skills de Jake Schincariol (`youtube-agent-skill`, MIT) en
  `.claude/skills/yt-*`. Comandos: `/yt-script`, `/yt-package`, `/yt-seo`, `/yt-shorts`,
  `/yt-chapters`, `/yt-viral`, `/yt-retention`, `/yt-edit`, `/yt-plan`, `/yt-comment`, `/yt-audit`.
  `hookscore.py` y `title.py` están calibrados en inglés → en español puntúan más bajo.

## Voz (audio de muestra 2026-12-01, 89 s)
- Voz IA generada por el usuario. Volumen **-14,4 LUFS** (perfecto para YouTube, que normaliza a -14).
- Solo **2 pausas** > 0,25 s en 89 s → lectura continua y rápida, como Zach D Films. Bien para Shorts.
- Rango dinámico **3 LU** (muy plano) → suena monótona. Mejorar: pausa antes de la revelación,
  énfasis en la palabra clave, generar frase a frase en las partes importantes.
- No se pudo transcribir (la red del entorno bloquea el modelo). Pendiente: el usuario pega el
  texto del guion de ese audio para analizar estilo/gancho.

## Estructura
```
md.md                     ← este archivo
CLAUDE.md                 ← apunta aquí
docs/algoritmo.md         ← cómo funciona el algoritmo
docs/nicho.md             ← nicho, referencia, ideas, qué evitar
docs/originalidad.md      ← 10 medidas anti contenido repetitivo + checklist de publicación
herramientas/repeticion.py← compara un guion con los anteriores (gancho, texto, formato)
canal/voice.md            ← perfil de voz (los skills lo leen). Copiar a ~/.claude/youtube/voice.md
guiones/shorts/ largos/   ← un .md por vídeo, con cabecera `formato:` y `gancho:`
.claude/skills/           ← skills yt-*
third_party/              ← licencia MIT del skill original
```

## Al empezar una conversación nueva
```bash
mkdir -p ~/.claude/youtube && cp canal/voice.md ~/.claude/youtube/voice.md
```

## Pendiente
- [ ] Subir a GitHub: el usuario crea un repo vacío privado `canal-youtube` y da su usuario
      (la sesión de Claude no puede crear repos).
- [ ] Diseñar el protagonista → `canal/personaje.md` (nombre, aspecto, personalidad, coletillas).
- [ ] Biblia de estilo visual → `canal/estilo.md` (paleta, luz, tipografía, sonido de marca).
- [ ] Rellenar `canal/voice.md` con el texto del audio de muestra.
- [ ] Lista de 20 temas (≥ 1/3 con ángulo hispano) y primer lote: 1 largo + 5 Shorts.
- [ ] Validar con datos (`/yt-viral`) — vidIQ sin créditos el 2026-12-01.

## Registro
- 2026-12-01: instalado youtube-agent-skill, análisis del algoritmo, nicho propuesto (misterios).
- 2026-12-01: referencia cambia a Zach D Films; voz IA; docs/originalidad.md y
  herramientas/repeticion.py creados.
