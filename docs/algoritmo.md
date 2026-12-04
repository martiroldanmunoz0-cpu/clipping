# Cómo funciona el algoritmo de YouTube (dic. 2026)

> YouTube nunca ha publicado la fórmula exacta. Esto mezcla lo que YouTube sí ha dicho
> (Creator Insider, políticas oficiales) con el consenso de herramientas como vidIQ y con lo que
> codifican los skills de Jake Schincariol. Las cifras concretas que circulan por blogs
> ("1,7 s de media antes de deslizar", etc.) son orientativas, no oficiales.

> **Ver también `docs/jaula-1000.md`**: diagnóstico con datos reales del canal (Shorts parados en ~1.000,
> largos con 0) y las reglas de gancho que comprueba `herramientas/gancho.py`.

## La idea clave

El algoritmo no recomienda *vídeos*, recomienda *a personas*. Para cada espectador se hace una
pregunta: **"¿qué vídeo va a dejar a esta persona más satisfecha ahora mismo?"**. Mide la
satisfacción con señales de comportamiento. Si tu vídeo genera esas señales con un grupo pequeño,
lo enseña a un grupo más grande. Si no, lo deja de empujar.

## 1. Shorts: por qué unos se siguen enseñando y otros mueren

El feed de Shorts funciona como **explorar → explotar**:

1. **Prueba con un grupo semilla.** Al subir, el Short se enseña a unos cientos o miles de
   personas a las que *creen* que les puede interesar (por tema, por tu historial, por el audio).
2. **Mide.** Las señales más importantes, en orden:
   - **Visto vs. deslizado** (*Viewed vs. Swiped away*, en YouTube Studio). Es la señal número 1.
     Si mucha gente desliza en el primer segundo, se acabó.
   - **Retención / % visto.** En un Short, por encima del 100 % es posible (la gente lo vuelve a
     ver). Los **bucles** suben este número.
   - Likes, comentarios, compartidos, suscripciones desde el Short.
3. **Escala o corta.** Si el grupo semilla responde bien, pasa a un grupo más grande, y así en
   oleadas. Por eso un Short puede "revivir" días o semanas después: entra en una nueva oleada o
   en otro grupo de interés.

**Lo que hace que un Short siga vivo:**
- **Los 2 primeros segundos lo son todo.** Empezar *en mitad de la acción*, nunca con "hola" ni
  con intro. Texto en pantalla en el primer fotograma (con palabras distintas a las habladas).
- **Una pregunta abierta** que solo se cierra al final (curiosidad).
- **Bucle:** la última frase conecta con la primera, así la repetición parece continua.
- **Duración ajustada a la historia.** 20–55 s para un clip; hasta 3 min está permitido, pero
  cada segundo de más tiene que ganarse.
- **Sin pantallas negras, sin marcas de agua de TikTok/CapCut**, nada reciclado tal cual.

## 2. Vídeos largos: CTR × tiempo de visualización

En el inicio y en "vídeos sugeridos" lo que pesa es:

- **CTR (porcentaje de clics)** de la miniatura + título → que te elijan.
- **Duración media vista y % de retención** → que no se arrepientan de haber hecho clic.
- **Satisfacción**: encuestas a usuarios, likes, "no me interesa", si siguen viendo YouTube
  después (sesión).

Título y miniatura son **una sola unidad** (`/yt-package`): la miniatura no repite el título,
máximo 3 palabras en la miniatura, título ≤ 60 caracteres (≤ 40 para que no se corte en móvil).

La retención se pierde en tres sitios (`/yt-retention`):
1. **Fuga del gancho**: los primeros 30 s. La promesa del título tiene que confirmarse ya.
2. **Acantilados**: caídas bruscas (intro larga, patrocinio, momento aburrido).
3. **Pendiente**: caída lenta por ritmo plano → hace falta un "giro" o micro-pregunta cada
   ~60–90 s.

## 3. Búsqueda: que te salga cuando alguien busca algo parecido

La búsqueda es la parte más "clásica" y la que más dura en el tiempo (vídeos *evergreen*):

- **Relevancia**: YouTube lee el **título**, las **2 primeras líneas de la descripción**, los
  **subtítulos/transcripción** (lo que *dices* en voz alta cuenta) y los capítulos.
- **Rendimiento**: entre los relevantes, gana el que mejor CTR y retención tiene *para esa
  búsqueda*.
- **Las etiquetas casi no importan** (lo dice YouTube). Solo para variantes ortográficas.

**Método práctico** (`/yt-seo`): antes de publicar, escribe las **3 búsquedas** que este vídeo
debe ganar (ej. "qué pasó con la colonia de Roanoke", "misterio Roanoke explicado"). Esas
palabras tienen que aparecer **en el título, en las 2 primeras líneas de la descripción y dichas
en el primer minuto del guion**. Añade capítulos (`/yt-chapters`) — salen como resultados propios
en Google.

## 4. La política que nos puede hundir: "contenido no auténtico"

Desde julio de 2025 (aclarada en julio de 2026) YouTube desmonetiza:
1. **Contenido genérico o repetitivo**: vídeos casi iguales hechos con plantilla, poca
   aportación creativa entre uno y otro.
2. **Contenido insatisfactorio**: relleno, voz robótica leyendo un texto sin valor.
3. **Personajes IA hablando de temas sensibles** (salud, noticias, política, tragedias reales).

**No prohíbe la IA.** Usar IA para guion, imágenes o edición está permitido; lo que se castiga
es la producción en masa sin aportación humana. En enero de 2026 cerraron 16 canales con 35 M de
suscriptores en total por esto.

**Cómo nos protegemos** (ver `nicho.md`):
- **Tu voz real**, no TTS.
- **Un personaje propio recurrente**, con personalidad y opinión.
- **Investigación real con fuentes** en la descripción.
- **Formato que varía** entre vídeos (no la misma plantilla cambiando el nombre).
- Marcar la etiqueta de "contenido alterado/sintético" cuando toque (no penaliza).

## Fuentes
- vidIQ — Shorts algorithm 2026: https://vidiq.com/es/blog/post/youtube-shorts-algorithm/
- vidIQ — YouTube algorithm 2026: https://vidiq.com/es/blog/post/understanding-youtube-algorithm/
- TechCrunch — YouTube clarifies policies around AI slop: https://techcrunch.com/2026/07/20/youtube-clarifies-policies-around-ai-slop-and-upsetting-videos/
- Tubefilter — inauthentic content update: https://www.tubefilter.com/2026/07/13/youtube-inauthentic-content-monetization-policy-update/
- vidIQ — AI monetization: https://vidiq.com/blog/post/youtube-ai-monetization/
- Skills `yt-*` de Jake Schincariol (en `.claude/skills/`)
