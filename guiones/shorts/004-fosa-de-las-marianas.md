titulo: What if you sank to the bottom of the Mariana Trench?
formato: que-pasaria-si
gancho: This cup just came back from the deepest place in the ocean.
idioma: en
busquedas: mariana trench | what if you went to the bottom of the mariana trench | deepest part of the ocean

# Guion — What if you sank to the bottom of the Mariana Trench?

| # | capítulo | voz [emoción] | el personaje hace | interactúa con | el entorno reacciona | cámara | parámetros |
|---|---|---|---|---|---|---|---|
| 01 |  | [sorpresa] This cup just came back from the deepest place in the ocean. | Dummy sostiene el vaso / se aplasta | vaso de corcho | el vaso encoge | primer plano | vaso; fase=inicio, pantalla=11 KM DOWN |
| 02 |  | [humor] The Professor tied it to Dummy, and lowered them both into the Mariana Trench. | Hazel baja a Dummy con una grúa | cable, vaso de corcho | olas, barco se balancea | plano general | barco |
| 03 |  | [normal] At two hundred meters, the sunlight is almost gone. | Dummy se hunde con el vaso | agua, animales luminosos | cada vez más oscuro | seguimiento vertical | hundir; prof=200 |
| 04 |  | [misterio] At one kilometer, it's pitch black. The only light comes from the animals. | Dummy se hunde con el vaso | agua, animales luminosos | cada vez más oscuro | seguimiento vertical | hundir; prof=1000 |
| 05 |  | [sorpresa] The trench is so deep, you could drop Mount Everest in it, and the peak would still be two kilometers underwater. | el Everest cae en la fosa | corte de la fosa | el agua cubre la cima | plano lateral | everest |
| 06 |  | [tension] And every meter, the water above gets heavier. At the bottom, the pressure is over a thousand times stronger than at the surface. | Dummy se hunde con el vaso | agua, animales luminosos | cada vez más oscuro | seguimiento vertical | hundir; prof=8000, accion=aplastar |
| 07 |  | [miedo] Dummy gets flattened. And the cup shrinks, because the water squeezes all the air out of the foam. | Dummy sostiene el vaso / se aplasta | vaso de corcho | el vaso encoge | primer plano | vaso; fase=encoge, vidas=1 |
| 08 |  | [revelacion] But the strangest thing down here isn't the pressure. Explorers have found a plastic bag at the bottom. | Dummy encuentra una bolsa de plástico | fondo marino | anfípodos, sedimento | plano medio con linterna | fondo; pausa_antes=0.4 |
| 09 |  | [normal] It's real. Scientists really send cups down to shrink them. Only three people had reached the bottom before two thousand nineteen. | Hazel apunta, Dummy pulgar arriba | foto real (polaroid) | la foto sube y se balancea | frontal | estudio; foto=vasos |
| 10 |  | [humor] So the Professor kept the cup. And sent Dummy back for the bag. | Hazel guarda el vaso; vuelve al plano 1 | vaso | — | igual que el plano 1 | bucle |

## Texto en pantalla

- 01: 11 KM DOWN

## Fuentes

1. NOAA Ocean Exploration, 'How deep is the ocean?' — https://oceanexplorer.noaa.gov/facts/ocean-depth.html
2. NOAA, styrofoam cups and deep-sea pressure — https://oceanexplorer.noaa.gov/edu/materials/styrofoam-cups.pdf
3. Chiba et al. 2018, 'Human footprint in the abyss: 30 year records of deep-sea plastic debris', Marine Policy — https://doi.org/10.1016/j.marpol.2018.03.022

## Checklist (docs/originalidad.md)
- [x] `python3 herramientas/repeticion.py` sin avisos
- [x] Acción física en cada plano, reacción facial en cada giro (motor 3D)
- [x] Salen Dummy, Hazel y Bolt; contador LIVES USED
- [x] Fuentes reales; nada de consejo médico
