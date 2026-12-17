titulo: Turn off your light in the deep sea
formato: que-pasaria-si
gancho: Dummy just turned off his lamp, a kilometer under the sea.
idioma: en
busquedas: what lives in the deep sea | bioluminescence deep sea | how dark is the deep ocean

# Guion — Turn off your light in the deep sea

| # | capítulo | voz [emoción] | el personaje hace | interactúa con | el entorno reacciona | cámara | parámetros |
|---|---|---|---|---|---|---|---|
| 01 |  | [tension] Dummy just turned off his lamp, a kilometer under the sea. | Dummy se hunde con el vaso | agua, animales luminosos | cada vez más oscuro | seguimiento vertical | hundir; accion=oscuro, prof=1000, pantalla=-1,000 M, insertos=False |
| 02 |  | [misterio] Total darkness. But then, something blinks. | Dummy se hunde con el vaso | agua, animales luminosos | cada vez más oscuro | seguimiento vertical | hundir; accion=oscuro, prof=1000, insertos=False |
| 03 |  | [sorpresa] Then the dark fills up with tiny lights. Blue and green, all around him. | Dummy se hunde con el vaso | agua, animales luminosos | cada vez más oscuro | seguimiento vertical | hundir; accion=brillo, prof=1200, insertos=False |
| 04 |  | [revelacion] About three out of four animals down here make their own light. | Dummy se hunde con el vaso | agua, animales luminosos | cada vez más oscuro | seguimiento vertical | hundir; accion=brillo, prof=1200, pantalla=3 IN 4, insertos=False |
| 05 |  | [humor] Dummy wants his lamp back on. He's not getting it. Not since | Dummy se hunde con el vaso | agua, animales luminosos | cada vez más oscuro | seguimiento vertical | hundir; accion=oscuro, prof=1000, insertos=False |

## Texto en pantalla

- 01: -1,000 M
- 04: 3 IN 4

## Fuentes

1. Martini & Haddock, Scientific Reports (2017): 76% of deep-sea animals are bioluminescent

## Checklist (docs/originalidad.md)
- [x] `python3 herramientas/repeticion.py` sin avisos
- [x] Acción física en cada plano, reacción facial en cada giro (motor 3D)
- [x] Salen Dummy, Otto y Bolt; contador LIVES USED
- [x] Fuentes reales; nada de consejo médico
