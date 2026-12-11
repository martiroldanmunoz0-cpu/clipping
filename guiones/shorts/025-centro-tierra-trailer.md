titulo: He dug to the center of the Earth
formato: que-pasaria-si
gancho: Dummy is digging to the center of the Earth. Six thousand kilometers straight down.
idioma: en
busquedas: what if you dug to the center of the earth | what is at the center of the earth | earth's core

# Guion — He dug to the center of the Earth

| # | capítulo | voz [emoción] | el personaje hace | interactúa con | el entorno reacciona | cámara | parámetros |
|---|---|---|---|---|---|---|---|
| 01 |  | [tension] Dummy is digging to the center of the Earth. Six thousand kilometers straight down. | Dummy cae / suda / se aplasta / agarra | paredes del túnel, cristales, metal líquido | la roca cambia de color y temperatura | picado desde Bolt + contrapicado | tunel; capa=corteza, accion=caer, pantalla=GOAL: -6,371 KM, insertos=False |
| 02 |  | [tension] But every kilometer, the rock gets about twenty-five degrees hotter. | Dummy cae / suda / se aplasta / agarra | paredes del túnel, cristales, metal líquido | la roca cambia de color y temperatura | picado desde Bolt + contrapicado | tunel; capa=corteza, accion=sudar, pantalla=+25°C / KM, insertos=False |
| 03 |  | [sorpresa] At twelve kilometers, he passes the deepest hole humans have ever drilled. | Dummy cae / suda / se aplasta / agarra | paredes del túnel, cristales, metal líquido | la roca cambia de color y temperatura | picado desde Bolt + contrapicado | tunel; capa=mina, accion=caer, pantalla=-12 KM, insertos=False |
| 04 |  | [sorpresa] Then at a hundred and fifty, the walls start sparkling. Diamonds. | Dummy cae / suda / se aplasta / agarra | paredes del túnel, cristales, metal líquido | la roca cambia de color y temperatura | picado desde Bolt + contrapicado | tunel; capa=diamantes, accion=agarrar, pantalla=-150 KM, insertos=False |
| 05 |  | [humor] Dummy fills his pockets. Nobody will ever check. | Dummy cae / suda / se aplasta / agarra | paredes del túnel, cristales, metal líquido | la roca cambia de color y temperatura | picado desde Bolt + contrapicado | tunel; capa=diamantes, accion=bolsillo, bocadillo=MINE!, insertos=False |
| 06 |  | [tension] Then the rock ends, and he falls into an ocean of liquid iron. | Dummy cae / suda / se aplasta / agarra | paredes del túnel, cristales, metal líquido | la roca cambia de color y temperatura | picado desde Bolt + contrapicado | tunel; capa=nucleoext, accion=flotar, pantalla=-2,900 KM, insertos=False |
| 07 |  | [tension] But it's thousands of degrees. Dummy starts to melt. | Dummy cae / suda / se aplasta / agarra | paredes del túnel, cristales, metal líquido | la roca cambia de color y temperatura | picado desde Bolt + contrapicado | tunel; capa=nucleoext, accion=derretir, insertos=False |
| 08 |  | [revelacion] Then the bottom. A solid iron ball, almost as hot as the surface of the Sun. | Dummy cae / suda / se aplasta / agarra | paredes del túnel, cristales, metal líquido | la roca cambia de color y temperatura | picado desde Bolt + contrapicado | tunel; capa=nucleoint, accion=sudar, pantalla=5,200°C, insertos=False |
| 09 |  | [humor] And right at the center, he floats. Six thousand kilometers straight down. | Dummy flota ingrávido | cavidad del núcleo | brillo blanco, partículas sin gravedad | órbita alrededor | centro; pantalla=ZERO G, insertos=False |

## Texto en pantalla

- 01: GOAL: -6,371 KM
- 02: +25°C / KM
- 03: -12 KM
- 04: -150 KM
- 06: -2,900 KM
- 08: 5,200°C
- 09: ZERO G

## Fuentes

1. USGS, Earth's interior — https://www.usgs.gov/
2. Kola Superdeep Borehole, 12,262 m (1989)
3. Anzellini et al. 2013, Science: inner core boundary about 6,000 K

## Checklist (docs/originalidad.md)
- [x] `python3 herramientas/repeticion.py` sin avisos
- [x] Acción física en cada plano, reacción facial en cada giro (motor 3D)
- [x] Salen Dummy, Otto y Bolt; contador LIVES USED
- [x] Fuentes reales; nada de consejo médico
