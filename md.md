# md.md — Memoria del proyecto (leer esto primero en cada conversación nueva)

> Este archivo es la memoria entre conversaciones. `CLAUDE.md` hace que Claude lo lea solo al
> abrir este repo. Todo lo que el usuario pida o decida se apunta aquí.

## Qué es este proyecto
Repo: https://github.com/martiroldanmunoz0-cpu/clipping (público).
Canal de YouTube **en inglés** (con pista de audio en español si se puede) con **Shorts + vídeos largos**. Animación 3D explicativa del **género** de
Zach D Films ("¿qué pasaría si…?", "cómo funciona…"), con personajes que interactúan con el
entorno. Voz **IA** que genera el usuario. Claude hace investigación, guiones, ganchos,
títulos/miniaturas, SEO, capítulos, planificación, tono de voz y control de originalidad.

## Instrucciones del usuario (no olvidar nunca)
Cada vez que el usuario dé una instrucción, característica o preferencia, se añade aquí con fecha.
- 2026-12-01 — Referencia: **Zach D Films**. "Que sean cosas así."
- 2026-12-01 — La voz la hace el usuario **con IA**. Claude ajusta el **tono según lo que pase**
  en el vídeo (`herramientas/tono.py` + etiquetas [emoción] en el guion).
- 2026-12-01 — Lo más importante: tener algo **único nuestro** para que YouTube no tumbe los
  vídeos por contenido repetitivo. Le gustan las **10 medidas** de `docs/originalidad.md`.
- 2026-12-01 — Los **personajes interactúan con las cosas y el entorno**, como en Zach D Films.
  Reglas en `docs/interaccion.md`.
- 2026-12-01 — Preocupación: español = menos competencia pero **monetiza peor que EE. UU.**
  (análisis en `docs/idioma-y-dinero.md`; decisión pendiente).
- 2026-12-01 — Quiere que `md.md` guarde todo para poder cambiar de chat sin perder nada.
- 2026-12-01 — **La voz está perfecta** (la voz IA del usuario se queda tal cual).
- 2026-12-01 — **DECIDIDO: canal en INGLÉS** (paga mucho más que Latam), con características
  **únicas y nuestras** para resaltar, que no tumben el canal y poder brillar. Ver `docs/identidad.md`.
- 2026-12-01 — El canal de YouTube aún no está creado.
- 2026-12-01 — Le gusta el concepto de protagonista, pero quiere **VARIOS personajes que
  interactúen entre ellos**, no solo uno.
- 2026-12-01 — De las 8 ideas de `docs/identidad.md` le gustan todas **MENOS el medidor de
  peligro (HUD)**: descartado (como mucho, solo si se propone de otra forma muy distinta).
- 2026-12-01 — **Shorts = para que nos conozcan. Largos = para monetizar.**
- 2026-12-01 — Pidió un **vídeo de prueba de 1 minuto o menos** → hecho: Short 001 "Kola Superdeep"
  (44 s, 2D, voz guía robótica). Pendiente su opinión.
- 2026-12-01 — Opinión de la prueba 001: "está bien", pero **quiere 3D** ("estaría mucho mejor")
  y **más detalles en los fondos**. Tenía críticas de voz y animación, pero se las guardó porque se
  iba a rehacer → preguntarle qué cambiaría cuando vea la versión 3D.
- 2026-12-01 — Le parece bien el Short 001 en 3D con voz clonada.
- 2026-12-01 — **Nombre del canal: "Dummy Tries It"** (@dummytriesit). Ficha en `canal/canal.md`.
- 2026-12-01 — **Crear el canal ya.** Foto de perfil y banner: **solo los 3 personajes** (Dummy, Otto, Bolt).
- 2026-12-01 — Quiere **una página web tipo la de Youtube-auto** y conectar la API de YouTube
  (client id, client secret, token) para subir vídeos, como en Youtube-auto.
- 2026-12-01 — Quiere hacer la puesta en marcha **paso a paso, desde cero, creándolo todo** (cuenta, canal,
  Google Cloud, secrets, panel). Guiarle de uno en uno y esperar su "hecho". Progreso abajo en "Puesta en marcha".
- 2026-12-01 — Panel: añadir **Calendario** de publicación como el de Youtube-auto, y poder **borrar vídeos** y
  **cambiar la hora** de publicación desde el panel (pedido antes de crear el token del panel).
- 2026-12-01 — **Voz: clonar la voz de su audio de muestra** ("lo más parecida posible"), **como se hizo
  en su repo Youtube-auto** (VoxCPM2 + Whisper en GitHub Actions). No quiere generar él las frases.
- 2026-12-02 — Pide **2 vídeos largos y 1 Short más** (generados: guion + voz + animación 3D).
- 2026-12-02 — Quiere en el panel una sección **«Aprobar»** con todos los vídeos pendientes de aprobar y un
  **botón «Publicar»** para subirlos al canal. Pregunta qué tiene que hacer ahora.
- 2026-12-02 — Ha visto los largos y los Shorts: **le gustan**. Cambios pedidos:
  1. **Más calidad / más nítidos.**
  2. **El científico es HOMBRE** ("he", no "she"): un señor con barba y pelo, nada de mujer.
     (Ojo: la línea 56 de 002 habla de Inge Lehmann, mujer real → ese "she" se queda.)
  3. **Quitar el contador «LIVES USED»** de los vídeos.
  4. **Muchísimas más escenas**, sin reutilizar planos: como Youtube-auto (~150 escenas en un largo),
     con muchos más detalles. Shorts también.
  → Decidió **aplazar** 001–004 en YouTube (20–21 dic) y **rehacerlos** con estos cambios.
- 2026-12-02 — El científico **cambia de nombre: Prof. HAZEL → Prof. OTTO** (Hazel sonaba a mujer). En el código las
  variables siguen llamándose `hazel` (interno). La foto de perfil/banner le da igual (no hace falta volver a subirlos).
  **Da el visto bueno** a los cambios (fusionar en main) y que se hagan ya los vídeos.
- 2026-12-02 — Borró él mismo de YouTube 001, 002, 003 y 004 (versiones viejas) desde el panel.
- 2026-12-02 — Quiere **miniaturas MUY buenas** en los largos (que la gente haga clic), **sin errores**, y verlas en el
  panel **debajo del vídeo** en «Aprobar». Bug: publicó 001 y 002 y **no salían de «Aprobar»**.
- 2026-12-02 — (Para los **siguientes** vídeos) Cuando habla **el dron** (u otro personaje) el espectador solo nota un
  cambio de voz y no sabe quién habla. Arreglarlo **bien hecho, nada cutre** (nada de rótulos «ahora habla el dron»).
  Pidió descargar la miniatura del 002.
- 2026-12-02 — Sobre la prueba de «quién habla»: **el narrador en tercera persona se queda SIEMPRE**. Los personajes solo
  hablan (voz cambiada + plano a su cara) **cuando de verdad les toca decir algo**, no en frases del narrador. Le gusta el
  primer plano y que luego cambie de plano, pero **menos tiempo apuntando a la cara**.
- 2026-12-02 — **Aprobada la v2 de «quién habla»** («perfecto, así me gusta»): usarla así en los siguientes vídeos.
- 2026-12-04 — **Problema: «la jaula de las 1000 visualizaciones»** (le ha pasado en 3 canales: los Shorts se quedan en ~1000
  visitas) y **los largos tienen 0 visitas**. Pide investigar cómo salir y **aplicarlo** a Shorts y largos, «bien hecho y
  sin errores». Cree que tiene que ver con el **gancho**.
- 2026-12-04 — **Fusionar en main** la rama de la jaula de las 1.000 (Shorts 005/006, gancho.py, títulos nuevos).
- 2026-12-04 — **El canal YA ESTÁ VERIFICADO.** Pide: analizar por qué la gente **no hace clic** en los largos (la **portada es
  muy importante**, «que te lo curres»), analizar los problemas, y hacer **2 vídeos largos nuevos**.
- 2026-12-04 — **Los vídeos terminados tienen que salir SOLOS en «Aprobar»**, sin tener que decir «fusiónalos». **NO
  fusionar** 007/008 en main. (Hecho: el panel lista también los guiones de las ramas de trabajo que ya tienen vídeo, y
  Publicar/Miniatura/Rehacer se lanzan en esa rama.)
- 2026-12-04 — Permiso para subir a main **solo** pagina.yml + web/index.html (panel automático). Hecho.
- 2026-12-04 — **Portadas**: las de los largos actuales están bien y **NO se tocan** (002, 003, 007, 008). Pero **las de los
  próximos largos no pueden parecerse tanto entre sí**: cambiar de diseño en cada vídeo (escena / duelo / paneles-2 /
  paneles-3; `gancho.py` da error si se repite el del largo anterior).
- 2026-12-04 — **URGENTE: monetizar el canal ya** («esta semana o la que viene»). La retención es nula y los Shorts nuevos
  (005–008) van PEOR (~140 vistas). Da **permiso total** para cambiar lo que haga falta: investigar qué mira el algoritmo,
  buscar ideas, arreglarlo todo.
- 2026-12-04 — Ha **activado la YouTube Analytics API**. Pregunta en qué se le fueron **7 $ de Claude Platform** (créditos de la
  API) si Claude «no ha gastado nada». Pide cambiar lo que haga falta **de los primeros segundos** de los vídeos (no el
  estilo de animación ni el formato).
- 2026-12-04 — **Que NADA gaste de la API de Claude.** Hecho: desactivados (GitHub → Actions → «Disable», reversible) todos
  los workflows con `ANTHROPIC_API_KEY`: canal-simulaciones `alertas.yml`, `ideas.yml`; Youtube-auto `historia`, `largo`,
  `miniatura`, `pedido`, `rehacer`, `rendimiento`, `retencion`, `semanal_montar`. Los que siguen activos no tienen la clave.
  **No volver a activarlos sin que lo pida.** `clipping` no usa la API de Claude.
- 2026-12-05 — **Idea de formato nuevo**: mismo Dummy, pero **historias de la vida** (cotilleos, amor: «¿qué pasaría si Dummy
  se declarara a su crush?»), **sin el profesor ni el dron**, en sitios normales (**escuela**…) con **más personajes**. Al
  final, **2 opciones para que el público elija en comentarios** (obligarles a comentar para saber qué pasa). Lo ha visto
  en TikTok (en YouTube casi no). Pide investigarlo y decir cómo hacerlo.
- 2026-12-05 — **Probar el formato historias** (`docs/formato-historias.md`). Si funciona, hacer también **vídeos largos de
  historias** del mismo estilo. (No eligió nombre ni edad: se usa Lily e instituto, cambiables.)
- 2026-12-05 — Vio el 011 y le parece **«una porquería»**: animaciones pobres, cafetería **sosa**, sin ventanas ni detalles.
  Quiere **muchos más detalles, más escenas, mucha más gente interactuando con el ambiente** (unos comiendo, se giran,
  expresiones), más ambiente. **Rehacerlo** mirando cómo lo hacen otros canales.

- 2026-12-05 — Vio el 011 rehecho y **sigue sin gustarle**: cree que es porque **dura muy poco y el guion está mal hecho**.
  Pide **que dure más y un guion mucho mejor**. → Historias: 45–65 s (gancho.py permite hasta 75 s en `formato: historia`),
  con frases de la carta leídas en voz alta (humor), flash atrás con el error, giro cada ≤ 8 s y final con más tensión.

- 2026-12-05 — El 011 (guion nuevo) **sigue pareciéndole malo**: (1) los personajes parecen llevar **«faldilla»**, un
  cuadrado raro en la cintura → **quitarlo** para que estén mejor hechos; (2) **no usar siempre la misma voz**: buscar
  **voces distintas para cada personaje y situación**; (3) guion, ambiente y detalles: **que me lo curre mucho más**.

- 2026-12-05 — Mandó un vídeo de referencia (historia de instituto de TikTok hecha en un juego de bloques): **a partir de
  ahora los personajes así, de BLOQUES** (piernas, torso y brazos de caja, cabeza cilíndrica con la cara plana dibujada,
  pelo como accesorio, ropa como «textura» de camiseta), **adaptando a los nuestros** (no copiar a su chico de pelo verde).
  Sigue en 3D. **Fondos con mucho detalle y aspecto realista** como en la referencia (suelo de mármol, estanterías, ladrillo,
  tiras LED, cuadros, fondo desenfocado). «Créame un vídeo». Las voces se revisan después; primero este cambio.

- 2026-12-05 — **Todos los guiones narrados por un NARRADOR EXTERNO con la voz principal** (la del usuario). Sin voces
  de personaje: lo que dicen los personajes lo cuenta el narrador en 3ª persona (docs/formato-historias.md; gancho.py avisa).

- 2026-12-05 — Vio el 011 con bloques: **arreglar el pelo** (hay sitios «medio raros»). Va a mandar **más vídeos de
  referencia** y después **rehacer el vídeo** con ellos.

- 2026-12-05 — **No solo historias de amor / de instituto.** Variedad: también los **experimentos** («¿qué pasaría si…?»
  con Dummy, el formato original) y **otras ideas que el usuario irá diciendo**. Alternar formatos (repeticion.py vigila la
  rotación); el estilo nuevo (bloques, fondos realistas, narrador externo, subtítulos de una palabra) vale para todos.

- 2026-12-05 — **Render más rápido: repartir en 8–10 máquinas** (antes 4), siempre que el vídeo salga igual. **NO** bajar
  la calidad del desenfoque/brillo. Hecho: producir.yml usa 1 runner cada 8 s de vídeo (máx. 30).

- 2026-12-05 — Le gusta «muchísimo más» el 011 v4, pero **NO lo va a subir**: guardarlo **como guía** del estilo
  (salida/011, Release video-011-la-carta-parte-1). **La voz cambia en algunos momentos** («raro, no parece normal»):
  revisarlo. **Próximo vídeo: del mismo tipo (historia con narrador, bloques, fondos realistas) pero de OTRO tema.**

- 2026-12-05 — Se va a crear también un **canal de TikTok** (de momento NO hacemos nada ahí). Ha visto que funcionan
  **juegos de moda** y **memes antiguos/nuevos** (p. ej. el meme del conejo ruso «Patrick»). Pide **otro vídeo formato
  «In this town…»** (narrador explica las reglas de un pueblo: «In this town, Dummy has to steal…») **sobre la moda de
  «Steal a Brainrot»** (Roblox). Hacerlo con criaturas y mundo PROPIOS al estilo brainrot (no copiar el juego ni su arte).

- 2026-12-05 — Pregunta si al darle a **publicar** puede salir **a la vez en TikTok y YouTube**. Respuesta: sí, añadiendo
  TikTok (Content Posting API) al workflow publicar.yml; pendiente de que cree la cuenta de TikTok y la app de desarrollador.
- 2026-12-05 — Crea la app de TikTok for Developers (organización «Dummy Tries It»). **Autoriza subir a main** los archivos
  de TikTok (verificación web tiktokSBLE8….txt, herramientas/tiktok.py, workflow «Conectar TikTok», docs/tiktok.md). Guía: docs/tiktok.md.
- 2026-12-06 — **TikTok conectado** (sandbox; permisos user.info.basic, video.publish, video.upload; token guardado en
  TT_REFRESH_TOKEN). Los vídeos subirán en PRIVADO hasta pedir la revisión/auditoría de TikTok.
- 2026-12-06 — En el 012 **la voz se sigue notando que cambia** entre frases: «que no cambie». Aclara: que no sea
  monótona, pero **los Hz (tono) y el timbre no cambian nunca**; solo efectos de situación cuando la historia lo pida
  (ej. **frío → tiembla, nervioso → tartamudea**; «si se necesitan más, más»). Hecho: herramientas/timbre.py (ecualiza
  cada frase al timbre de narrador.wav, solo >250 Hz), emociones sin cambio de tono/EQ (solo velocidad y volumen),
  efectos nuevos frio, nervioso (tartamudeo), llorando, jadeando, gritando, borracho, radio, lejos, eco; el clonador
  elige la toma por timbre (≤2.5 dB) y con semilla fija.
- 2026-12-06 — Escucha la muestra: **sigue cambiando de normal a grave** (seg. 13–18). Causa: la corrección de tono
  (rubberband) y la ralentización de «misterio» la bajaban, y el clonador mete tramos roncos/graves. Hecho: fuera la
  corrección de tono y las ralentizaciones; clonar_voz.py rechaza tomas con >12 % de tramos graves (<80 % del tono de
  la referencia), 7 intentos. Regeneradas las frases malas del 012 (7) y del 013 (9).
- 2026-12-06 — Publica 012 y 013 pero **no aparecen en TikTok**. Causa: TikTok responde
  «unaudited_client_can_only_post_to_private_accounts» (app sin auditar + cuenta pública). Hecho: si pasa eso,
  tiktok.py manda el vídeo a la **bandeja de borradores** de TikTok (inbox) y el usuario lo publica desde la app;
  «Conectar TikTok» tiene campo «guion» para subir solo un vídeo a TikTok.
- 2026-12-06 — TikTok: el usuario pone la cuenta en **privado** al publicar; así salen en su perfil en privado
  (PUBLISH_COMPLETE, ya funciona: 012 y 013 subidos) y él los pasa a público. **No quiere pagar nada más.**
- 2026-12-06 — **Series largas**: cada serie no dura 5 vídeos, sino **muchas partes (20+)** para que la gente siga
  entrando. Y en «In this town…» **no explicar el juego** (ya lo conocen): empezar con **«In this town, to survive you
  have to…»** y crear sensación de peligro/supervivencia. Reglas y mapas de las dos series en docs/formato-historias.md.
- 2026-12-06 — **No mezclar**: los **vídeos largos siguen siendo de ciencia/experimentos**; los **Shorts = Dummy como
  sujeto de prueba en la vida** («What if Dummy got a job?»): le pasan cosas y va tomando decisiones (A/B) parte a
  parte. Los Shorts ya hechos se quedan. Ver docs/formato-historias.md «Reparto del canal».
- 2026-12-06 — **Ritmo**: un **vídeo largo cada 2 días** (ayer se subió uno → hoy no); los días sin largo, **2 Shorts**.
  «Genera el Short que creas conveniente» → 014 «What if Dummy was the new kid? (Part 1)» (serie chico-nuevo, motor
  escuela; etiqueta «TEST: NEW KID · PART 1» arriba; A: sentarse con Lily / B: con Chad). 3 series de Shorts en rotación
  (trabajo, brainrot, chico nuevo) para que cada una tenga sus votos antes de su parte siguiente.
- 2026-12-06 — **Antes de hacer nada, mirar el CALENDARIO** (data/publicados.json en main, campo «publica») para saber
  si hace falta ese vídeo y qué hueco ocupa. No generar vídeos que no tengan hueco.
- 2026-12-06 — «Vale el del océano y el de hoy de la escuela también»: 015 «What If Dummy Sank to the Bottom of the
  Ocean?» (largo, para el lun. 7-dic) y 014 (escuela, hoy). **Vigilar las series abiertas**: hay 3 (trabajo, brainrot,
  chico nuevo) → no abrir ninguna más; con los datos de 24–48 h cerrar la más floja con una parte final.
- 2026-12-07 — «¿Por qué no se sube el vídeo largo?» (015 falló 3 veces al publicar). Causa: YouTube rechaza
  descripciones con `<` o `>` (había «>8 tons» en las fuentes). Arreglado en `publicar.py` (`limpiar()`) y relanzado.
- 2026-12-07 — «Tienes que hacer los vídeos de **mañana y pasado**»: mirar el calendario, ver qué toca cada día y
  empezar a hacerlos (8-dic y 9-dic).

- 2026-12-07 — **Votos A/B** (dados por el usuario): 014 chico-nuevo → **A (SIT WITH LILY)**; 013 brainrot → **B (KEEP
  WALKING)**. Las partes 2 siguen esas opciones. «¿No puedes leer tú los comentarios?» → no: el token de YouTube no tiene
  el permiso `youtube.force-ssl` (403); hay que regenerar `YT_REFRESH_TOKEN` con ese scope (docs/CONFIGURACION.md §3) y
  el diagnóstico diario contará los votos solo.
- 2026-12-09 — Confirma: **el canal YA está verificado** (quitar ese pendiente). «Hazme lo que toque **hoy, mañana y
  pasado mañana**» → mirar calendario y producir: hoy 9-dic (largo 016 ya programado + 1 Short), 10-dic (2 Shorts: 010 +
  uno nuevo), 11-dic (largo nuevo + 1 Short).
- 2026-12-10 — Pide **analizar en qué momento se va la gente** de los vídeos y Shorts y **hacer algo para mejorarlo**
  (ofrece acceso a YouTube Analytics: ya lo tenemos, `diagnostico.py` lee la curva de retención de cada vídeo).
- 2026-12-10 — **«Hazlo más corto»** y más ideas para subir mucho las visitas. Hecho: Shorts de ciencia máx. 40 s (ideal
  25-35), historias máx. 50 s (gancho.py); 019 (42 s), 020 (34 s) y 022 (37 s) recortados y relanzados.
- 2026-12-10 — Aprueba las ideas para subir visitas: **(1) 3 Shorts al día** (13:00, 19:00 y 23:00 España = 7:00, 13:00 y
  17:00 Nueva York); **(2) acción desde el segundo 1**, nada de contexto/recuerdos (gancho.py zona de fuga); **(3) Shorts en bucle**
  (la última frase enlaza con la 1.ª; gancho.py avisa); **(4) tráiler en Short de cada largo** con `relacionado`; **(5) largos
  que empiezan en acción** (sin laboratorio en los primeros 30 s); **(6) listas de reproducción por serie** + voto A/B en la
  descripción y comentario de voto (`herramientas/listas.py`, al publicar y en cada diagnóstico); **(7) cerrar series flojas**
  (trabajo/primer-dia: no hay parte 2) y repetir lo que funciona (chico nuevo, brainrot, desastres/miedo).
- 2026-12-10 — Duda de las **23:00** para el 3.er Short (le parece tarde). **Series: seguimos solo con la del chico
  nuevo** (chico-nuevo); el resto de Shorts, ciencia/tráileres. El usuario sube él mismo desde el panel cuando le diga
  que las versiones nuevas (cortas) están listas.
- 2026-12-10 — **Si lo que pide el usuario no va a funcionar, o lo que propongo yo es más correcto, DECÍRSELO** (con
  razones y datos, y solo si de verdad tengo razón). Si después de eso insiste, se hace como él dice.
- 2026-12-10 — **Series activas: solo 2 — chico nuevo (chico-nuevo) y brainrot (in-this-town-brainrot)**. El resto, cerradas.
  Horarios aceptados: 3 Shorts/día a las 13:00, 19:00 y 23:00 España. Subidos: 022 hoy 23:00, 020 el 11-dic 13:00.
- 2026-12-10 — **Cambio: brainrot también cerrada** (no encaja con el canal, que es de curiosidades «what if…»). **Única serie
  activa: chico nuevo.** Datos que lo apoyan: brainrot 1 = 1.421 vistas pero parte 2 = 263; chico nuevo 1.393 → 1.221 (aguanta).
- 2026-12-11 — «Genera los vídeos de mañana, sábado y domingo con todo lo nuevo» (ya tenemos el 019). Hecho: largo 021
  agujero negro + Shorts 023 (tráiler agujero negro), 024 (espagueti), 025 (tráiler centro de la Tierra), 026 (tráiler
  planetas), 027 (volcán: peor que la lava). Chico nuevo parte 4 cuando haya votos del 019.
- 2026-12-11 — **Largos: 2 por semana** (no 1 cada 2 días). Cree que el problema de los largos es la portada → mejorarla.
  **Cuando estén los vídeos, súbelos yo (Claude) en los días y horas que toquen** (permiso para lanzar publicar.yml).
- 2026-12-11 — Datos de Studio del largo 007 (caída desde el espacio, ~50 vistas): **1.000 impresiones, CTR 3,5 %,
  duración media 1:02 (12 %)**. Diagnóstico: falla la portada (CTR bajo; lo normal 4-10 %) y sobre todo la retención (12 %
  → YouTube deja de enseñarlo). Portada de 007 cambiada el 11-dic: comparar CTR en una semana.
- 2026-12-12: «¿por qué no has publicado la parte 3 del chico nuevo?» → la 019 no estaba subida (dimos por hecho que la
  subía el usuario y no se comprobó). Regla: comprobar SIEMPRE en publicados.json que cada vídeo del calendario está
  subido, y subirlo yo si no. 019 programada sáb 12 16:00 (https://youtube.com/shorts/0qjMCDF7Xhk).
- 2026-12-13 — **«La jaula de las 1.000 tiene que desaparecer ya. Haz lo que haga falta, sin errores.»** Está harto de
  repetirlo. Hecho: diagnóstico con datos de hoy (docs/jaula-1000.md §7): el muro está en el **segundo 0-1** (solo se
  queda el 40-60 %, hace falta ≥ 70 %), no en el 3-15. Motor: **plano gancho** en los Shorts (Dummy cerca + peligro detrás
  + cara de miedo, 0-1,2 s). Diagnóstico: `visto_vs_deslizado` por vídeo.

- 2026-12-13 — «Sí, pásalo a main y rehaz el 024»: autoriza fusionar esta rama en **main** (memoria al día para las
  sesiones nuevas) y **rehacer el Short 024** con el arranque nuevo, en su mismo hueco (lun 14-dic 13:00 España).
- 2026-12-14 — «El de Black Hole tiene 64-65 % y sigue en la jaula de las 1.000; sigue mirando y añade lo que haga falta
  para llegar a más gente; ve imposible monetizar antes de febrero. Mira el calendario: hoy solo hay 1 Short; qué falta
  (Shorts diarios y largos de la semana). Primero la jaula.» Hecho: docs/jaula-1000.md §8 (Shorts 15-25 s, pregunta en
  comentario), 028 y 029 para hoy 19:00 y 23:00.
- 2026-12-15 — «Las visualizaciones han bajado en picado: arregla lo que convenga, genera los vídeos de mañana y pasado
  mañana y súbelos.» Bloqueado: esta sesión perdió el permiso de escritura en GitHub (403 al subir y al lanzar workflows).
  El usuario reconectó GitHub (la misma cuenta) y se retomó la tarea.
- 2026-12-17 — «Vale» a la propuesta: **pasar a 1 vídeo largo por semana** (sábado 19:00) y centrarse en Shorts.
  «Prepara ya los vídeos de mañana y pasado mañana, y súbelos» (vie 18 y sáb 19).
- 2026-12-19 — **Encargo «editor y estratega» (subir CTR y retención) con 4 REGLAS que mandan sobre todo lo anterior:**
  1. **NO tocar las animaciones** (herramientas/anim3d: ep/*.js, nucleo.js, entornos.js, insertos.js, tiempos, easing,
     estilos, assets). Si un cambio lo exige → parar y preguntar. (Incluye las cámaras: se acabó arreglar encuadres en ep/*.js.)
  2. **No salirse del formato**: mismo estilo, paleta, tipografía, voz, estructura y duración aproximada.
  3. **NO subir, publicar ni cambiar nada en YouTube sin su confirmación expresa** (sustituye al permiso de publicar
     solo). Lo ya programado (041–043 del 19-dic) se deja como está.
  4. Antes de modificar, copia o rama de git. Las versiones nuevas se renderizan con sufijo `_v2` sin pisar las originales.
  Pasos: 1) entender el proyecto (hecho, OK dado) → 2) diagnóstico por vídeo (hook, ritmo, estructura, título/miniatura,
  con datos de retención) → 3) cambios (hook directo, recortar relleno, re-hooks, textos/sonido) + tabla por vídeo →
  4) 3 miniaturas 1280×720 por vídeo LARGO en `miniaturas_nuevas/<vídeo>/` con 2–3 títulos cada una y recomendación
  para «Probar y comparar» → 5) prioridades y hábitos. Esperar su OK entre pasos antes de modificar archivos de vídeo.
- 2026-12-19 — Paso 1 «OK, sigue al Paso 2». Paso 3: eligió **«Largos v2 y miniaturas»** (los 7 largos; los Shorts no).
- 2026-12-19 — «Avísame cuando estén renderizados y los reviso, pásamelos aquí»: los vídeos para revisar se le envían en el chat (archivo), no solo el enlace.
- 2026-12-19 — **«Aprobar los v2»**: aprueba el contenido de los 7 largos v2 (702-721) tal cual. Confirmado: **subir 1 v2 por sábado a las 19:00 desde el 26-dic** (702, 703, 707, 708, 715, 716, 721 → 26-dic … 6-feb) y **poner cada original en OCULTO** cuando salga su v2 (data/v2.json + ocultar.yml).
- 2026-12-20 — **«Los últimos 3 vídeos publicados no han ido bien. El objetivo es que MÁS DEL 90 % de los que ven nuestros
  vídeos se queden. Arregla, añade o haz lo que haga falta.»** (está harto de repetirlo). Hecho: diagnóstico 20-dic
  (docs/jaula-1000.md §9): 041-043 en 742-868 vistas; desde los Shorts de 20 s el visto baja a 41-49 %. Causa con datos:
  abrir con «Dummy is…» = 46 % de media; hablar al espectador / regla del mundo = 53 % y los 3 mejores (57-65 %); texto
  grande con solo una cifra. Reglas nuevas (ERROR) en gancho.py para Shorts ≥ 048 y _v2; _v2 de los Shorts de hoy
  (744, 745, 747) con el arranque nuevo, pendientes de su OK para sustituir a 044/045/047. Dicho con datos: 90 % visto
  no lo tiene casi ningún Short; el listón que rompe la jaula es ≥ 70-75 %.
- 2026-12-20 — **«Cambiar los 3 Shorts»** (044/045/047 → 744/745/747). Respondió a las 20:06 España: 044 y 045 ya eran
  públicos, así que solo se cambia el 047 por el 747 (23:00); 744 y 745 quedan sin publicar a la espera de lo que decida.
- 2026-12-20 — **744 y 745: guardarlos SIN publicar** (no subirlos; son casi iguales a 044/045 ya públicos).
- 2026-12-21 — «Revisa si los vídeos están yendo bien o no; si hay que cambiar algo más, cámbialo. **Haz los vídeos
  nuevos y sube vídeos para hoy y mañana**» (permiso expreso para publicar los Shorts del 21 y 22-dic).
- 2026-12-22 — «Haz los Shorts del miércoles y súbelos» (permiso expreso para publicar los 3 del mié 23-dic).
- 2026-12-22 — «Haz los Shorts del jueves y súbelos» (permiso expreso para publicar los 3 del jue 24-dic).
- 2026-12-25 — «Analiza cómo han ido los vídeos, qué ha podido fallar y cómo arreglarlo; con eso genera los vídeos nuevos
  con todos los arreglos y **súbelos automáticamente**. Mira qué días faltan (si falta un día antes, hazlo también).»
  (permiso expreso para publicar los Shorts que falten).
## Decisiones tomadas
- 2026-12-19 — «Prepara los Shorts del domingo 20» → 044 diamantes (13:00), 045 dentro del tornado (19:00), 047 nuca en el agujero negro (23:00; el 046 rayos del volcán se descartó: escena de noche demasiado oscura y arreglarla exige tocar la animación), con escenas ya existentes; se le pasan para revisar y NO se suben sin su OK.
- **Nicho:** animación 3D "¿qué pasaría si…?" con **protagonista propio fijo**. Misterios e
  historia real = uno de los 5 formatos. Ver `docs/nicho.md`.
- **Originalidad:** 10 medidas en `docs/originalidad.md`. Antes de grabar un guion:
  `python3 herramientas/repeticion.py <guion>`.
- **Interacción:** acción física cada 2–3 s, causa → consecuencia visible, el entorno reacciona,
  reacción facial en cada giro, final en bucle. `docs/interaccion.md`.
- **Guiones:** siempre con `guiones/PLANTILLA.md` (tabla por plano: voz [emoción] / acción /
  interacción / entorno / cámara / sonido).
- **Algoritmo** (`docs/algoritmo.md`):
  1. Shorts: los 2 primeros segundos deciden (visto vs. deslizado). Empezar en la acción, texto en
     pantalla, final que hace bucle con el inicio.
  2. Largos: título + miniatura como una unidad; la promesa se confirma en los primeros 30 s;
     un giro cada 60–90 s. Nunca recopilaciones de Shorts sin contenido nuevo.
  3. Búsqueda: 3 búsquedas objetivo por vídeo, en título + 2 primeras líneas de descripción +
     dichas en el primer minuto. Capítulos siempre.
  4. Evitar: consejo médico, crímenes recientes, política, tragedias. Salud = minoría y con fuente.
  5. Ritmo: **2 Shorts/día** (13:00 y 19:00 España, temas distintos) + 1 largo/semana con 3–4 Shorts-tráiler (desde 2026-12-04, `docs/plan-monetizar.md`).
  6. Los Shorts sirven para crecer; el dinero lo dan los largos.
- **Herramientas:** skills de Jake Schincariol (`youtube-agent-skill`, MIT) en
  `.claude/skills/yt-*`: `/yt-script`, `/yt-package`, `/yt-seo`, `/yt-shorts`, `/yt-chapters`,
  `/yt-viral`, `/yt-retention`, `/yt-edit`, `/yt-plan`, `/yt-comment`, `/yt-audit`.
  `hookscore.py` y `title.py` están calibrados en inglés.

## Voz
- **Clonación (método Youtube-auto):** referencia `assets/voz/narrador.wav` (21,6 s de su muestra,
  seg. 32,8–54,4 de `assets/voz/original.mp3`) + `narrador.txt` (lo transcribe Whisper la 1.ª vez).
  `herramientas/clonar_voz.py` (VoxCPM2 + Whisper, 3 intentos por frase) corre en GitHub Actions
  (`.github/workflows/voz.yml`) porque aquí huggingface.co está bloqueado. Se lanza subiendo
  `pedidos/voz/<guion>.txt`; el bot sube `salida/<ep>/voz/NN.wav` + `informe.txt` al repo.
  Después: `git pull` → `voz.py --sin-tono` → `sfx.py` → `anim3d/render.js`.
- Muestra (2026-12-01, 89 s): voz IA, -14,4 LUFS (bien), solo 2 pausas (rápida, estilo Zach),
  rango dinámico **3 LU = monótona**.
- `herramientas/tono.py voz.mp3 mapa.txt salida.mp3` → aplica emociones por tramo (tono,
  velocidad, volumen, EQ), pausas dramáticas y normaliza a -14 LUFS. Demo en `audio/demo/`:
  rango pasó de 3 a 6,9 LU. `--pausas` encuentra los puntos de corte; `--emociones` lista las 11.
- Mejor aún: generar cada frase con su emoción en el programa de voz IA (mismas etiquetas
  [emoción] del guion) y usar `tono.py` para retocar.
- Pendiente: el texto del audio de muestra (no se pudo transcribir: red bloqueada) y saber qué
  programa de voz usa el usuario.

## Estructura
```
md.md                       ← este archivo (memoria)
CLAUDE.md                   ← obliga a leer y actualizar md.md
docs/algoritmo.md           ← cómo funciona el algoritmo
docs/nicho.md               ← nicho, referencia, ideas, qué evitar
docs/plan-monetizar.md      ← requisitos reales (1.000 subs + 4.000 h o 10 M Shorts; se DOBLA el 1-feb-2027), qué mira el algoritmo, plan
docs/jaula-1000.md          ← POR QUÉ los Shorts se paran en ~1.000 y los largos en 0 (datos reales) + reglas de gancho
herramientas/gancho.py      ← control de gancho/retención (obligatorio; producir.yml no produce guiones nuevos que no lo pasen)
herramientas/diagnostico.py ← vistas y estado REAL de cada vídeo (workflow diagnostico.yml → data/diagnostico.json)
herramientas/reempaquetar.py← cambia título/descripción de vídeos ya subidos (workflow reempaquetar.yml)
docs/originalidad.md        ← 10 medidas anti contenido repetitivo + checklist
docs/interaccion.md         ← cómo interactúan los personajes + prompt por plano
docs/idioma-y-dinero.md     ← español vs inglés, RPM, pistas de audio múltiples
docs/CONFIGURACION.md       ← crear canal, credenciales de Google, secrets, panel, auditoría
web/index.html              ← panel (GitHub Pages): Aprobar (pendientes + ✓ Publicar), Calendario (semana/mes), Vídeos (Producir/Publicar/🗑),
                              Programados (🇪🇸/🇺🇸), En marcha, Canal. Cambiar hora y Eliminar = reprogramar.yml / eliminar.yml
.github/workflows/         ← producir.yml (vídeo completo), publicar.yml (YouTube), pagina.yml (panel), voz.yml
herramientas/publicar.py    ← subida programada a YouTube (API, privado + publishAt)
canal/marca/                ← avatar.png y banner.png (3 personajes; `node herramientas/anim3d/marca.js canal/marca`)
docs/produccion.md          ← pipeline guion → voz → efectos → animación → vídeo
canal/personajes.md         ← reparto The Lab (Dummy, Prof. Otto, Bolt)
herramientas/voz.py, sfx.py, anim/ ← producción de vídeos (anim/ = 2D antiguo)
herramientas/anim3d/        ← motor 3D (Three.js): nucleo.js (personajes, bucle, PLANOS), entornos.js (lab, estudio,
                              océano), insertos.js (12 planos intercalados), ep/<motor>.js (kola, tierra, planetas, marianas),
                              render.js (--trozo/--unir/--portada/--planos = hoja de contactos; sale a 1440p)
herramientas/guion_md.py    ← genera el guion .md (plantilla) desde el .json
docs/identidad.md           ← lo único nuestro en inglés: protagonista, contador de vidas, HUD, real proof
herramientas/repeticion.py  ← compara un guion con los anteriores
herramientas/tono.py        ← cambia el tono de la voz por tramos
guiones/PLANTILLA.md        ← plantilla de guion por planos
guiones/shorts/ largos/     ← un .md por vídeo
audio/demo/                 ← demo de tono
canal/voice.md              ← perfil de voz (los skills lo leen) → ~/.claude/youtube/voice.md
.claude/skills/             ← skills yt-*
third_party/                ← licencia MIT del skill original
```

## Al empezar una conversación nueva
```bash
mkdir -p ~/.claude/youtube && cp canal/voice.md ~/.claude/youtube/voice.md
```

## Puesta en marcha (guiada)
- [x] 1. Cuenta de Google + canal Dummy Tries It + verificación + foto/banner/descripción
- [x] 2. Proyecto de Google Cloud + YouTube Data API v3
- [ ] 3. Pantalla de consentimiento OAuth (publicada) + ID de cliente y secreto
- [ ] 4. Refresh token (OAuth Playground, eligiendo el canal Dummy Tries It)
- [ ] 5. Secrets en GitHub (YT_CLIENT_ID, YT_CLIENT_SECRET, YT_REFRESH_TOKEN)
- [ ] 6. GitHub Pages (Source: GitHub Actions) + token del panel
- [ ] 7. Primera publicación de prueba (Short 001) + formulario de auditoría

## Pendiente
- [ ] **Dom 27-dic: Shorts del 27 (3) + diagnóstico** (programados hasta el sáb 26). Mirar si los ≥ 059 (cambio de plano por frase) mejoran el tramo de los segundos 5-9. → `visto_pct` de 747 y 048-052 (arranque §9) frente a 036-045 (45-55 %).
      Si ≥ 60 %: seguir; si no, probar el arranque en historia (014 = 65 %). 051 (Urano) es el más flojo a la vista.
- [ ] **747 programado (sustituye al 047).** Lun 21-22: diagnóstico y comparar `visto_pct` de 747 y 044/045 con 041-043.
      744/745: guardados sin publicar (decisión del usuario, 20-dic). No subirlos.
- [ ] Preguntar al usuario (toca animación, regla 1): fotograma 0 del plano gancho sale un plano lejano/lavado (043), y en
      los arranques Dummy sale de espaldas o con casco sin cara que se lea (036, 042).
- [ ] **Largos v2 programados** (1 por sábado 19:00): 702 26-dic, 703 2-ene, 707 9-ene, 708 16-ene, 715 23-ene,
      716 30-ene, 721 6-feb. ocultar.yml (sáb 19:37 y 22:37) pone el original en oculto cuando su v2 es público:
      comprobar el 26-dic que ocultó 002 (_2fqxX6_ajk). El largo nuevo «del sáb 26» queda sustituido por el 702.
- [ ] Miniaturas nuevas (miniaturas_nuevas/README.md): A/B «Probar y comparar» solo con su OK.
- [ ] **Calendario** (3 Shorts/día 13:00·19:00·23:00 + 2 largos/semana mié y sáb 19:00): lun 14 → 024 13:00 ✓, 030 19:00 ✓, 029 23:00 ✓.
      Mar 15 → 031 13:00 ✓, 032 19:00 ✓; el de las 23:00 no se hizo (se recuperó el acceso a GitHub a las 22:00).
      Mié 16 → 033 vaso 13:00 ✓, 038 paja 19:00 ✓, 035 Júpiter 23:00 ✓. Jue 17 → 037 agujero lento 13:00 ✓, 034 túnel 19:00 ✓,
      036 avión 23:00 ✓ (los 6 programados y comprobados en publicados.json). Vie 18 → 009 lava 13:00, 039 Marte 19:00, 040 camioneta tornado 23:00. Sáb 19 → 041 luces del abismo 13:00,
      042 capa más fría 19:00, 043 viento de Neptuno 23:00 (los 6 programados ✓ y comprobados en publicados.json).
      Dom 20 → faltan 3 Shorts. Próximo largo: sáb 26 19:00. 1 largo/semana (sáb 19:00) desde ahora.
      **Falta el largo del mié 16 (19:00)**: ninguno en marcha (propuesto al usuario centrarse en Shorts; sin respuesta).
- [ ] Rape abisal (028): modelo nuevo y luego producirlo.
- [ ] **Mié 16-dic: diagnóstico → `analitica.visto_vs_deslizado` del 024 nuevo** (y de cada Short nuevo con el plano gancho).
      ≥ 70 % = la jaula se rompe; si no, cambiar la escena de la línea 01, no el tema.
- [ ] **Calendario 11–14 dic (propuesto, el usuario aprueba en el panel)**: vie 11: 020 13:00 (subido), 019 23:00.
      Sáb 12: 025 13:00 · **largo 021 19:00** · 023 (tráiler, después del largo) 23:00. Dom 13: 027 13:00 · 026 19:00 ·
      chico nuevo parte 4 23:00 (si hay votos del 019; si no, 024). Lun 14: 024 + lo que falte. Ojo: 021 se lanzó dos
      veces (la 2.ª con el arreglo del horizonte): esperar a la 2.ª antes de aprobar.
- [ ] Largos: 2/semana (miércoles y sábado 19:00). Portadas nuevas estilo «héroe» (Dummy enorme asustado + 2 palabras +
      la amenaza detrás) en 002, 003, 007, 008 y 021 (`miniatura_antes` guarda la vieja). 015 y 016 se quedan como estaban.
      Mirar en Studio impresiones y CTR de los largos en unos días (la API no da el CTR).
- [ ] **3 Shorts al día** (aprobado 10-dic): producir 3 guiones/día (ciencia en bucle + series A/B + tráiler de largo).
      Panel: `nextSlot` (web/index.html en main) solo propone 13:00/19:00 → pedir permiso para tocar main y añadir 23:00;
      mientras, elegir 23:00 a mano en «Publicar».
- [ ] Serie trabajo (primer-dia, 012) cerrada: no hacer parte 2.
- [ ] **Retención (10-dic)**: la gente se va entre el segundo 3 y el 15 (contexto/flash atrás). Regla «zona de fuga» en
      gancho.py (docs/jaula-1000.md §6). A los 2-3 días, comparar con Analytics los Shorts nuevos (019, 020, 022) con los viejos.
- [ ] Largo 021 agujero negro: motor `ep/agujero.js` hecho (sin probar); falta guion (con la regla de 30 s) y producirlo.
- [ ] Usuario: aprobar en «Aprobar» 019 (new kid 3), 020 (tráiler tornado) y 022 (tráiler océano, rehecho 10-dic).
- [ ] **Calendario 8–9 dic** (rama claude/affectionate-bohr-j8gdn7, todo en producción, revisar al acabar y aprobar):
      8-dic: Shorts **017 new kid parte 2** (A: Lily → invitación a la fiesta; A/B: GO TO THE PARTY / STAY WITH LILY) y
      **018 brainrot parte 2** (B: sigue andando → persecución, plátano, láser; A/B: SET A TRAP / HIDE THE PIZZA), 13:00 y 19:00 España.
      9-dic: largo **016 tornado** (20:00 UTC) + 1 Short: **trabajo parte 2** en cuanto haya votos del 012 (se publica hoy).
- [x] `YT_REFRESH_TOKEN` regenerado con `youtube.force-ssl` (8-dic): el diagnóstico ya lee comentarios y cuenta votos A/B
      (`data/diagnostico.json` → `votos` por vídeo). 013: B 4–0 · 014: A 3–0 (coincide con lo dicho). 012: aún sin comentarios.
- [x] 015 océano producido y revisado (voz 100–128 Hz, planos arreglados). Publicación relanzada el 7-dic (fallaba por «>» en la descripción). Siguiente largo: mié. 9-dic (mirar calendario).
- [ ] Series: 3 abiertas (trabajo, brainrot, chico nuevo). A las 24–48 h comparar vistas/votos y cerrar la más floja.
- [ ] 011 «La carta» parte 1 en producción → revisar, aprobar. A las 24 h contar votos A/B y escribir la parte 2 (012) con la
      opción ganadora. Comparar «visto vs. deslizado» y comentarios con los Shorts de ciencia. Si funciona: largos de historias.
- [ ] **Usuario: activar la YouTube Analytics API** (https://console.developers.google.com/apis/api/youtubeanalytics.googleapis.com/overview?project=694042903098)
      → luego relanzar Diagnóstico: `diagnostico.py` ya pide retención, vistas enganchadas y tráfico por vídeo.
- [x] Shorts 009 (lava → 008, 36 s) y 010 (espacio → 007, 37 s) producidos con zoom de entrada y revisados (rama claude/sweet-feynman-c21uwk).
- [ ] Usuario: aprobar 009 y 010 en «Aprobar» (huecos 13:00 / 19:00 España).
- [x] 006 rehecho (bañera legible) y re-subido: id QvQxut0oab0, se publica 5-dic 18:35 UTC (el privado viejo borrado).
- [ ] Usuario: «Vídeo relacionado» 009 → 008 y 010 → 007. Captura de «Visto vs. deslizado» del 005 a las 48 h.
- [ ] Objetivo: monetizar **antes del 1-feb-2027** (después piden el doble). 2 Shorts/día; 3–4 Shorts-tráiler por largo.
- [x] Canal verificado (2026-12-04) y miniaturas nuevas de 002 y 003 (estilo paneles) puestas en YouTube.
- [x] **007 «Dropping a Crash Test Dummy From Space»** (8:07) y **008 «Dropping a Crash Test Dummy Into a Volcano»**
      (8:18) producidos y revisados (Release `video-<guion>`).
- [x] 007/008: NO fusionados (el usuario no quiere). El cambio del panel (pagina.yml + web/index.html) se subió a main con
      permiso (2026-12-04, solo esos 2 archivos): los vídeos de las ramas de trabajo salen solos en «Aprobar».
      Ojo: si se cambian publicar.yml / miniatura.yml / producir.yml en main, cambiarlos igual en la rama (se lanzan desde allí).
- [ ] Usuario: mandar captura de Studio → Analytics → Alcance de 002/003 (impresiones y CTR): la API no da esos datos.
- [ ] Shorts-tráiler de 007 y 008 (como 005/006) con `"relacionado"`.
- [ ] **Usuario: «Vídeo relacionado» en Studio** (la API no lo permite): 001→002, 004→002, 005→002, 006→003. Y pantallas finales en 002/003.
- [x] 005 y 006 producidos (39 s cada uno, voz clonada + 3D, revisados). Vídeo en gh-pages y Release `video-<guion>`.
- [x] Rama fusionada en main (2026-12-04). [ ] Publicar 005/006 desde «Aprobar», 1/día. A las 48 h mirar
      «Visto vs. deslizado» (objetivo ≥ 70 %).
- [ ] Lanzar «Diagnóstico del canal» cada pocos días para ver las vistas reales (subir `pedidos/diagnostico/<fecha>.txt`).
- [x] 001–004 rehechos con el motor nuevo (1440p, profesor Otto con barba, sin LIVES USED, 17/169/172/24 planos).
      Voz nueva de las 4 frases «he» OK (Whisper 100 %).
- [ ] Usuario: revisar 003 y 004 en el panel → «Aprobar» y pulsar ✓ Publicar (001 y 002 ya subidos).
- [ ] Usar `habla` (v2 aprobada) en los próximos guiones (frases cortas de Bolt/Otto/Dummy en 1.ª persona, ver PLANTILLA).
- [ ] Publicar 001–004 (desde el panel). Largos: 1/semana; Short: máx. 1/día.
      Los largos a calidad completa (1080p, ~350 MB) están en Releases `video-<guion>` (GitHub no admite >100 MB
      en gh-pages); el panel muestra una copia a 720p. `publicar.yml` sube la de la Release.
- [ ] Usuario opina sobre la prueba 001 y sobre el reparto "The Lab" (`canal/personajes.md`:
      DUMMY muñeco indestructible + PROF. OTTO científica + BOLT dron cámara).
- [x] Voz clonada del Short 001 generada (9/9 frases, Whisper 82–100 %) y vídeo 3D rehecho con ella.
- [ ] Usuario opina sobre cómo suena la voz clonada y la animación 3D.
- [ ] Usuario: crear canal + credenciales siguiendo `docs/CONFIGURACION.md` (secrets YT_CLIENT_ID,
      YT_CLIENT_SECRET, YT_REFRESH_TOKEN en el repo; Pages con Source = GitHub Actions; token del panel).
- [ ] Enviar formulario de auditoría de la API de YouTube.
- [ ] Comprobar que Settings → Pages → Source = **GitHub Actions** (al crear gh-pages se activó en modo
      rama) y relanzar «Actualizar panel». Desde la sesión de Claude no se puede abrir github.io.
      → `salida/001/voz/01.mp3…09.mp3` y se rehace el vídeo (`docs/produccion.md`).
- [x] Estilo: **3D** (decidido por el usuario). Fondos con mucho detalle.
- [ ] Crear el canal de YouTube (nombre, logo, banner, "About") cuando esté el protagonista.
- [ ] Comprobar en YouTube Studio si hay audio multiidioma (pista en español).
- [ ] Usuario: qué programa de voz IA usa (la voz ya está aprobada).
- [ ] Diseñar el protagonista → `canal/personaje.md` (nombre, aspecto, personalidad, coletillas).
- [ ] Biblia de estilo visual → `canal/estilo.md` (paleta, luz, tipografía, sonido de marca).
- [ ] Usuario: qué herramienta usa para animar (afecta a cómo escribir los prompts por plano).
- [ ] Lista de 20 temas y primer lote: 1 largo + 5 Shorts.
- [ ] Validar con datos (`/yt-viral`) — vidIQ sin créditos el 2026-12-01.

## Registro
- 2026-12-25 — Análisis (datos hasta 22-dic, docs/jaula-1000.md §10): el arranque §9 sube el visto de ~47 % a 52,5 %
  (747 53, 048 50, 049 55, 052 52), insuficiente; la retención relativa se hunde en los segundos 5-9 y es peor cuanto
  menos cambia el plano → regla nueva en gancho.py (≥ 059): cada frase cambia de plano. 050 (5 vistas) y 051 (67) casi no
  se repartieron (sin feed de Shorts), sin fallo en el archivo. Guiones 059-064 para vie 25 y sáb 26 (todos con 4 cambios
  de plano): 062 no saldrías en China, 061 lava en el mar, 063 aurora, 059 pez fantasma, 060 ventanas y tornado, 064
  atardecer azul en Marte. Sáb 26: Shorts a 13:00, 16:00 y 23:00 (el largo 702 va a las 19:00).
  Programados: vie 25 → 062 3P6uvss5JKY 13:00 · 061 zZaBs9DJn4M 19:00 · 063 awZjTMjXxTA 23:00; sáb 26 → 065 BdUcflVG8A4 13:00
  (Mercurio, sustituye al 059: el pez fantasma salía casi negro y sin cara) · 060 Jt9NF239zHY 16:00 · 064 Lm8apXSwSnY 23:00.
  Arreglos al revisar: 063 arranque en 'caida' + pantalla_y 440 (el texto tapaba el altímetro) y final en caida/buscar
  (el plano 'aurora mirar' en las frases 1 y 4 deja a Dummy fuera); voces rehechas 061/01 (134 Hz), 062/02 (91), 063/04-05
  (90/98, luego 175 → 121). 059 queda sin publicar.
- 2026-12-22 — Shorts del jue 24 programados: 057 -T_mzWqriZg 13:00 (piedra pómez que flota) · 056 SXU8l0lManE 19:00
  (velocidad máxima al caer) · 058 mI0Ktfi81E0 23:00 (anillos de Saturno). Al revisar: 056 arranque en 'caida' (de cara) con
  pantalla_y 440 (en 'avion' el texto tapaba el altímetro); 058 en 'anillos' + accion surf (la escena sin surf pinta
  «280,000 KM WIDE / ~10 M THICK» y tapa el texto grande; solo se deja en la frase 3) y gancho_cerca false. Voces rehechas:
  056/02 (88 → 131 Hz, se dejó), 058/02 y 04. Diagnóstico 22-dic (datos hasta 19-dic): 041 48 %, 042 52 %, 043 38 %;
  vistas 045 = 1.652, 747 = 995. Fusionado main en la rama (calendario 048-055).
- 2026-12-22 — Shorts del mié 23 programados: 053 O1AT7dWYXvc 13:00 (agujero negro gigante, «no notarías el borde») ·
  054 P940Zj_bJ8U 19:00 (tornado = tren sin vías) · 055 AmygCYE-mW4 23:00 (Titanic, 2,5 h de bajada). Al revisar: 053 y 054
  arrancan ahora con el peligro visible detrás de Dummy; 055 arranca con el casco crujiendo (el pecio sale oscuro y lejos en
  vertical). Voz: la frase 1 del 055 no salía bien (100 → 94 → 137 → 89 Hz); se dejó la 1.ª toma (100 Hz).
- 2026-12-21 — Programados (publicados.json en main): 048 JMz2ZpfV0jI lun 21 19:00 · 049 6RnaC8cjjIc lun 21 23:00 ·
  052 E38CUU5A74g mar 22 13:00 · 050 SrDOPFPn6uE mar 22 19:00 · 051 feGvMlhCH6I mar 22 23:00 (España). Revisados uno a uno:
  052 rehecho (en la escena 'centro' la cabeza sale cortada en vertical → arranque en el túnel); 050 arranque cambiado a la
  nube piroclástica (Dummy quieto en ceniza = flojo) y texto GLASS CLOUD; voces de 048/02, 049/02-05, 050/01-02 rehechas.
  Ojo: el clonador saca frases sueltas a 95-133 Hz (normal 105-124); se rehace la frase cuando sale de ese rango.
- 2026-12-21 — Diagnóstico (Analytics llega con 2-3 días de retraso: último día con datos = 18-dic): 036-040 siguen en
  45-55 % visto (arranque viejo). Vistas: 045 = 1.462 en 20 h (el mejor de la semana), 044 = 1.035, 043 = 546. 747 aún sin
  datos. Shorts nuevos con las reglas §9: 048 tornado te lanza, 049 sangre verde, 050 ceniza de cristal, 051 noche en Urano,
  052 flotar en el centro → hoy 19:00/23:00 y mañana 13:00/19:00/23:00 España. Branch: fusionado main (calendario con 747).
- 2026-12-20 — 047 (B_2Hra1qGVM) borrado de YouTube y 747 programado hoy 23:00 España: https://youtube.com/shorts/XB6SsJNKBLc. Ojo: en main, data/publicados.json aún lista el 047 (eliminar.yml guardó solo en esta rama). 744/745 sin publicar.
- 2026-12-20 — 744, 745 y 747 renderizados (Release video-<guion>) y enviados al usuario; 747 línea 03 rehecha (131 Hz → 100 Hz). Esperando su OK para cambiar 044/045/047 en YouTube.
- 2026-12-20 — Diagnóstico nuevo, §9 en docs/jaula-1000.md, reglas §9 en gancho.py y PLANTILLA, guiones 744/745/747 (_v2 de 044/045/047, voz copiada de las frases que no cambian) lanzados a producir.
- 2026-12-20 — «Sí»: programar 044 (13:00), 045 (19:00) y 047 (23:00) del dom 20.
- 2026-12-19 — Shorts del dom 20 producidos y revisados: 044 diamantes, 045 dentro del tornado, 047 nuca agujero negro (046 descartado por oscuro). Pendientes de su OK para programarlos (13:00, 19:00, 23:00).
- 2026-12-19 — v2 aprobados y subidos en programado (publicados.json sin duplicados): 702 GxhjbvVyNSM, 703 e3qdGodjWNQ,
  707 siQf4HDkluQ, 708 DzekGrxsb-8, 715 WNGESZ7A7n4, 716 U3WRNgMP_kY, 721 3qS9sbcjbwY. Nuevo: data/v2.json,
  herramientas/ocultar_originales.py, .github/workflows/ocultar.yml. Ojo: publicar.yml intenta TikTok y responde 403
  (app sin auditar): no se publica nada allí.
- 2026-12-19 — Paso 3/4 del encargo: `herramientas/crear_v2.py` crea los guiones v2 (702, 703, 707, 708, 715, 716, 721):
  fuera el plató/plan de los primeros 30 s, relleno recortado, re-ganchos; voz original reutilizada, solo frases nuevas
  con voz nueva; sin tocar animaciones. 21 miniaturas (3 por largo) con títulos y recomendación de A/B.
- 2026-12-17 — Shorts 009 (recortado a 20 s), 039–043 producidos, revisados fotograma a fotograma y programados (vie 18, sáb 19).
  Incidencias: (1) torch 2.16 quitó torch.jit.script → VoxCPM fallaba en todas las voces; fijado torch==2.15.0 y
  torchaudio==2.11.1 en producir.yml y voz.yml. (2) Arreglos de imagen: camioneta visible desde el fotograma 0 (tornado.js),
  lámpara que se apaga en el segundo 1 (oceano.js), cámara vertical de «congelar» en caída (cielo.js), Dummy dentro del
  cuadro con viento en Neptuno (planetas.js). (3) 039 se subió 2 veces (dos procesos lanzaron publicar): borrada la copia
  sUbxyYL2Phg; eliminar.py/eliminar.yml aceptan ahora `video_id` para borrar solo una copia. Regla: un solo proceso
  que publique, y comprobar publicados.json después.
- 2026-12-15 (noche) — Diagnóstico de la «caída en picado»: NO es general. Solo 029 estrellas fugaces se hundió
  (242 vistas en 23 h, 1 like); 030 granizo 1.003 en 27 h, 031 Venus 680 en 9 h, 032 lava 697 en 3 h (más rápido que
  nunca). 029 abría con Dummy flotando y los meteoros lejos: sin amenaza visible en el segundo 0 → no repetir ese tipo de
  apertura. Revisión fotograma a fotograma: 034 decía «digging» y Dummy CAE (texto cambiado + voz rehecha), cámaras
  verticales arregladas en tierra.js (túnel) y cielo.js (avión «pasar»/«congelar»), y `pantalla_y` (nucleo.js) para bajar
  el texto grande cuando pisa un marcador (036, 037). Ojo: publicar.yml en cola solo guarda 1 pendiente → lanzar de uno en uno.
  Guiones nuevos 033–038 (15–23 s, sin avisos en gancho.py, texto propio ≤ 24 % parecido salvo derivados).
- 2026-12-14: **jaula, 2.ª ronda** (docs/jaula-1000.md §8): la gente ve 20-29 s de cualquier Short → Shorts de 15-25 s
  (gancho.py: error > 28 s; historias > 40 s); pregunta del canal en comentario (`"pregunta"`; publicar.py al subir y
  diagnostico.py cuando ya es público, vídeos de ≤ 3 días); diagnóstico con edad/sexo/suscritos/por día; apt-get
  tolerante en los workflows (un 403 de Microsoft tumbó un montaje). Encuadres verticales arreglados (Dummy se salía
  del cuadro): meteoros (cielo.js), superficie (planetas.js), campo (tornado.js), colada (volcan.js).
  Nuevos: 029 estrellas fugaces (hoy 23:00), 030 granizo (hoy 19:00), 031 día en Venus y 032 lava lenta (martes).
  **028 rape abisal APARCADO**: el modelo del rape es una bola gris, no se entiende (tampoco en el largo 015) → hacer un
  rape de verdad (boca, dientes, señuelo) antes de usarlo.
- 2026-12-13: rama fusionada en **main** (md.md de main ya al día). **024 rehecho** con el gancho nuevo (agujero negro
  enorme detrás y el cuerpo estirándose hacia él desde el segundo 0; antes, un muñeco diminuto tumbado), el viejo
  borrado de YouTube (estaba privado) y el nuevo programado en su hueco: **lun 14-dic 13:00 España**,
  https://youtube.com/shorts/6QNi2dBTT-Y. Pendiente: mirar su `visto_pct` el mié 16-dic (diagnóstico) → objetivo ≥ 70 %.
- 2026-12-13: **jaula de las 1.000, causa real**: visto vs. deslizado 27-66 % en todos los Shorts (objetivo ≥ 70 %), 0
  compartidos en 15.668 vistas. Los fotogramas 0 tenían a Dummy pequeño/lejos, el peligro ilegible y Dummy sonriendo.
  `nucleo.js planoGancho` (Shorts, línea 01, 0-1,2 s; se apaga con `"gancho_cerca": false`), `diagnostico.py`
  calcula `analitica.visto_vs_deslizado`. Probado en local con 027, 023, 005, 025, 020 y 014 (014 no cambia).
  OJO: md.md de **main** estaba parado en el 4-dic (lo nuevo estaba solo en la rama gifted-thompson): las sesiones
  nuevas empezaban sin memoria → por eso «se lo dice veces y veces». Esta rama ya lo trae todo.
- 2026-12-11: largo 021 agujero negro (guion de 50 líneas, ≈5 min, acción en los primeros 30 s, miniatura «escena»
  SPAGHETTI; motor `ep/agujero.js` probado y arreglado: cámaras, horizonte, datos 2 cm / 25 M km / Voyager 1).
  Shorts 023-027 con motores existentes (agujero, tierra, planetas, volcan) y `"insertos": false` (sin planos de relleno).
  024 y 027 fallaron en producir: les quité la 'pantalla' de la frase 1 y gancho.py la exige. Ojo: NO quitar nunca el
  texto de pantalla de la frase 1; si se tapa con un marcador, ocultar el marcador (hecho en volcan.js). Relanzados.
  Programados TODOS: 025 sáb 12 13:00 · largo 021 sáb 12 19:00 (portada NO WAY OUT) · 023 sáb 12 23:00 ·
  027 dom 13 13:00 · 026 dom 13 19:00 · 024 lun 14 13:00. El 021 falló una vez por lanzarlo 2 veces a la vez
  (conflicto al guardar la voz): no lanzar nunca el mismo guion dos veces seguidas.
- 2026-12-10: **retención con YouTube Analytics** (ya funcionaba: `diagnostico.py`). Todos los Shorts caen a su peor nivel
  vs. similares entre el s 3 y el 15 por contexto/preparación/flash atrás; el 005 (acción continua) no. Largos: -60 % en
  30 s al pasar al plató. Regla nueva en gancho.py (zona de fuga 3–15 s; largos > 016 sin plató en 30 s). 022 reescrito en
  orden cronológico y relanzado. 019/020/022 producidos el 9-dic (Releases).
- 2026-12-07: largo 016 «Dropping a Crash Test Dummy Into a Tornado» (motor ep/tornado.js) en producción. Shorts 017
  (escuela: escena «mesa» con Sam, Priya, la planta Kevin e invitación) y 018 (brainrot: planos nocturnos nuevos) escritos,
  revisados en fotogramas y en producción. Pantalla A/B: «MOST VOTES = PART N» según `parte` (voz.py la pasa al timeline).
- 2026-12-07: **015 no se subía**: `HttpError 400 invalidDescription` por el carácter «>» («>8 tons per square inch») en las
  fuentes. `publicar.py` ahora limpia `<`/`>` (→ ‹ ›, ≤ ≥) en título y descripción y la recorta a 5.000 bytes (también vale
  para `reempaquetar.py`); guion 015 corregido («over 8 tons»). Rama `claude/affectionate-bohr-j8gdn7` = rama de trabajo + main.
- 2026-12-06 (4): **Voz de largos sin perder trabajo**: la voz de 015 se canceló (2 de 10 partes pasaron de 120 min por
  los reintentos de tono). Ahora la voz va en **20 partes** (240 min máx.), cada parte **sube lo hecho aunque se pase de
  tiempo**, y producir.yml tiene `voz_de_run` (id de un run anterior) para aprovechar las frases ya generadas.
- 2026-12-06 (3): **Largo 015 océano**: motor nuevo `ep/oceano.js` (laboratorio, barco con grúa, bajada con color y luz
  según profundidad, medidor a la derecha, buceador, medusas, rape, cachalote, pecio, esqueleto de ballena, pepino de
  mar, fosa, vasos de corcho, pez caracol, anfípodos, bolsa de plástico). Portada estilo **duelo** «40 M FINE → 10,900 M
  CRACK» (alterna con paneles-3 de 008). gancho.py OK.
- 2026-12-05 (6): **Pelo arreglado + 3 referencias nuevas** (historias largas de TikTok con personajes de bloques):
  pelo en una carcasa que encaja en la cabeza (antes quedaba dentro y asomaba piel) para los 7 peinados; **subtítulos de
  UNA palabra grande en el centro** (`window.CAP_PALABRA`); **etalonaje de cine** (brillo/bloom suave, viñeta, saturación
  y tinte por escena); **planos generales de sitios** (`"exterior": true` en la línea): calle de noche con la casa de
  Dummy (ventana encendida, farolas, niebla, coche, luna) e instituto por la mañana (ladrillo, cartel, bandera, autobús,
  alumnos llegando). 011 rehecho con todo esto.
- 2026-12-05 (5): **Estilo nuevo: personajes de BLOQUES + fondos realistas** (vídeo de referencia del usuario).
  `nucleo.js`: makeDummy ahora es de cajas redondeadas (piernas .95, torso .44×.8, brazos .8, cabeza cilíndrica) con la
  **cara dibujada en textura** (ojos/cejas/boca/mofletes según mood, mouth, gesto; caché por expresión) y `vestir()` (ropa
  como textura: liso, rayas, cuadros, chaqueta con corbata, sudadera; falda plisada solo en chicas). Mismo API y poses.
  Dummy sigue amarillo con gorra negra y diana; en el insti lleva sudadera azul, vaqueros y zapatillas rojas.
  Realismo: `TXR` (mármol con vetas, madera con veta y nudos, ladrillo, yeso, friso, alfombra), `ambiente()` (reflejos
  RoomEnvironment) y `registrar({ dof })` = fondo desenfocado (BokehPass, foco donde mira la cámara).
  Escuela: comedor y pasillo con mármol pulido; habitación con suelo de madera, friso, pared lila, **tira LED**, cuadros.
  `ep/prueba.js` + `render.js --motor prueba` = galería de personajes para revisar diseños.
- 2026-12-05 (4): **011 v3**: (1) sin la placa negra de la cintura (nucleo.js) y cadera del color del pantalón (escuela.js);
  (2) **voces propias**: `herramientas/voces_personajes.py` diseña con VoxCPM2 (descripción) una voz para dummy, lily, chad,
  alumna y alumno → `assets/voz/<pj>.wav/.txt` (una vez; luego `clonar_voz.py` clona cada frase desde su referencia y deja
  `<id>.propia` para que `voz.py` no le aplique filtro). Job `voces` nuevo en producir.yml. El narrador sigue siendo la voz
  del usuario. Ojo: el Dummy de los Shorts de ciencia también usará su voz nueva al regenerar voz. (3) guion con diálogo
  (17 frases, ~60 s: Chad lee la carta con su voz, alumnos reaccionan, Lily y Dummy hablan) y **escena nueva `habitacion`**
  (noche: escritorio con flexo, 14 bolas de papel, móvil 2:07, cama, pósters, guirnalda, ventana con luna y ciudad);
  Chad `asomar` (se asoma por detrás de Dummy); `hablantes` en registrar() para que hablen otros personajes.
- 2026-12-05 (3): **011 con guion nuevo** (57 s, 13 frases): Chad lee la carta («my battery drops to one percent», «P.S. I sit
  behind you every day»), flash atrás (la escribió a las 2 de la mañana, le temblaban las manos → taquilla de Chad),
  Dummy habla 2 veces («I'm going to go live in the trash can now», «Maybe? Yes. Hi.»), Lily pregunta «Did you write that?»
  y le da una nota «Don't let Chad see it», pero Chad ya se está asomando. A: OPEN IT NOW / B: HIDE IT. Bocadillo de Chad
  (`dice_quien`). gancho.py: historias hasta 75 s.
- 2026-12-05 (2): **011 rehecho (escuela v2)** tras «porquería»: comedor con 3 ventanales (cielo, árboles, sol y rayos,
  persianas, plantas), luces de techo, banderines, «GO TIGERS!», barra de comida con cocinera, máquinas expendedoras,
  tablón, reloj, carteles, papeleras, pared de entrada con puertas y taquillas de colores; 2 mesas largas + 1 redonda con
  bandejas y comida; **28 alumnos** con pelo/ropa variados que comen, beben, charlan, se ríen, miran el móvil, hacen cola
  y reaccionan (boca abierta, señalan, graban con el móvil, cuchichean, se levantan) + corro de pie alrededor de Dummy;
  cejas y rubor para las expresiones; planos de reacción de alumnos entre frase y frase (`EPI.planos` en nucleo.js:
  la escena elige sus planos). Pasillo con taquillas, puertas de clase, vitrina, fuente y alumnos.
- 2026-12-05: **formato historias** (`docs/formato-historias.md`): motor `ep/escuela.js` (comedor con 2 mesas y 10 alumnos que
  giran la cabeza hacia quien toque —`mirar`—, pasillo de taquillas con flash atrás sepia —`recuerdo`—, pantalla final
  `eleccion` con tarjetas A/B + «COMMENT A OR B · MOST VOTES = PART 2»). Personajes con el esqueleto de Dummy
  (`makeDummy({col, dark, target, cap})` exportado; el Dummy de siempre no cambia): **Lily** (rosa, coleta castaña con lazo,
  falda morada; habla con bocadillo `dice`), **Chad** (azul, pelo rubio en pinchos, chaqueta roja) y 10 alumnos. Cámaras:
  general / frente (por encima del hombro de Chad) / cerca / lily / chad. `gancho.py`: en `formato: historia` la parte 1
  exige `eleccion {a,b}`, última escena `eleccion` y «Comment»; giro cada ≤ 8 s. Short **011 «La carta» parte 1** (≈30 s).
- 2026-12-04 (noche 2): **Analytics activada.** 001: 1.328 vistas, solo 693 «enganchadas» (**52 % se queda**; objetivo ≥ 70 %),
  28 s de media (64 %), retención 1,20 → 0,76 entre el s 3 y el s 9 (la frase de contexto), 39 % al final. Tráfico: 97 % del
  feed de Shorts, 33 de búsqueda. Público: EE. UU. 442, Reino Unido 296 (buen RPM). Las cifras de 002–008 tardan 1–2 días.
  **Los 7 $ de Claude Platform** no son de este repo (no usa la API de Claude): son de **canal-simulaciones**, workflow
  `alertas.yml` («vigía de noticias», claude-opus-5-5, ~200.000 tokens/llamada, **2 veces cada día laborable** → ~1 $ cada
  vez: 7,86 $ del 30-nov al 4-dic según su `data/gasto.json`). Youtube-auto también usa la API (`retencion.yml` diario).
  **Primeros segundos (motor):** zoom de entrada 1,14 → 1 en 0,9 s en la frase 1 de los Shorts; texto del gancho en el
  fotograma 0; bañera del 006 rehecha (agua a ras, borde, grifo, azulejos, suelo, cámara desde arriba acercándose).
  006 en re-producción (luego: eliminar el privado programado y volver a subirlo al mismo hueco, 5-dic 18:35 UTC).
- 2026-12-04 (noche): **plan para monetizar** (`docs/plan-monetizar.md`). Datos: 3 subs, 1.950 vistas; 005 = 147 vistas a las
  4 h (no va peor, es nuevo); 007 publicado, 006/008 programados para el 5 dic. vidIQ sin créditos ni canal conectado.
  `diagnostico.py` ampliado con YouTube Analytics (falla con 403 hasta que el usuario active la API). Motor: en los Shorts el
  texto del gancho sale ya en el fotograma 0 (antes entraba a los 0,25 s). Shorts nuevos 009 «You wouldn't sink in lava»
  (volcan, formato mito-o-verdad) y 010 «He jumped from space with no parachute» (cielo, como-funciona), probados en vertical.
- 2026-12-04: **por qué no hay clics** (`docs/portadas.md`, datos de `herramientas/competencia.py` → `data/competencia/`): el
  nicho «what if / how long would you survive» está lleno de clones IA con el MISMO título (2–167 vistas); las portadas que
  ganan enseñan **qué le pasa al personaje** o **comparan en paneles**; las nuestras eran Dummy con brazos arriba, amarillo
  sobre amarillo y texto enorme. Hecho: modo `"paneles"` en `miniatura.js` (primer plano automático `cerca`/`frente`,
  etiqueta de color arriba, palabra de consecuencia abajo, efectos calor/fuego/hielo, último panel gris con «?», o `cam`
  propia), portadas nuevas de 002 y 003 en YouTube. Títulos con giro de marca: **«Crash Test Dummy»** (nadie lo usa).
  **2 largos nuevos**: 007 caída desde la ISS (motor `ep/cielo.js`: órbita, capas de la atmósfera, aurora, reentrada,
  meteoros, caída con cielo/suelo según la altura, globo estratosférico, avión, tormenta, red de Aikins; 79 frases ≈ 8:50) y
  008 volcán, 7 mitos (motor `ep/volcan.js`: lago de lava con shader, erupción con rayos, nube piroclástica, colada, ceniza,
  pómez, lava en el mar; 77 frases ≈ 9:00). Arreglo del motor: el cielo que sigue a la cámara se actualizaba tarde y se
  recortaba (cúpula negra). `MON` (monitores del lab) exportado en `entornos.js`. Producidos los dos (runs 47299477195 y
  47299450300, OK): 007 = 8:07, 008 = 8:18; fotogramas revisados, el gancho arranca en plena acción (ISS / cuerda sobre lava).
- 2026-12-04: **portadas de 007/008 negras en el panel**: se produjeron con el guion aún con `"paneles": []` (las portadas
  se añadieron después del lanzamiento). Rehechas con miniatura.yml en la rama (OK). `gancho.py` ahora da ERROR si la
  miniatura está vacía (no se puede producir así).
- 2026-12-04: **jaula de las 1.000** (`docs/jaula-1000.md`). Datos reales por la API: 001 = 1.346 vistas, 004 = 586, 002 = 1,
  003 = 0, todo público, 1 suscriptor. Causa Shorts: primer fotograma quieto en el plató + frase de presentación + contexto
  en el segundo 3 → el grupo de prueba desliza. Causa largos: sin miniatura (canal sin verificar), títulos iguales a los de
  canales enormes, sin puente desde los Shorts. Hecho: `gancho.py` (obligatorio en producir.yml para guiones nuevos),
  Shorts 005 (agujero que atraviesa la Tierra → 002) y 006 (Saturno flota → 003) con el método, campo `"relacionado"`
  (descripción con «▶ Full video»), títulos nuevos de 002 «What If You Fell Through the Earth? (38 Minutes)» y 003 «How
  Every Planet Would Kill You (Except One)» (miniatura «WHICH ONE | IS SAFE?»), texto grande que nunca se sale en
  vertical, bañera del 006 de cerca. `repeticion.py` no compara un Short con su propio largo «relacionado».
- 2026-12-02: **quién habla** (para los siguientes vídeos): campo `"habla": "bolt"|"otto"|"dummy"` en la línea →
  voz propia derivada de la clonada (`tono.py` VOCES; Bolt agudo + altavoz + «bi-bip» SENAL; Otto grave; Dummy agudo),
  `voz.py` guarda `env` (volumen 30/s) → `nucleo.js` abre la frase en **primer plano del que habla** (en su decorado; si
  no está, su plano propio), boca/barba de Otto o anillo de luz+lente de Bolt al ritmo de la voz, y subtítulos de su
  color. Nada de rótulos. Regla en `guiones/PLANTILLA.md`. Prueba: `salida/miniaturas/prueba-quien-habla.mp4`.
- 2026-12-02: v2: primer plano **corto** solo al empezar la frase del personaje (1,3 s largos / 1,1 s Shorts) y luego la
  escena; la cámara elige un ángulo sin nada delante de la cara (rayos). Prueba con narrador + 3 frases (guion
  `guiones/pruebas/900-prueba-habla.json`, no sale en el panel) → `salida/miniaturas/prueba-quien-habla-v2.mp4`.
- 2026-12-02: **miniaturas nuevas** (`anim3d/miniatura.js`): fondo del episodio sin personajes y con colores vivos + Dummy
  GRANDE con brazos arriba en pánico, contorno blanco y halo de color + 2 líneas de texto enormes (una en amarillo) +
  flecha roja opcional; nunca tapa la esquina de la duración. Se ajusta con "miniatura" en el guion (linea, cam, dx,
  zoom, texto "A|B", amarillo, flecha, desde, cara, casco, halo, brillo). Workflow `miniatura.yml` + botón «🖼 Miniatura»
  / «Rehacer» en el panel (la rehace y la pone en YouTube si ya está subido). En «Aprobar» se ve debajo del vídeo.
  Arreglado: los vídeos publicados no salían de «Aprobar» (el registro de 002 se perdió al guardar 2 a la vez → ahora
  `registro.py` fusiona con main; el panel falló al desplegar → reintento; y el panel los oculta al momento).
  YouTube **rechazó la miniatura (403)**: el canal tiene que estar verificado (youtube.com/verify).
- 2026-12-02: cambios pedidos tras ver los vídeos: render a **1440p** (2560×1440 / 1440×2560, CRF 16, JPEG 97 %),
  profesor **hombre** (barba, bigote, cejas; he/him en 002 líneas 03/39 y 003 líneas 43/69, voz de esas 4 frases a
  regenerar), **fuera el contador LIVES USED**, y sistema de **PLANOS**: cada frase se corta cada ~3 s (largos) / 2,3 s
  (Shorts); los cortes impares son **insertos** (`insertos.js`: reacción, pizarra, cámara de Bolt, tarjeta, escala,
  cuaderno, monitor, silueta, pasillo, taller, retrato, Bolt) que cambian de colores/objetos/ángulo y muestran la cifra
  clave de la frase; los pares, la escena principal desde otro ángulo. Resultado: 002 = 169 planos, 003 = 172, 004 = 24,
  001 = 17. En el guion se puede forzar: `"planos": ["main","pizarra"]`, `"insertos": false`, `"clave": "6,371 KM"`.
  Render en hasta 30 trozos paralelos.
- 2026-12-01: instalado youtube-agent-skill, análisis del algoritmo, nicho propuesto (misterios).
- 2026-12-01: referencia cambia a Zach D Films; voz IA; docs/originalidad.md y
  herramientas/repeticion.py creados.
- 2026-12-01: subido a GitHub en `martiroldanmunoz0-cpu/clipping`.
- 2026-12-01: herramientas/tono.py (+ demo), docs/interaccion.md, guiones/PLANTILLA.md,
  docs/idioma-y-dinero.md; sección "Instrucciones del usuario" en md.md.
- 2026-12-01: decidido inglés; docs/identidad.md con 8 rasgos únicos y 3 conceptos de protagonista.
- 2026-12-01: reparto The Lab, pipeline de producción (voz.py, sfx.py, anim/) y Short de prueba 001 (Kola Superdeep, 44 s).
- 2026-12-01: motor 3D (Three.js en Chromium) con personajes articulados y escenarios detallados; Short 001 en 3D (video3d.mp4).
- 2026-12-01: clonación de voz como en Youtube-auto (VoxCPM2 + Whisper en GitHub Actions).
- 2026-12-01: voz clonada OK en Actions (referencia en inglés); Short 001 3D con voz clonada (43 s).
- 2026-12-01: canal "Dummy Tries It": avatar y banner 3D, panel web, workflows producir/publicar/pagina, guía de configuración, privacidad y términos.
- 2026-12-01: panel con Calendario como Youtube-auto, cambiar día/hora (también en YouTube) y eliminar vídeos.
- 2026-12-02: 2 largos + 1 Short: guiones 002 "What If You Fell Through the Center of the Earth?" (8:31),
  003 "What If You Visited Every Planet in the Solar System?" (8:31), 004 Short Mariana Trench (53 s).
  Motor 3D reestructurado (núcleo + episodios, formato horizontal 16:9 para largos, capítulos, miniatura).
  producir.yml en paralelo (voz en 10 runners, render por trozos: un largo ≈ 20 min). publicar.py: capítulos +
  miniatura en largos. Vídeos terminados: 002 y 003 (8:31, 16:9) y 004 (53 s, vertical).
- 2026-12-02: panel con pestaña «Aprobar» (vídeos producidos sin publicar, ✓ Publicar con el siguiente hueco libre
  propuesto —Shorts 1/día, largos 1/semana, 19:00 España—, «Lo antes posible», Rehacer y 🗑).
