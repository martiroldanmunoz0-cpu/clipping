# md.md — Memoria del proyecto (leer esto primero en cada conversación nueva)

## Qué es este proyecto
Canal de YouTube en **español** con **Shorts + vídeos largos**. El usuario pone **su propia voz**.
Claude hace investigación, guiones, ganchos, títulos/miniaturas, SEO, capítulos y planificación.

## Decisiones tomadas
- **Nicho:** misterios e historia real contados por un **personaje animado propio y recurrente**
  (nombre provisional: "El Archivero"). Detalle y motivos en `docs/nicho.md`.
- **Algoritmo:** resumen en `docs/algoritmo.md`. Reglas de oro:
  1. Shorts: los 2 primeros segundos deciden (visto vs. deslizado). Empezar en la acción, texto en
     pantalla, final que hace bucle con el inicio.
  2. Largos: título + miniatura como una unidad; la promesa se confirma en los primeros 30 s;
     un giro cada 60–90 s.
  3. Búsqueda: 3 búsquedas objetivo por vídeo, en título + 2 primeras líneas de descripción +
     dichas en el primer minuto. Capítulos siempre.
  4. Nada de contenido en masa: voz real, personaje con opinión, fuentes, formatos variados.
     Evitar temas sensibles (crímenes recientes, salud, política, tragedias).
- **Herramientas:** skills de Jake Schincariol (`youtube-agent-skill`, MIT) copiados en
  `.claude/skills/yt-*` → se cargan solos al abrir Claude Code en este repo.
  Comandos: `/yt-script`, `/yt-package`, `/yt-seo`, `/yt-shorts`, `/yt-chapters`, `/yt-viral`,
  `/yt-retention`, `/yt-edit`, `/yt-plan`, `/yt-comment`, `/yt-audit`.
  Nota: `hookscore.py` y `title.py` están calibrados en inglés → en español puntúan más bajo; usar
  como orientación, no como nota final.

## Estructura
```
md.md                 ← este archivo
CLAUDE.md             ← apunta aquí
docs/algoritmo.md     ← cómo funciona el algoritmo
docs/nicho.md         ← nicho elegido, personaje, ideas, qué evitar
canal/voice.md        ← perfil de voz (los skills lo leen). Copiar a ~/.claude/youtube/voice.md
guiones/shorts/       ← un .md por Short
guiones/largos/       ← un .md por vídeo largo
.claude/skills/       ← skills yt-*
third_party/          ← licencia MIT del skill original
```

## Al empezar una conversación nueva
```bash
mkdir -p ~/.claude/youtube && cp canal/voice.md ~/.claude/youtube/voice.md
```

## Pendiente
- [ ] Usuario: confirmar nicho y nombre/diseño del personaje.
- [ ] Usuario: pasar muestras de su voz/forma de hablar → rellenar `canal/voice.md`.
- [ ] Validar nicho con datos (`/yt-viral`) — vidIQ sin créditos el 2026-12-01.
- [ ] Primer expediente: guion largo + 3–5 Shorts.

## Registro
- 2026-12-01: instalado youtube-agent-skill, análisis del algoritmo, nicho propuesto, repo creado.
