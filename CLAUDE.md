# CLAUDE.md

Lee `md.md` antes de nada: es la memoria del proyecto (decisiones, instrucciones del usuario, pendientes).

Reglas:
- **Cada vez que el usuario dé una instrucción, característica o preferencia**, añádela con fecha a
  la sección "Instrucciones del usuario" de `md.md`, y súbela a GitHub (commit + push) en ese mismo turno.
- Al terminar una tarea importante, actualiza "Pendiente" y "Registro" de `md.md` y sube los cambios.
- Responde siempre en español.
- La voz es IA generada por el usuario: los guiones son para que esa voz los lea en voz alta,
  con etiquetas [emoción] por frase (ver `herramientas/tono.py`).
- Todo guion sigue `guiones/PLANTILLA.md` y pasa `herramientas/gancho.py` (gancho y retención, ver
  `docs/jaula-1000.md`) y `herramientas/repeticion.py` antes de darse por bueno.
