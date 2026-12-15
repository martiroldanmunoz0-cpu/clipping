titulo: Dig straight down and it gets hot fast
formato: como-funciona
gancho: Dummy is falling down a tunnel into the Earth. And it's getting hot.
idioma: en
busquedas: how hot is it underground | digging to the center of the earth | deepest mine in the world

# Guion — Dig straight down and it gets hot fast

| # | capítulo | voz [emoción] | el personaje hace | interactúa con | el entorno reacciona | cámara | parámetros |
|---|---|---|---|---|---|---|---|
| 01 |  | [tension] Dummy is falling down a tunnel into the Earth. And it's getting hot. | Dummy cae / suda / se aplasta / agarra | paredes del túnel, cristales, metal líquido | la roca cambia de color y temperatura | picado desde Bolt + contrapicado | tunel; accion=sudar, capa=mina, pantalla=-4 KM, insertos=False, gancho_cerca=False |
| 02 |  | [sorpresa] But here's the problem. Every kilometer down, it gets twenty five degrees hotter. | Dummy cae / suda / se aplasta / agarra | paredes del túnel, cristales, metal líquido | la roca cambia de color y temperatura | picado desde Bolt + contrapicado | tunel; accion=caer, capa=corteza, pantalla=+25°C / KM, insertos=False |
| 03 |  | [miedo] Then at four kilometers, gold miners pump in ice just to keep working. | Dummy cae / suda / se aplasta / agarra | paredes del túnel, cristales, metal líquido | la roca cambia de color y temperatura | picado desde Bolt + contrapicado | tunel; accion=sudar, capa=mina, insertos=False |
| 04 |  | [revelacion] At a hundred kilometers, the rock is over a thousand degrees. His paint bubbles. | Dummy cae / suda / se aplasta / agarra | paredes del túnel, cristales, metal líquido | la roca cambia de color y temperatura | picado desde Bolt + contrapicado | tunel; accion=brillo, capa=manto, pantalla=1,000°C+, insertos=False |
| 05 |  | [humor] That's not even two percent of the way. And he's still falling, while | Dummy cae / suda / se aplasta / agarra | paredes del túnel, cristales, metal líquido | la roca cambia de color y temperatura | picado desde Bolt + contrapicado | tunel; accion=caer, capa=corteza, insertos=False |

## Texto en pantalla

- 01: -4 KM
- 02: +25°C / KM
- 04: 1,000°C+

## Fuentes

1. British Geological Survey, geothermal gradient — https://www.bgs.ac.uk
2. Mponeng gold mine, South Africa (deepest mine, ~4 km)

## Checklist (docs/originalidad.md)
- [x] `python3 herramientas/repeticion.py` sin avisos
- [x] Acción física en cada plano, reacción facial en cada giro (motor 3D)
- [x] Salen Dummy, Otto y Bolt; contador LIVES USED
- [x] Fuentes reales; nada de consejo médico
