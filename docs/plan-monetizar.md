# Plan para monetizar (4 dic. 2026)

## 1. Los números de verdad (sin adornos)
Para cobrar anuncios (Programa de Socios de YouTube, página oficial):
- **1.000 suscriptores** y además **una** de estas dos:
  - **4.000 horas** de visualización pública en largos (últimos 12 meses), o
  - **10 millones de vistas de Shorts** (últimos 90 días).
- **El 1 de febrero de 2027 se DOBLA**: 8.000 horas o 20 millones de vistas de Shorts (los 1.000 suscriptores no cambian).
  → **El objetivo real es llegar antes del 1 de febrero de 2027 (8 semanas).** Después cuesta el doble.
- Hay un nivel más bajo (500 suscriptores, sin anuncios: Super Thanks, membresías…). Mirar en Studio → «Ingresos».

Dónde estamos (diagnóstico, 4 dic. 22:00 UTC): **3 suscriptores, 1.950 vistas en total, ~0 horas de largos**.
**En 1–2 semanas no se puede monetizar con las reglas de YouTube** salvo que un Short se haga viral de verdad
(millones). No hay atajo legal: comprar vistas o suscriptores = canal cerrado y adiós al canal. Lo que sí se puede es
poner todas las probabilidades a favor de ese viral y que, cuando llegue, lleve a los largos.

Cuentas:
- 4.000 h con largos de 8 min y ~3 min vistos de media = **~80.000 vistas de largos**.
- 1.000 suscriptores con Shorts ≈ 1 suscriptor por cada 300–1.000 vistas → **0,3–1 millón de vistas de Shorts**.
- Conclusión: **los Shorts virales consiguen los suscriptores; los largos, las horas.** Las dos cosas a la vez.

## 2. Qué mira el algoritmo (2026)
**Shorts**
1. **Visto vs. deslizado** (Studio → Alcance): % de gente que se queda en vez de pasar. Se decide en el **primer segundo**.
2. **% medio visto** (más del 100 % si vuelven a verlo: bucle).
3. Likes, compartidos y suscripciones **por cada vista**.
4. YouTube lo enseña primero a un grupo pequeño; si esos números son buenos pasa al siguiente. Si no, se para
   (eso es «la jaula de las 1.000»).

**Largos**
1. **Clic en la miniatura** (CTR) sobre las impresiones.
2. **Duración media vista** y si la gente sigue viendo YouTube después.
3. Lo que más empuja a un canal nuevo: que los que ya te conocen (Shorts) vayan al largo → «Vídeo relacionado».

## 3. Lo que hemos visto en NUESTROS vídeos
- 001: 1.359 vistas, 23 likes (1,7 %). 004: 630 vistas, 11 likes. Likes bajos (lo que crece: 3–5 %).
- **005 no va peor**: tenía 147 vistas a las 4 horas de publicarse (el 001 tardó 2 días en llegar a 1.359). Hay que
  mirarlo a las 48 h.
- **Primer fotograma** (sacado del vídeo):
  - 005: el muñeco de pie con los brazos arriba sobre fondo azul con cuadraditos. No se entiende que está cayendo por
    un agujero. Y el texto grande «NO BOTTOM» **no estaba en el fotograma 0** (aparecía a los 0,25 s). → **Arreglado** en
    el motor: en los Shorts el texto del gancho sale ya en el primer fotograma.
  - 006: la «bañera» es una franja gris; no se lee como bañera. Se publica mañana; si el «visto» sale bajo, se rehace
    la apertura.
- **Nuestro límite**: la animación es sencilla (estilo juguete). Contra canales con 3D realista solo ganamos si el
  **primer segundo es lo más espectacular del vídeo** (fuego, lava, choque) y la frase suena a mentira.
- La retención exacta no la puedo ver todavía: la API de Analytics está **desactivada** en Google Cloud (ver punto 5).

## 4. Qué se hace (a partir de hoy)
1. **Más disparos**: cada Short es un billete de lotería para salir de la jaula. Pasamos de 1 a **2 Shorts al día**
   (13:00 y 19:00 España), temas distintos cada vez para no parecer repetitivo.
2. **Cada largo → 3 o 4 Shorts-tráiler** con sus mejores momentos (barato: mismo escenario ya hecho) y su enlace
   «▶ Full video». Hecho hoy: **009 «You wouldn't sink in lava»** (→ 008) y **010 «He jumped from space with no
   parachute»** (→ 007), los dos abren con el plano más bestia (sobre la lava / bola de fuego).
3. **Shorts de 25–35 s** (cuanto más corto, más % visto y más bucles).
4. **Diagnóstico con retención** cada 2 días (`diagnostico.py` ya pide retención, vistas «enganchadas» y de dónde viene
   el tráfico; solo falta que actives la API). Lo que funcione se repite; lo que no, se cambia el arranque.
5. Largos: 1 por semana, siempre con 3–4 Shorts que lleven a él.

## 5. Lo que SOLO puedes hacer tú (por orden de impacto)
1. **Activar la API de Analytics** (1 clic, con la cuenta del canal):
   <https://console.developers.google.com/apis/api/youtubeanalytics.googleapis.com/overview?project=694042903098>
   → «Habilitar». Así veo dónde se va la gente en cada vídeo, cada día, sin pedirte capturas.
2. **Vídeo relacionado** en cada Short (Studio → Short → Editar → «Vídeo relacionado»): 001/004/005 → 002,
   006 → 003, 009 → 008, 010 → 007. Es el botón que lleva del Short al largo: la única fuente de horas ahora mismo.
3. Mandarme una captura de **Studio → 005 → Alcance → «Visto vs. deslizado»** cuando tenga 48 h.
4. Aprobar 009 y 010 en el panel cuando salgan en «Aprobar».

## Fuentes
- Requisitos del Programa de Socios: https://support.google.com/youtube/answer/72851
- Cambios de feb. 2027 (8.000 h / 20 M): https://blog.youtube/news-and-events/youtube-partner-program-updates-2027-new-opportunities-earn/ y https://vidiq.com/blog/post/youtube-partner-program-changes-2027/
- Algoritmo de Shorts 2026: https://vidiq.com/blog/post/youtube-shorts-algorithm/
- Contenido «no auténtico» (repetitivo/IA): https://www.tubefilter.com/2026/07/13/youtube-inauthentic-content-monetization-policy-update/
