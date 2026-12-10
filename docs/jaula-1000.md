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

## Fuentes
- vidIQ — Shorts algorithm 2026: https://vidiq.com/es/blog/post/youtube-shorts-algorithm/
- vidIQ Research (jul. 2026), primeros 10 vídeos: https://vidiq.com/research/youtube-first-10-videos-study/
- Por qué los Shorts se estancan tras 1.000 vistas: https://onlinemarketing.de/social-media-marketing/warum-so-viele-shorts-nach-1-000-views-stagnieren
- Shorts con menos de 1.000 vistas: https://www.ytstudiodesktop.com/blog/shorts-getting-less-than-1000-views
- Ayuda de YouTube, «Visto vs. deslizado» (Studio → Alcance) y miniaturas personalizadas (requieren verificación).
