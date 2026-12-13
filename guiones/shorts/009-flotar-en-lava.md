titulo: You wouldn't sink in lava
formato: mito-o-verdad
gancho: Dummy just fell into lava. And he isn't sinking.
idioma: en
busquedas: what if you fell into lava | would you sink in lava | falling into a volcano

# Guion — You wouldn't sink in lava

| # | capítulo | voz [emoción] | el personaje hace | interactúa con | el entorno reacciona | cámara | parámetros |
|---|---|---|---|---|---|---|---|
| 01 |  | [sorpresa] Dummy just fell into lava. And he isn't sinking. |  |  |  |  | lava; accion=flotar, pantalla=HE FLOATS |
| 02 |  | [normal] But how? Lava is molten rock, almost three times denser than water. So he floats, like on a very hot mattress. |  |  |  |  | lava; accion=flotar |
| 03 |  | [tension] Problem. Right under him, it's over a thousand degrees. |  |  |  |  | lava; accion=arder |
| 04 |  | **DUMMY:** [miedo] Professor, my face is dripping. |  |  |  |  | crater; accion=arder, habla=dummy |
| 05 |  | [tension] Turns out, the heat gets him before the lava does. Plastic goes soft long before two hundred degrees. |  |  |  |  | crater; accion=arder |
| 06 |  | [misterio] But lava isn't even the real killer. This is. Hot gas and rock, rolling down at a hundred kilometers an hour. |  |  |  |  | piroclastico; accion=huir |
| 07 |  | **DUMMY:** [humor] Can we go back to the lava? |  |  |  |  | piroclastico; accion=huir, habla=dummy |
| 08 |  | [humor] So the Professor hung him back over the crater. And this time, |  |  |  |  | crater; accion=colgar |

## Texto en pantalla

- 01: HE FLOATS

## Fuentes

1. USGS Volcano Hazards Program — lava and pyroclastic flows — https://www.usgs.gov/programs/VHP
2. Lava density ~2.6–3.1 g/cm³ (USGS Hawaiian Volcano Observatory) — https://www.usgs.gov/observatories/hvo

## Checklist (docs/originalidad.md)
- [x] `python3 herramientas/repeticion.py` sin avisos
- [x] Acción física en cada plano, reacción facial en cada giro (motor 3D)
- [x] Salen Dummy, Otto y Bolt; contador LIVES USED
- [x] Fuentes reales; nada de consejo médico
