# Originalidad: cómo no caer en "contenido no auténtico"

## El riesgo real del formato tipo Zach D Films

El formato (animación 3D, "¿qué pasaría si…?", un objeto o situación, 30–60 s, narrador rápido,
una revelación visual y bucle) funciona tanto que tiene **cientos de canales copia**. Eso es
exactamente lo que YouTube busca castigar: muchos vídeos casi iguales, hechos con plantilla, con
voz de IA, sin aportación propia. Lo que nos expone:

1. **Voz IA + plantilla fija** → "genérico o repetitivo".
2. **Temas médicos/cuerpo humano** ("qué pasa si te tragas…", operaciones) con voz IA → roza la
   categoría **"personaje IA + tema sensible"** (salud). No los prohibimos, pero **nunca como
   consejo médico**, siempre con fuente, y que sean minoría.
3. **Largos que solo son recopilaciones de Shorts** → de lo primero que marcan como repetitivo.
4. **Copiar el look** de Zach D Films (mismos personajes grises, misma cámara, mismos títulos) →
   además de repetitivo, no es nuestro. Tomamos el **género**, no su estética.

Importante: **la revisión es del canal entero**, no vídeo a vídeo. Un canal con 50 Shorts de la
misma plantilla cae entero aunque cada vídeo por separado esté bien.

## Las 10 soluciones (por orden de impacto)

### 1. Protagonista fijo propio (lo más importante)
En Zach D Films los humanos son genéricos. Nosotros tenemos **un personaje propio que vive cada
situación** (o la presenta y reacciona): mismo diseño, mismo nombre, misma personalidad en todos
los vídeos. Convierte vídeos sueltos en una **serie**, que es lo contrario de "producido en masa".
→ Hacer `canal/personaje.md` (diseño, rasgos, frases, cosas que nunca haría) y una hoja de
referencia visual para que se vea **igual** en todas las animaciones.

### 2. Ángulo hispano (ver `docs/idioma-y-dinero.md`: si el canal va en inglés, pasa a ser parte de la variedad)
Historias, inventos, lugares, récords y "¿qué pasaría si…?" de **España y Latinoamérica**: el
metro de Madrid, el desierto de Atacama, el volcán de La Palma, el Canal de Panamá, la tomatina…
Los canales en inglés no los cubren, así que es original por definición y con menos competencia.
Objetivo: **≥ 1 de cada 3 vídeos** con ángulo hispano.

### 3. Una voz IA *propia*, no la de serie
La voz IA está permitida; lo que se castiga es la voz robótica leyendo texto sin valor.
- Una voz **diseñada/clonada solo para el canal**, siempre la misma = marca.
- Guiones escritos **para ser hablados**: frases cortas, humor, coletillas del personaje.
- Ajustar entonación por frase (pausas antes de la revelación, énfasis), no exportar en bloque.

### 4. Investigación con fuentes + "dato extra"
Cada guion tiene **1–3 fuentes** en la descripción y termina con un **dato que casi nadie
cuenta**. Separar "comprobado" de "teoría". Esto es la "aportación original" que pide YouTube.

### 5. Rotación de formatos
Nunca más de 3 seguidos del mismo formato (lo vigila `herramientas/repeticion.py`):

| formato | ejemplo |
| --- | --- |
| `que-pasaria-si` | ¿Qué pasaría si cayeras en el Canal de Panamá? |
| `como-funciona` | Cómo se vacía una presa por dentro |
| `historia-real` | El hombre que sobrevivió dentro de un barco hundido 3 días |
| `mito-o-verdad` | ¿De verdad un pelo puede parar una bala? |
| `respuesta-comentario` | Respondemos la pregunta de un suscriptor (Short respondiendo a comentario) |

Y variar también: estructura (empezar por el final, cuenta atrás, comparación), duración,
ritmo y cámara.

### 6. Estilo visual propio ("biblia de estilo")
Paleta de colores, tipo de luz, tipografía de los textos en pantalla, transición propia,
sonido de marca (un "ding" o efecto al revelar). Siempre igual → se reconoce en 1 segundo.
→ `canal/estilo.md`.

### 7. Los largos son contenido nuevo, no recopilaciones
Un largo = un tema a fondo (8–15 min) con guion propio. Si alguna vez hacemos recopilación, debe
llevar **narración nueva que conecte** los segmentos, ranking, opinión o hilo conductor.

### 8. Ritmo de subida humano
Máximo **1 Short al día + 1 largo a la semana** al principio. 5 al día con la misma estructura es
la huella típica de una granja.

### 9. Comunidad visible
Shorts respondiendo comentarios, encuestas en la pestaña Comunidad para elegir el próximo tema,
fijar comentario con pregunta. Demuestra que hay un humano detrás tomando decisiones.

### 10. Pruebas del proceso + transparencia
- Guardar en este repo **guion, fuentes y storyboard** de cada vídeo (y los archivos de proyecto
  donde se puedan). Si un día YouTube revisa el canal, la apelación se gana enseñando proceso.
- Marcar **"contenido alterado o sintético"** cuando la animación sea realista (no penaliza).
- En "Acerca de": quién hace el canal y cómo (guion y dirección humanos, animación con IA).

## Checklist antes de publicar cada vídeo
- [ ] `python3 herramientas/repeticion.py <guion>` sin avisos
- [ ] Sale el protagonista y hace/dice algo propio de él
- [ ] Fuentes en la descripción; nada inventado presentado como real
- [ ] No es consejo médico/legal/financiero
- [ ] Formato distinto al de los 3 últimos
- [ ] Gancho en los 2 primeros segundos + texto en pantalla + final en bucle
- [ ] Etiqueta de contenido sintético si aplica

## Fuentes
- Política oficial YPP / contenido reutilizado: https://support.google.com/youtube/answer/1311392
- Tubefilter (jul. 2026): https://www.tubefilter.com/2026/07/13/youtube-inauthentic-content-monetization-policy-update/
- TechCrunch (jul. 2026): https://techcrunch.com/2026/07/20/youtube-clarifies-policies-around-ai-slop-and-upsetting-videos/
- AIR Media-Tech: https://air.io/en/news-air/how-youtube-treats-ai-in-2026-new-update
- Search Engine Journal: https://www.searchenginejournal.com/youtube-explains-what-can-stop-a-channel-getting-paid
- eWeek: https://www.eweek.com/news/youtube-responds-to-ai-concerns/
