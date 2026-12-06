# Formato nuevo: «La vida de Dummy» (historias con final a elegir)

> Idea del usuario (5 dic. 2026). Estado: **en prueba** (aprobado el 5 dic.): motor `ep/escuela.js` y Short 011 «La carta» parte 1. Si funciona,
> también largos de historias.

## Qué es
El mismo Dummy, pero **sin experimentos, sin el profesor y sin el dron**: Dummy vive cosas normales (escuela, amor,
cotilleos, vergüenzas) y **al final el público elige qué pasa** (A o B en comentarios). La opción más votada es la
**parte 2**, que se publica al día siguiente.

## Por qué puede funcionar (y encaja con el algoritmo)
- **Se quedan para saber qué pasa**: la tensión social («¿qué dirá ella?») engancha más que un dato. Ayuda al «visto vs.
  deslizado» y al % visto.
- **Comentarios**: si votan A o B, el vídeo recibe muchos más comentarios, y YouTube los cuenta como interacción.
- **Suscripciones**: «la parte 2 depende de tu voto» → se suscriben para verla. **Lo que más nos falta son los
  1.000 suscriptores**, y un formato por partes es lo que mejor los consigue.
- **Poco hecho en YouTube con 3D y un protagonista fijo**: en TikTok hay canales de «storytime» animado por partes
  (SPIRTOV, All Animated Stories) y en YouTube abundan en 2D (AnimatedStoryTimes, The Animated Espresso). El nuestro sería
  3D y con un personaje que ya existe en el canal → más original («contenido no auténtico» = plantillas repetidas sin
  personaje propio; esto lo evita).

## Riesgos (y cómo evitarlos)
- **«Hecho para niños»**: escuela + dibujos puede hacer que YouTube lo trate como contenido infantil (sin anuncios
  personalizados ni comentarios). → Instituto/universidad (16+), humor de adolescente/adulto joven, y marcar siempre
  «No es contenido para niños».
- **Pide-votos vacío**: si los votos no cambian nada, la gente lo nota. → La parte 2 sigue **de verdad** la opción
  ganadora, y el vídeo lo dice («You picked B.»).
- **Dos canales en uno**: las historias atraen a otro público que los experimentos. → Probar 2 historias (4 Shorts) esta
  semana y comparar números con los Shorts de ciencia antes de cambiar el canal.
- **Los largos**: este formato da suscriptores, no horas. Las horas siguen viniendo de los largos.

## Narrador externo (5 dic. 2026, instrucción del usuario)
**Todos los guiones los cuenta un narrador externo con la voz principal** (assets/voz/narrador.wav, la voz del usuario).
Nada de líneas con `habla`: lo que dicen los personajes lo cuenta el narrador («Chad reads it out loud: "Dear Lily…"»,
«Lily just looks at him and asks if he really wrote it»). Los personajes mueven la boca y gesticulan en el plano; los
bocadillos (`dice`) pueden mostrar sus frases en pantalla. `gancho.py` avisa si queda alguna línea con `habla`.

## Cómo se hace (técnico)
1. **Escenario nuevo «escuela»** en el motor 3D: pasillo con taquillas, clase (pupitres y pizarra), comedor y patio. Cada
   uno con detalle y extras (alumnos de fondo que reaccionan: giran la cabeza, se tapan la boca, se ríen).
2. **Personajes nuevos** con el mismo esqueleto que Dummy (otros colores, pelo, ropa):
   - **La crush** (nombre a elegir): pelo, lazo, otro color. Habla con **bocadillos** (sin voz: evita una voz de chica
     sacada de la del narrador, que sonaría rara) y con caras muy claras.
   - **El rival** (el «popular»), **el mejor amigo** y 6–8 **alumnos de fondo** que reaccionan.
3. **Voz**: el narrador en tercera persona se queda (regla del usuario). Dummy dice frases cortas con su voz.
4. **Pantalla final A/B**: dos tarjetas grandes de colores («A: OPEN IT NOW» / «B: WAIT»), la imagen congelada en el
   momento de más tensión y la frase «Comment A or B. Most votes = part 2.». Además, un comentario fijado del canal
   con la misma pregunta.
5. **Parte 2**: al día siguiente se cuentan los votos (A/B en los comentarios, con la API de YouTube) y se escribe la parte
   2 con la opción ganadora. Parte 1 → «Vídeo relacionado» = parte 2, y una lista de reproducción por historia.
6. `gancho.py`: nuevo tipo `historia` (frase 1 = el momento más incómodo, nunca «Dummy is a student…»; giro cada ≤ 8 s;
   final con A/B obligatorio en la parte 1).

## Primer guion (borrador, ~32 s)
**«Dummy's crush got his love letter (and so did everyone else)»** — formato `historia`, parte 1.

| # | Plano | Narrador / personaje |
|---|---|---|
| 1 | Comedor lleno, todos girados hacia Dummy. Texto: **«EVERYONE READ IT»** | «Dummy's love letter just got read out loud. In front of the whole school.» |
| 2 | Flash atrás: Dummy mete la carta en la taquilla equivocada | «It was supposed to go in Lily's locker. He picked the one next to it.» |
| 3 | El rival sube a una mesa con la carta | «Chad's locker. And Chad loves an audience.» |
| 4 | Primer plano de Dummy (habla) | «That's… not mine.» |
| 5 | Silencio. Todos miran a Lily. Lily mira a Dummy | «Then the whole cafeteria goes quiet. Because Lily stands up.» |
| 6 | Lily camina hacia él y le da una nota doblada | «She walks over. And hands him a note of her own.» |
| 7 | Pantalla A/B | «Should Dummy open it right now, in front of everyone? Or wait until he's alone? Comment A or B. Most votes is part two.» |

## Fuentes (ejemplos del formato)
- AnimatedStoryTimes (Shorts de storytime animado: escuela, crush): https://www.youtube.com/@AnimatedStoryTimes_ENG/shorts
- Lista «Short Animated Storytime» por partes: https://www.youtube.com/playlist?list=PLXJKRZz3czwc
- TikTok, storytime animado: https://www.tiktok.com/discover/every-storytime-animation · https://www.tiktok.com/discover/short-drama-animation-american
- Snapchat, «animated crush story»: https://www.snapchat.com/topic/animated-crush-story

## Reparto del canal (6 dic. 2026, instrucción del usuario) — NO mezclar
- **Vídeos largos = ciencia y experimentos** (como siempre: «What if…», supervivencia científica, el profesor, el dron).
- **Shorts = Dummy como SUJETO DE PRUEBA de la vida real**: «What if Dummy got a job?», «What if Dummy lived in a
  town where…». Le pasan cosas y **va tomando decisiones (A/B del público)**, parte tras parte. Así las dos cosas son la
  misma idea del canal: Dummy es el muñeco de pruebas — en los largos le prueban la ciencia, en los Shorts la vida.
- Títulos y ganchos de Shorts en clave de prueba: «What if Dummy got his first job? (Part 1)», «Dummy's first job,
  day 2…». En pantalla, una etiqueta tipo «TEST: FIRST JOB · PART 3» para que se reconozca la serie.
- Los Shorts ya hechos (011 carta, 012 trabajo, 013 brainrot) se quedan; el 013 fue idea del usuario y vale como
  «What if Dummy lived in a brainrot town».

## Series LARGAS (6 dic. 2026, instrucción del usuario)
- Una serie **no se acaba en 5 vídeos**: se planea para **20+ partes**, para que la gente vuelva a por la siguiente.
  Cada parte cierra una pregunta y abre otra más grande (nunca un final cerrado); el A/B decide CÓMO sigue, no SI sigue.
- Cada serie tiene un **mapa** (abajo): el objetivo final de Dummy, el enemigo, y 3–4 «temporadas» de ~6 partes que
  suben de nivel. El voto cambia el camino dentro de la temporada; el mapa se ajusta al voto ganador.
- Las partes se encadenan: «Part N» en el título, la frase 1 recuerda en ≤ 1 frase dónde lo dejamos.

## «In this town…» = SUPERVIVENCIA, no explicar el juego (6 dic. 2026, instrucción del usuario)
- La gente ya conoce el juego de moda (Steal a Brainrot, etc.): **no se explican las reglas ni el juego**.
- La frase 1 es una **regla para sobrevivir** que da miedo/presión: «In this town, to survive, you need a brainrot.»
  / «In this town, if your base is empty at midnight, you disappear.» → **sensación de peligro y de que el reloj corre**.
- Lo que se cuenta es lo que le PASA a Dummy por esa regla (presión, trampas, traiciones), no cómo funciona el mundo.
  Datos del mundo, solo los imprescindibles y metidos en la acción («His potato is worth one coin. Rent is ten.»).

## Mapa — «In this town, you have to steal a brainrot» (013 = parte 1)
Regla de supervivencia desde la parte 2: **«In this town, if your base is empty at sunrise, the town takes your house.»**
Objetivo final: que Dummy pase de tener una patata triste a tener la mejor base del pueblo. Enemigo: Chad (y luego algo peor).
- **T1 · Robar para sobrevivir (partes 1–6):** la pizza dorada (1) → el viaje lento a casa con todo el pueblo mirando (2)
  → Chad descubre el robo y jura venganza (3) → primera noche defendiendo la base sin láser (4) → Chad le roba la patata,
  lo único que tenía (5) → amanecer: base vacía, la casa empieza a hundirse (6, cliffhanger).
- **T2 · El ladrón del pueblo (7–12):** Dummy aprende a robar de verdad (7) → la primera banda de ladrones lo quiere dentro
  (8) → traición: le usan de cebo (9) → brainrot SECRETO que nadie ha visto nunca (10) → todo el pueblo va a por él (11) →
  Chad y Dummy tienen que aliarse (12).
- **T3 · El Coleccionista (13–18):** alguien vacía las bases de noche sin abrir los láseres (13) → nadie le ha visto la
  cara (14) → la cinta transportadora se para (15) → los brainrots empiezan a desaparecer solos (16) → Dummy le sigue (17)
  → la revelación (18).
- **T4 · El final de temporada (19–24+):** guerra de bases, el pueblo elige bando, y la regla del pueblo cambia.

## Mapa — «His first day at work» (012 = parte 1)
Regla: **«At Mega Burger, one mistake and you're fired. Dummy has made 40.»** Objetivo: que no le despidan y llegar a
«Employee of the Month». Enemigo: Brenda (la jefa) y luego el «Inspector».
- **T1 · Sobrevivir a la primera semana (1–6):** el batido (1) → se hace viral, cola en la calle (2) → la receta secreta que
  no sabe repetir (3) → la máquina 1987 tiene «personalidad» (4) → un rival de Burger Kingdom quiere la receta (5) →
  llega el Inspector de Sanidad (6).
- **T2 · El empleado viral (7–12):** fama, críticos de comida, el turno de noche (algo pasa en la cocina a las 3 AM), Brenda
  oculta algo de la máquina.
- **T3 · La verdad de la máquina (13–18)** y **T4 · El restaurante en peligro (19–24+)**.
