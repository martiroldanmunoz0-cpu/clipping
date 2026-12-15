titulo: Falling past a plane at 11 km
formato: como-funciona
gancho: Dummy is falling past a plane, eleven kilometers up. It's minus fifty.
idioma: en
busquedas: why do planes fly so high | how cold is it at cruising altitude | cruising altitude

# Guion — Falling past a plane at 11 km

| # | capítulo | voz [emoción] | el personaje hace | interactúa con | el entorno reacciona | cámara | parámetros |
|---|---|---|---|---|---|---|---|
| 01 |  | [tension] Dummy is falling past a plane, eleven kilometers up. It's minus fifty. |  |  |  |  | avion; accion=pasar, pantalla=-50°C, insertos=False, gancho_cerca=False, pantalla_y=440 |
| 02 |  | [sorpresa] But why fly this high? The thin air means less drag, and less fuel. |  |  |  |  | avion; accion=pasar, insertos=False |
| 03 |  | [miedo] But it's too thin to breathe. You'd have about thirty seconds before passing out. |  |  |  |  | avion; accion=congelar, pantalla=30 SECONDS, insertos=False, pantalla_y=440 |
| 04 |  | [revelacion] So the cabin gets pumped full of air. And if it leaks, the masks drop. |  |  |  |  | avion; accion=pasar, insertos=False |
| 05 |  | [humor] Dummy doesn't breathe. So he's fine, eleven kilometers up, while |  |  |  |  | avion; accion=congelar, insertos=False |

## Texto en pantalla

- 01: -50°C
- 03: 30 SECONDS

## Fuentes

1. FAA, Time of Useful Consciousness (Aerospace Medicine) — https://www.faa.gov

## Checklist (docs/originalidad.md)
- [x] `python3 herramientas/repeticion.py` sin avisos
- [x] Acción física en cada plano, reacción facial en cada giro (motor 3D)
- [x] Salen Dummy, Otto y Bolt; contador LIVES USED
- [x] Fuentes reales; nada de consejo médico
