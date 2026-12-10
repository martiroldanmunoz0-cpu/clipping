titulo: What's actually at the bottom of the ocean
formato: que-pasaria-si
gancho: Dummy is sinking to the deepest point on Earth. With no submarine.
idioma: en
busquedas: what is at the bottom of the ocean | deep sea creatures | how deep is the ocean

# Guion — What's actually at the bottom of the ocean

| # | capítulo | voz [emoción] | el personaje hace | interactúa con | el entorno reacciona | cámara | parámetros |
|---|---|---|---|---|---|---|---|
| 01 |  | [tension] Dummy is sinking to the deepest point on Earth. With no submarine. | Dummy se hunde con el vaso | agua, animales luminosos | cada vez más oscuro | seguimiento vertical | hundir; prof=40, accion=buzo, pantalla=GOAL: -10,935 M |
| 02 |  | [sorpresa] But at ten meters, his red flag turns black. The ocean eats red first. | Dummy se hunde con el vaso | agua, animales luminosos | cada vez más oscuro | seguimiento vertical | hundir; prof=12, accion=rojo |
| 03 |  | [tension] At one thousand meters, the sunlight is gone. Forever. | Dummy se hunde con el vaso | agua, animales luminosos | cada vez más oscuro | seguimiento vertical | hundir; prof=1000, accion=apagar, pantalla=NO SUNLIGHT |
| 04 |  | [sorpresa] Then a light comes closer. Behind it, an anglerfish with a lot of teeth. | Dummy se hunde con el vaso | agua, animales luminosos | cada vez más oscuro | seguimiento vertical | hundir; prof=1500, accion=rape |
| 05 |  | [emocion] Next, a sperm whale glides past. Holding its breath. Hunting giant squid. | Dummy se hunde con el vaso | agua, animales luminosos | cada vez más oscuro | seguimiento vertical | hundir; prof=2200, accion=ballena |
| 06 |  | [revelacion] At three thousand eight hundred meters, he passes the depth of the Titanic. | Dummy se hunde con el vaso | agua, animales luminosos | cada vez más oscuro | seguimiento vertical | hundir; prof=3800, accion=barco, pantalla=-3,800 M |
| 07 |  | [humor] Then the pressure shrinks the foam cups in his hand. | Dummy se hunde con el vaso | agua, animales luminosos | cada vez más oscuro | seguimiento vertical | hundir; prof=7000, accion=vaso |
| 08 |  | [sorpresa] At eight thousand meters, the deepest fish ever filmed. A snailfish. | Dummy se hunde con el vaso | agua, animales luminosos | cada vez más oscuro | seguimiento vertical | hundir; prof=8300, accion=caracol, pantalla=8,336 M |
| 09 |  | [tension] Until his helmet cracks. And the cable stops. The deepest point on Earth. | Dummy se hunde con el vaso | agua, animales luminosos | cada vez más oscuro | seguimiento vertical | hundir; prof=10935, accion=llegar, pantalla=-10,935 M |
| 10 |  | [revelacion] And waving in the dark, a plastic bag. Someone beat Dummy to the deepest point on Earth. | Dummy encuentra una bolsa de plástico | fondo marino | anfípodos, sedimento | plano medio con linterna | fondo; prof=10935, accion=bolsa |

## Texto en pantalla

- 01: GOAL: -10,935 M
- 03: NO SUNLIGHT
- 06: -3,800 M
- 08: 8,336 M
- 09: -10,935 M

## Fuentes

1. NOAA Ocean Explorer, ocean zones and light — https://oceanexplorer.noaa.gov
2. Minderoo-UWA Deep Sea Research Centre, deepest fish filmed (8,336 m, 2022) — https://www.uwa.edu.au
3. Chiba et al. 2018, plastic bag at 10,898 m in the Mariana Trench, Marine Policy
4. NOAA, Titanic wreck depth (~3,800 m) — https://oceanexplorer.noaa.gov

## Checklist (docs/originalidad.md)
- [x] `python3 herramientas/repeticion.py` sin avisos
- [x] Acción física en cada plano, reacción facial en cada giro (motor 3D)
- [x] Salen Dummy, Otto y Bolt; contador LIVES USED
- [x] Fuentes reales; nada de consejo médico
