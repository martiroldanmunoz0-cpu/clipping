# Largos v2 (19-dic-2026) — encargo editor/estratega, Paso 3

Reglas: no se toca ningún archivo de animación (solo guion: quitar, mover y añadir frases sobre escenas que ya
existen), mismo formato/voz/estilo, nada se sube a YouTube sin aprobación. Los originales siguen intactos.

- Guiones nuevos: `guiones/largos/7NN-<nombre>_v2.json` (7NN = 700 + número original, para no pisar `salida/0NN`).
- Se generan con `python3 herramientas/crear_v2.py` (ahí está cada cambio, reproducible).
- La voz de las frases que no cambian es **el mismo audio** del original; solo se sintetizan las frases nuevas.
- Vídeo: release `video-7NN-…_v2` (y en el panel, en «Aprobar»). Portada: la miniatura recomendada de `miniaturas_nuevas/`.
- Todos pasan `herramientas/gancho.py` sin errores ni avisos. `repeticion.py` solo avisa de que se parecen al original (normal: es su v2).

Patrón común a los 7 (datos del 17-dic): todos perdían ~45-60 % entre el segundo 5 y el 30, justo cuando el vídeo
pasaba al plató a contar el plan. En el v2, los primeros 30 s son solo acción + promesa; el plan se entiende solo.

## 702 — What If You Fell Through the Earth? (8:31 → ≈8:14)

| Minuto (v2) | Cambio | Por qué |
|---|---|---|
| título | Fuera «(38 Minutes)» | confundía: el vídeo dura 8 min |
| 0:04 | Fuera 02 «Last time…», 03 «he built his own drill» | referencia a otro vídeo en el segundo 5 (el que llega nuevo se va); plató |
| 0:22 | Fuera 06 «Dummy, as usual, was not asked. Let's go.» | relleno en plató |
| 0:22 | **Nueva**: «He has four lives. Before he reaches the other side, he's going to need every single one.» (plano de Dummy derritiéndose en el núcleo, texto ALL 4 LIVES) | promesa con riesgo + adelanto visual del momento más fuerte |
| 1:25 | Fuera 18-20 (el científico del Moho) | 17 s de historia en plató sin acción |
| 2:36 | **Re-gancho**: «But the next layer hides something nobody expected. An ocean, four hundred kilometers underground.» (AN OCEAN?) | antes de los 3 min no había giro claro |
| 5:30 | Fuera 56 («She proved them wrong…») | coletilla de historia |
| 5:44 | **Re-gancho**: «So there's only one way left to reach the center. And what happens there breaks everything you know about falling.» (THE CENTER) | prepara el último acto (el túnel) |

## 703 — How Every Planet Would Kill You (Except One) (8:31 → ≈8:20)

| Minuto (v2) | Cambio | Por qué |
|---|---|---|
| 0:00 | Texto de pantalla del gancho: 7 PLANETS → **7 WAYS TO DIE** | repetía lo que se oye; ahora añade la amenaza |
| 0:04 | Fuera 02 (plató «Seven planets. Seven chances…») | plató en el segundo 4 |
| 0:12 | Fuera 04 «He gets a rocket… Let's go» | ahí se iba el 45 % (0:05-0:31) |
| 0:12 | **Nueva**: «He has four lives. And only one of these planets won't take one.» (Dummy aplastado en Venus, ONLY 1 SAFE) | promesa que se cierra al final (la Tierra) |
| 2:05 | Fuera 19 (rotación de Venus, 11 s en plató) | dato repetido (18 ya dice que gira al revés) |
| 2:22 | **Re-gancho** antes de Marte: «But the next planet looks friendly. That's exactly what makes it dangerous.» | hueco de 1,6-3,3 min sin giro |

## 707 — Dropping a Crash Test Dummy From Space (8:07 → ≈7:52)

| Minuto (v2) | Cambio | Por qué |
|---|---|---|
| 0:15 | Fuera 03 (plató: «The Professor gives him a backpack…») | ahí se iba el 56 % (0:05-0:29) |
| 0:15 | **Nueva**: «Oh, and he has no parachute. Just a backpack.» (plano de Dummy abriendo la mochila, NO PARACHUTE) | la misma información, pero como riesgo y en acción; enlaza con la miniatura |
| 0:35 | Fuera 07 (bala de rifle) y 08 (16 amaneceres) | 12 s de datos antes de que pase nada |
| 1:35 | Fuera 19 (definición de EE. UU. de la línea Kármán) | relleno |
| 5:07 | **Re-gancho** antes de la troposfera: «But the most dangerous part of this fall is still below him. And it isn't the ground.» | prepara la tormenta (rayo, granizo) |

## 708 — Dropping a Crash Test Dummy Into a Volcano (8:18 → ≈7:35)

| Minuto (v2) | Cambio | Por qué |
|---|---|---|
| 0:11 | Fuera 03-05 (20 s de plató: lista de mitos, vidas, «safe distance») | plató en la zona de fuga |
| 0:11 | **Nueva** (sobre la cuerda humeante): «Seven volcano myths. Three lives. And the first test starts the moment that rope snaps.» (7 MYTHS) | la misma estructura en 1 frase y sin salir de la acción |
| 2:55 | Fuera 31 (detectores de gas, plató) | relleno tras el dato |
| 5:15 | Fuera 54 (piedra pómez en el baño) | relleno |
| 6:40 | Fuera 66-68 (Olympus Mons, ya contado en 703) | repetido entre vídeos; el «Bonus» queda en Mauna Kea |

## 715 — What If Dummy Sank to the Bottom of the Ocean? (7:21 → ≈7:11)

| Minuto (v2) | Cambio | Por qué |
|---|---|---|
| 0:12 | Fuera 03-05 (plató: el plan, las 5 zonas, «future Dummy») | 20 s de plató en la zona de fuga |
| 0:12 | **Nueva** (rape abisal en pantalla): «On the way to the deepest point on Earth, he'll meet a fish with a light on its head, and something that should never be down there.» (11 KM DOWN) | adelanta el rape y la bolsa de plástico del final: pregunta abierta |

## 716 — Dropping a Crash Test Dummy Into a Tornado (6:54 → ≈6:30)

| Minuto (v2) | Cambio | Por qué |
|---|---|---|
| 0:11 | Fuera 03-06 (29 s de plató: plan, escala, «on purpose», Tornado Alley) | la mayor fuga de plató de los 7 |
| 0:11 | **Nueva** (Dummy dentro del tornado): «By the end, he'll be inside it, looking straight up. Almost nobody has seen that and lived.» (INSIDE IT) | promesa del mejor momento (4:02, Will Keller) |

## 721 — Dropping a Crash Test Dummy Into a Black Hole (4:55 → ≈5:01)

| Minuto (v2) | Cambio | Por qué |
|---|---|---|
| 1:15 | **Re-gancho** antes del disco: «And in about thirty seconds, his own feet are going to try to pull him in half.» | corta 1 min seguido de plató (0:31-1:29) con una amenaza concreta |
| 4:31 | Movidas 14-15 (Gaia BH1, Voyager) del minuto 1:15 a «Real proof» | dato de contexto: al final no frena la acción |

## Qué NO se ha cambiado (y por qué)

- Animaciones, tiempos internos, estilos, assets: nada (regla 1). Las frases nuevas reutilizan una escena que ya
  estaba en el vídeo (copian sus parámetros).
- Subtítulos/textos: mismo sistema; solo cambian los textos grandes de pantalla de las frases nuevas (y el del gancho de 703).
- Música: el canal no lleva música (solo efectos sintetizados); añadirla cambiaría el formato (regla 2). Los
  efectos se regeneran solos con el nuevo montaje.
