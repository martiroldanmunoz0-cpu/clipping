titulo: Volcanoes have something worse than lava
formato: mito-o-verdad
gancho: Dummy is running from a volcano. But it's not the lava chasing him.
idioma: en
busquedas: pyroclastic flow | what is more dangerous than lava | volcanic lightning

# Guion — Volcanoes have something worse than lava

| # | capítulo | voz [emoción] | el personaje hace | interactúa con | el entorno reacciona | cámara | parámetros |
|---|---|---|---|---|---|---|---|
| 01 |  | [tension] Dummy is running from a volcano. But it's not the lava chasing him. |  |  |  |  | piroclastico; accion=huir, insertos=False |
| 02 |  | [tension] It's a cloud of hot gas and rock, rolling downhill faster than a race car. |  |  |  |  | piroclastico; accion=huir, insertos=False |
| 03 |  | [miedo] And inside it, the air can hit seven hundred degrees. |  |  |  |  | piroclastico; accion=huir, insertos=False |
| 04 |  | [sorpresa] Then the ash cloud above him starts making its own lightning. |  |  |  |  | erupcion; momento=noche, extra=rayo, insertos=False |
| 05 |  | [misterio] Billions of grains of ash rub together, until the sky cracks open. |  |  |  |  | erupcion; momento=noche, extra=rayo, insertos=False |
| 06 |  | [sorpresa] Then it starts snowing. But this snow is made of tiny shards of glass. |  |  |  |  | ceniza; accion=caer, insertos=False |
| 07 |  | [tension] Ten centimeters of wet ash can be heavy enough to crush a roof. |  |  |  |  | ceniza; accion=mirar, pantalla=10 CM, insertos=False |
| 08 |  | [humor] So Dummy goes back to the lava. At least the lava wasn't chasing him. |  |  |  |  | flujo; accion=caminar, insertos=False |

## Texto en pantalla

- 07: 10 CM

## Fuentes

1. USGS Volcano Hazards Program, Pyroclastic flows — https://www.usgs.gov/programs/VHP/pyroclastic-flows-move-fast-and-destroy-everything-their-path
2. USGS, Volcanic ash — https://www.usgs.gov/programs/VHP/volcanic-ash-impacts-mitigation
3. NASA, Volcanic lightning

## Checklist (docs/originalidad.md)
- [x] `python3 herramientas/repeticion.py` sin avisos
- [x] Acción física en cada plano, reacción facial en cada giro (motor 3D)
- [x] Salen Dummy, Otto y Bolt; contador LIVES USED
- [x] Fuentes reales; nada de consejo médico
