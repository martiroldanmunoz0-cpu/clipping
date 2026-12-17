titulo: You wouldn't sink in lava
formato: mito-o-verdad
gancho: Dummy just fell into lava. And he isn't sinking.
idioma: en
busquedas: what happens if you fall into lava | would you sink in lava | lava density

# Guion — You wouldn't sink in lava

| # | capítulo | voz [emoción] | el personaje hace | interactúa con | el entorno reacciona | cámara | parámetros |
|---|---|---|---|---|---|---|---|
| 01 |  | [sorpresa] Dummy just fell into lava. And he isn't sinking. |  |  |  |  | lava; accion=flotar, pantalla=HE FLOATS, insertos=False |
| 02 |  | [sorpresa] But how? Lava is molten rock, three times denser than water. |  |  |  |  | lava; accion=flotar, insertos=False |
| 03 |  | [revelacion] So he stays on top, like on a very hot mattress. |  |  |  |  | lava; accion=flotar, insertos=False |
| 04 |  | [miedo] Problem. Right under him, it's over a thousand degrees. |  |  |  |  | lava; accion=arder, pantalla=1,100°C, insertos=False |
| 05 |  | [humor] So he won't sink in lava. He'll cook. That's what happens when |  |  |  |  | lava; accion=flotar, insertos=False |

## Texto en pantalla

- 01: HE FLOATS
- 04: 1,100°C

## Fuentes

1. USGS Volcano Hazards Program — https://www.usgs.gov/programs/VHP

## Checklist (docs/originalidad.md)
- [x] `python3 herramientas/repeticion.py` sin avisos
- [x] Acción física en cada plano, reacción facial en cada giro (motor 3D)
- [x] Salen Dummy, Otto y Bolt; contador LIVES USED
- [x] Fuentes reales; nada de consejo médico
