# La «jaula de las 1.000 visualizaciones» y los largos con 0 visitas

> Diagnóstico con datos REALES del canal (API de YouTube, `data/diagnostico.json`, 4 dic. 2026) y lo que se ha
> cambiado. Las reglas de aquí las comprueba solo `herramientas/gancho.py` (y `producir.yml` no deja producir
> un guion nuevo que no las pase).

## 1. Qué está pasando de verdad

| Vídeo | Tipo | Publicado | Vistas | Likes |
|---|---|---|---|---|
| 001 Kola Superdeep | Short 44 s | 2 dic | 1.346 | 22 (1,6 %) |
| 004 Fosa de las Marianas | Short 53 s | 3 dic | 586 | 11 (1,9 %) |
| 002 Centro de la Tierra | Largo 8:32 | 2 dic | **1** | 0 |
| 003 Todos los planetas | Largo 8:32 | 3 dic | **0** | 0 |

Canal: 1 suscriptor. Todo está **público** y procesado (no hay bloqueo de la API, ni «hecho para niños»).

### Shorts: por qué se paran en ~1.000
YouTube enseña cada Short a un **grupo de prueba** (unos cientos o pocos miles de personas). Desde 2025 cuenta
como «vista» cada vez que empieza a reproducirse, aunque deslicen en el segundo 1. Así que **~1.000 vistas =
el grupo de prueba entero vio el primer fotograma y la mayoría deslizó**. YouTube no lo pasa al siguiente grupo
y el Short muere ahí. Por eso te ha pasado en los 3 canales: no es el canal, es el arranque.

Lo que se ve en los primeros 2 s de 001 y 004 (fotogramas sacados del vídeo):
- **001**: plano general **quieto**, los personajes **de pie**, el «agujero» es una tapita marrón minúscula, y la
  frase es «This is the deepest hole…» (una presentación, no una tensión). En el segundo 3: «The Soviets drilled
  it for almost twenty years» → **historia/fecha** justo cuando se decide si se quedan.
- **004**: el **plató del laboratorio**, los dos de pie, un vaso pequeño. Nada se mueve. Y dura 53 s con
  40 s seguidos sin un solo giro.
- Likes del 1,6–1,9 % (lo normal en Shorts que crecen: 3–5 %).

### Largos: por qué 0
Con 0–1 vistas **no es un problema de retención** (nadie ha llegado a ver el vídeo): es que **nadie hace clic** o
que YouTube casi no lo enseña.
1. **No tienen miniatura propia**: YouTube la rechazó (403) porque el canal **no está verificado**. Sale un
   fotograma al azar → clic casi 0 → YouTube deja de enseñarlo.
2. **Títulos clavados a los de canales gigantes** («What If You Fell Through the Center of the Earth?») en
   temas donde compiten vídeos de millones. Un canal de 1 suscriptor no gana esa búsqueda con el mismo título.
3. **No hay puente Short → largo**: los Shorts tienen 1.900 vistas pero ninguno lleva al largo.
4. (Para los siguientes) El 002 habla del episodio anterior en el segundo 5 («Last time…»): el que llega nuevo
   no lo entiende.

## 2. Reglas del gancho (Shorts) — comprobadas por `gancho.py`
1. **Arrancar en el momento más fuerte**, no en el plató: el primer plano ya es la caída, el aplastamiento, el
   objeto imposible (Saturno en una bañera). Prohibido abrir en `lab`/`estudio`/`vaso`/`reveal` sin acción.
2. **Frase 1 ≤ 14 palabras (2–3 s)** y nunca «This is / There is / So…». Sujeto + acción imposible, o afirmación
   que suena a mentira: «Dummy just jumped into a hole that goes all the way through the Earth.» /
   «Saturn would float in your bathtub.»
3. **Texto grande en el primer fotograma** (≤ 4 palabras) que **añade** algo a lo que se dice («NO BOTTOM»,
   «LIGHTER THAN WATER»).
4. **Nada de contexto en los segundos 3–6** (fechas, historia, «the Soviets…»): eso va al final («it's real»).
5. **Abrir una pregunta en las 2 primeras frases** («But how?», «can't slow down», «until…») que se cierre al final.
6. **Un giro cada ≤ 14 s** («but / until / problem / then / yet…»).
7. **25–40 s** (máx. 50). Se recortan datos, nunca la acción.
8. **Bucle**: la última frase acaba a medias y enlaza con la primera
   («…And this time,» → «Dummy just jumped into a hole…»).
9. El gancho lo dice siempre el narrador.

## 3. Reglas de los largos — comprobadas por `gancho.py`
1. **Título ≤ 50 caracteres** (máx. 60) con la búsqueda + **algo propio** que los grandes no tienen
   («(38 Minutes)», «(Except One)»).
2. **Miniatura**: ≤ 4 palabras que **no repitan el título** (añaden emoción o pregunta).
3. **La primera frase confirma el título** (comparte su palabra clave) en el segundo 1.
4. **Nada de «last time» ni relleno en los primeros 30 s**, y una pregunta abierta en esos 30 s.
5. **Un giro o pregunta cada ≤ 90 s.** Capítulos siempre (≥ 3).

## 4. Qué se ha hecho (4 dic. 2026)
- `herramientas/gancho.py` + paso obligatorio en `producir.yml` (los ya publicados solo avisan).
- **2 Shorts nuevos con el método**, sacados de los largos para que funcionen de tráiler:
  - **005** «What if you jumped into a hole through the Earth?» → lleva al largo 002.
  - **006** «Saturn would float in your bathtub» → lleva al largo 003.
  Llevan `"relacionado"`: la descripción empieza con «▶ Full video: <enlace al largo>».
- **Largos reempaquetados** (título y descripción, con historial en `data/reempaquetado.json` para deshacer):
  - 002 → **What If You Fell Through the Earth? (38 Minutes)**
  - 003 → **How Every Planet Would Kill You (Except One)** · miniatura nueva «WHICH ONE | IS SAFE?»
- Motor: el texto grande ya nunca se sale de la pantalla en vertical; la bañera del 006 se ve de cerca y con
  la cámara acercándose (movimiento desde el fotograma 1).
- `herramientas/diagnostico.py` + workflow «Diagnóstico del canal» (subir `pedidos/diagnostico/*.txt`): estado
  y vistas reales de cada vídeo → `data/diagnostico.json`.

## 5. Lo que SOLO puede hacer el usuario (y es lo que más pesa)
1. **Verificar el canal**: <https://www.youtube.com/verify> (teléfono, 2 min). Sin esto **no hay miniaturas**
   y los largos seguirán con ~0. Luego, en el panel → Vídeos → «🖼 Miniatura» en 002 y 003.
2. **Vídeo relacionado en cada Short** (YouTube Studio → el Short → Editar → «Vídeo relacionado»; la API no
   permite ponerlo): **001 → 002**, **005 → 002**, **006 → 003**, 004 → 002. Es el botón que sale encima del
   título del Short y es el puente principal hacia los largos.
3. **Pantallas finales** en 002 y 003 (Studio → Editor → Pantalla final → «Mejor para el espectador» +
   Suscribirse).
4. Después de 48 h, mirar en Studio → Short → Alcance → **«Visto» vs. «Deslizado»**. Objetivo: ≥ 70 % visto.
   Si 005/006 no lo pasan, el fallo está en los 2 primeros segundos y se cambia eso, no el tema.

## 6. Retención real (YouTube Analytics, 10 dic. 2026) — DÓNDE se va la gente
Curvas de `data/diagnostico.json` (`analitica.retencion`; «quedan» > 1 al principio = gente que repite el bucle;
«vs similares» = percentil frente a Shorts/vídeos parecidos de YouTube: 0,5 = la media).

| Short | dura | a los 3 s | a los 10 s | a los 15 s | peor vs similares | final vs similares | qué se dice entre el 3 y el 15 |
|---|---|---|---|---|---|---|---|
| 005 agujero Tierra | 40 s | 1,39 | 0,88 | 0,73 | **0,49** (4 s) | 0,81 | la misma caída, cada vez más rápido (sin contexto) |
| 013 brainrot | 75 s | 1,13 | 0,89 | 0,74 | 0,42 (16 s) | 0,68 | «Every morning…», catálogo de criaturas |
| 006 Saturno | 40 s | 1,17 | 0,72 | 0,63 | 0,38 (8 s) | 0,78 | explicación de 7 s («weighs less than water») |
| 001 Kola | 44 s | 1,19 | 0,76 | 0,68 | 0,36 (11 s) | 0,63 | «The Soviets drilled it for twenty years…» |
| 004 Marianas | 53 s | 1,14 | 0,68 | 0,64 | 0,30 (11 s) | 0,64 | «The Professor tied it to Dummy…» |
| 014 new kid 1 | 64 s | 1,09 | 0,78 | 0,62 | 0,28 (7 s) | 0,72 | «This morning…» (flash atrás) |
| 012 trabajo 1 | 72 s | 1,00 | 0,65 | 0,61 | 0,16 (37 s) | 0,23 | «This morning…»; el batido no llega hasta el 37 s |

**Conclusión.** El gancho funciona (a los 1-3 s todos están por encima de la media). La gente se va **entre el segundo 3 y
el 15**, y siempre por lo mismo: el guion **para la acción** para dar contexto, contar la preparación, volver atrás
(«This morning…») o explicar las reglas. El único Short que no cae (005) sigue escalando la acción del gancho. Los finales
y el A/B funcionan muy bien (percentil 63-86): **el que llega al segundo 15, se queda**.
Más largos = peor % visto (005, 40 s: 74 %; 014, 64 s: 43 %).

**Largos** (pocas vistas, pero la misma forma): 003 y 007 pierden el **60 % en los primeros 30 s** (percentil 5-22): tras
el gancho pasan al plató a contar «Here's the plan…».

**Reglas nuevas (gancho.py, ERROR):**
1. *Zona de fuga 3–15 s (Shorts)*: prohibido volver atrás («this morning», «last night», «years ago»…), preparar («the
   Professor tied/sends…», «here's the plan»), catálogos («the common ones…»), flash atrás (`recuerdo`, `rotulo`,
   `exterior`), plató sin acción y explicaciones largas (> 5,5 s con «because / weighs / is called…»). Solo la acción del
   gancho escalando; el contexto, después del 15 y en media frase.
2. *Largos nuevos (> 016)*: nada de plató, plan ni historia en los primeros 30 s: 2-3 momentos de la acción escalando y
   luego el plan.
3. Estructura recomendada: **cronológica desde el gancho** (como 005: «Dummy just jumped into a hole…» → cae más rápido →
   el centro…), no «final primero y luego flash atrás» (004, 012, 014).

## 7. El muro de verdad está en el SEGUNDO 0-1 (datos del 13 dic. 2026)
Con 24 vídeos y 15.668 vistas, **todos** los Shorts se paran entre 1.000 y 1.400 (001, 005, 006, 013, 014, 017, 020, 022,
023, 025, 027…), traten de lo que traten. La métrica que lo explica es **visto vs. deslizado** (`engagedViews / views`,
ahora en `data/diagnostico.json → analitica.visto_vs_deslizado`):

| Short | vistas | se queda a verlo | 
|---|---|---|
| 014 chico nuevo 1 | 1.394 | **66 %** (el mejor: abre con la cara de Dummy en grande) |
| 012 trabajo 1 | 89 | 63 % |
| 013 brainrot 1 | 1.421 | 60 % |
| 006 Saturno | 1.247 | 57 % |
| 017 chico nuevo 2 | 1.224 | 53 % |
| 001 Kola | 1.363 | 52 % |
| 022 océano | 1.212 | 49 % |
| 005 agujero Tierra | 1.294 | **44 %** (¡la mejor retención, 74 %, y el peor arranque!) |
| 004 Marianas | 650 | 42 % |
| 010 salto espacio | 865 | 41 % |
| 018 brainrot 2 | 264 | 27 % |

YouTube necesita **≥ 70 %** para pasar un Short al siguiente grupo. Estamos en 40-60 %: **la mitad desliza antes de que
empiece**. Por eso lo del §6 (segundos 3-15) no movió nada: la curva de retención de Analytics solo cuenta a los que
**no** deslizaron, así que parecía que «el gancho funciona». No funcionaba: funcionaba lo que venía después.
Además: **0 compartidos** en 15.000 vistas, y 37 % de las vistas en tablet/TV.

**Qué se ve en el fotograma 0** (sacado de los vídeos publicados): Dummy **pequeño y lejos**, el peligro **no se lee**
(el volcán es un triangulito negro en el horizonte; el agujero negro, un disco negro con un muñeco diminuto), Dummy
**sonriendo** mientras huye, y la imagen casi quieta. El que más retiene (014) es el único con la cara en grande.

**Cambio en el motor (`anim3d/nucleo.js`, `planoGancho`)**, para todos los Shorts nuevos:
- 0-1,2 s: la cámara se acerca a Dummy **en la misma dirección en que la escena lo mira** (el peligro que la escena
  encuadra queda detrás, arriba del cuadro), entra empujando con una ligera inclinación, y a 1,2 s corta al plano de la
  escena (segundo cambio visual dentro del primer segundo y medio).
- Si la frase es de tensión/miedo, Dummy pone **cara de miedo** (ojos muy abiertos, boca de grito, cejas de preocupación)
  en vez de la sonrisa por defecto.
- No se aplica si la escena ya lo tenía cerca (014), si lo mira de espaldas o desde muy arriba/abajo (caídas): ahí se
  queda el plano de la escena. Se apaga con `"gancho_cerca": false` en la línea 01. Largos y miniaturas no cambian.

**Reglas al escribir la línea 01 de un Short** (además de las del §2):
1. La escena de la línea 01 tiene que **enseñar el peligro grande y a Dummy a la vez**. Si el peligro está lejos
   (volcán, tornado), elegir la escena donde ya está encima.
2. `emo` de tensión/miedo en la línea 01 cuando hay peligro (si no, Dummy sonríe).
3. Medir: a las 24-48 h, `visto_pct` del diagnóstico. **< 70 % = el arranque falla**, da igual lo bueno que sea el resto.

**Qué NO es la causa** (comprobado): no hay bloqueo (todo público y procesado), no está marcado para niños, el 88 % de
las vistas con país son de EE. UU./Reino Unido/Canadá (la audiencia que mejor paga), y cada Short recibe su grupo de prueba entero.

## 8. Por qué un 64 % visto sigue en ~1.000 (datos del 14 dic. 2026)
YouTube no mira una sola cifra: compara cada Short con otros parecidos en **varias señales a la vez**, y solo lo pasa
al siguiente grupo si **destaca**. Ser «normal» = quedarse en el grupo de prueba. Nuestros Shorts están en la media o
por debajo en todas:

| Señal | Nosotros (18 Shorts) | Lo que suele hacer falta para salir |
|---|---|---|
| Visto vs. deslizado | 41-66 % (024: ~64 %) | 70-80 % o más |
| % del vídeo que se ve | 50-60 % (Shorts de 35-75 s) | 90-100 % o más (bucle) |
| Duración media vista | **20-29 s, dure lo que dure el Short** | — |
| Retención frente a Shorts parecidos | percentil ~50 (la media) | por encima de la media |
| Me gusta | 1-2,5 % | 3-5 % |
| Comentarios | 0-1 por vídeo | decenas |
| Compartidos | **0 en 18.000 vistas** | algunos por cada 1.000 |

Además, **cada Short vive un solo día**: las vistas de cada día son las del Short nuevo (7-dic: 127; 9-dic: 83) y los
viejos no vuelven a crecer. Público: 25 % de 13-17 años y 37 % de las vistas en tablet o TV.

**Cambios del 14-dic:**
1. **Shorts de 15-25 s** (`gancho.py`: error a partir de 28 s; historias, 40 s). Si la gente ve 20-29 s de todas formas,
   un Short de 20 s se ve entero (100 %) y con el bucle, más de una vez. Primeros: 028 (19 s) y 029 (22 s).
2. **Pregunta del canal en comentario** (`"pregunta"` en el guion; también el voto A/B): `publicar.py` la deja al subir
   y, como al subirlo está privado y YouTube no deja comentar, `diagnostico.py` la deja en cuanto el vídeo es público
   (solo vídeos de los últimos 3 días, una vez). Hay que **lanzar el diagnóstico** después de cada publicación.
3. Plano gancho del §7 en todos los Shorts nuevos.

**Ojo con las cuentas:** el requisito de Shorts es 1.000 suscriptores + 10 M de vistas en 90 días (o 4.000 h de largos).
Con ~1.000 vistas por Short y 3 al día salen ~270.000 en 90 días. Sin un Short que se escape del grupo de prueba no se
llega antes de febrero, por mucho que se suba: el número de Shorts no rompe la jaula, la rompe uno que destaque.

## 9. Lo que de verdad separa un 46 % de un 65 % visto (datos del 20 dic. 2026)
Diagnóstico del 20-dic, 25 Shorts con más de 500 vistas. Los Shorts cortos (19-25 s, desde el 14-dic) se ven casi
enteros (70-92 % del vídeo), pero **se deslizan más**: 41-49 % visto frente a 50-65 % antes. El problema sigue siendo el
segundo 0-1, y no es la duración ni el tema: es **cómo empieza la frase y qué dice el texto grande**.

| Primera frase | Shorts | visto vs. deslizado (media) |
|---|---|---|
| Empieza por «Dummy is / Dummy just…» (3.ª persona, personaje que nadie conoce) | 17 | **46,5 %** |
| Habla al espectador o da una regla de su mundo | 8 | 52,8 % — y los 3 mejores del canal |

Los 3 mejores: 014 «At this school, **your** first lunch table is **your** table. Forever.» (65 %), 013 «In this town,
everyone owns a brainrot…» (60 %), 006 «Saturn would float in **your** bathtub.» (57 %). Los peores: 025, 030, 032, 010
(36-41 %), todos «Dummy is…». Texto grande: los mejores dicen **lo que está en juego con palabras** («ONE TABLE.
FOREVER.», «LOCK YOUR BASE», «LIGHTER THAN WATER»); los peores, **una cifra suelta** («-50°C», «100 MPH ICE», «-4 KM»).
En los fotogramas 0-1 de 036, 042 y 043 Dummy sale de espaldas o con el casco: no hay cara que se lea; en 014 la cara
llorando ocupa medio cuadro.

**Reglas nuevas en `gancho.py` (ERROR, Shorts del 048 en adelante y _v2):**
1. La frase 1 **no empieza por el personaje** (Dummy / el profesor / Otto / Bolt).
2. La frase 1 **habla al espectador** («you / your») o da **una regla del mundo** («In this town… / At this school…»).
   Dummy entra en la frase 2 («But Dummy can't take any…»): el espectador ve en Dummy lo que le pasaría a él.
3. El **texto de pantalla** de la frase 1 tiene **al menos 2 palabras** que no sean unidades: dice qué está en juego o
   abre una pregunta («FREE DIAMONDS?», «LOOK UP», «NO MIRROR»), nunca solo una cifra.
4. La frase 2 no usa «he/his» sin nombrar a Dummy antes.

**Sobre el 90 %:** ningún Short del canal ha pasado del 66 % y los Shorts que se hacen virales suelen estar en el
70-85 % visto. El 90 % es el objetivo, pero el listón que rompe la jaula es **≥ 70-75 %**. Lo que sí puede pasar del 90 %
es el **% del vídeo que se ve** (ya 70-92 % con Shorts de 20 s; con bucle, > 100 %).

**Prueba:** 744, 745 y 747 (_v2 de los Shorts del 20-dic, misma animación y voz, solo cambian el arranque y el texto
grande). Medir `visto_pct` a las 24-48 h contra 041-043 (mismo formato con el arranque viejo).

## Fuentes
- vidIQ — Shorts algorithm 2026: https://vidiq.com/es/blog/post/youtube-shorts-algorithm/
- vidIQ Research (jul. 2026), primeros 10 vídeos: https://vidiq.com/research/youtube-first-10-videos-study/
- Por qué los Shorts se estancan tras 1.000 vistas: https://onlinemarketing.de/social-media-marketing/warum-so-viele-shorts-nach-1-000-views-stagnieren
- Shorts con menos de 1.000 vistas: https://www.ytstudiodesktop.com/blog/shorts-getting-less-than-1000-views
- Ayuda de YouTube, «Visto vs. deslizado» (Studio → Alcance) y miniaturas personalizadas (requieren verificación).

## §10 — Revisión del 25-dic (datos hasta el 22-dic)

- **Arranque nuevo §9** (747, 048, 049, 052): 53 · 50 · 55 · 52 % visto → media 52,5 % frente a ~47 % de los
  arranques «Dummy is…». Mejora de ~5 puntos, pero sigue lejos del 70 %. Todos se quedan en ~1.000 vistas.
- **Dónde se va la gente**: la retención *relativa* (frente a Shorts parecidos) empieza en ~0,60 y cae a 0,35-0,45 entre el
  25 % y el 40 % del vídeo (segundos 5-9: frases 2-3), y luego se recupera. El hueco está en el tramo de la explicación.
- **Mismo plano = peor tramo medio**: Shorts con el mismo plano en las 5 frases (031, 042, 051…) → 0,38 de media en ese
  tramo; con 2 cambios → 0,42; con 3 → 0,44; con 4 → 0,47. Los mejores (044: 0,58; 048: 0,52; 036: 0,50) cambian de plano
  y meten una cifra o un suceso nuevo en cada frase. Regla nueva en `gancho.py` (Shorts ≥ 059): **cada frase cambia de
  plano** (escena, acción o momento).
- **050 (5 vistas) y 051 (67)**: YouTube casi no los enseñó (sin tráfico del feed de Shorts). No hay fallo técnico en el
  archivo (mismo formato que el resto). Pasa a veces (7-dic, 9-dic); no se resube para no arriesgar «contenido repetido».
