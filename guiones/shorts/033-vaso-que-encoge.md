titulo: Dummy's cup shrank at the bottom of the ocean
formato: como-funciona
gancho: Dummy's coffee cup is shrinking in his hand. Seven kilometers down.
idioma: en
busquedas: deep sea pressure cup | what happens at the bottom of the ocean | ocean pressure

# Guion — Dummy's cup shrank at the bottom of the ocean

| # | capítulo | voz [emoción] | el personaje hace | interactúa con | el entorno reacciona | cámara | parámetros |
|---|---|---|---|---|---|---|---|
| 01 |  | [tension] Dummy's coffee cup is shrinking in his hand. Seven kilometers down. | Dummy se hunde con el vaso | agua, animales luminosos | cada vez más oscuro | seguimiento vertical | hundir; accion=vaso, prof=7000, pantalla=-7,000 M, insertos=False |
| 02 |  | [sorpresa] But how? All that water pushes on every tiny air bubble in the foam. | Dummy se hunde con el vaso | agua, animales luminosos | cada vez más oscuro | seguimiento vertical | hundir; accion=vaso, prof=7000, insertos=False |
| 03 |  | [miedo] Then it gets worse. Seven hundred times the surface pressure squeezes the air out. | Dummy se hunde con el vaso | agua, animales luminosos | cada vez más oscuro | seguimiento vertical | hundir; accion=aplastar, prof=7000, pantalla=700x PRESSURE, insertos=False |
| 04 |  | [revelacion] Scientists really do this. The cups come back the size of a shot glass. | Dummy se hunde con el vaso | agua, animales luminosos | cada vez más oscuro | seguimiento vertical | hundir; accion=vaso, prof=7000, insertos=False |
| 05 |  | [humor] Dummy is full of air too. And shrinking is the last thing he needs, but | Dummy se hunde con el vaso | agua, animales luminosos | cada vez más oscuro | seguimiento vertical | hundir; accion=crujir, prof=7000, insertos=False |

## Texto en pantalla

- 01: -7,000 M
- 03: 700x PRESSURE

## Fuentes

1. NOAA Ocean Exploration, shrunken styrofoam cups — https://oceanexplorer.noaa.gov

## Checklist (docs/originalidad.md)
- [x] `python3 herramientas/repeticion.py` sin avisos
- [x] Acción física en cada plano, reacción facial en cada giro (motor 3D)
- [x] Salen Dummy, Otto y Bolt; contador LIVES USED
- [x] Fuentes reales; nada de consejo médico
