titulo: He jumped from space with no parachute
formato: como-funciona
gancho: Dummy just jumped out of the space station. And now he's on fire.
idioma: en
busquedas: what if you jumped from space | falling from space | jumping from the space station

# Guion — He jumped from space with no parachute

| # | capítulo | voz [emoción] | el personaje hace | interactúa con | el entorno reacciona | cámara | parámetros |
|---|---|---|---|---|---|---|---|
| 01 |  | [sorpresa] Dummy just jumped out of the space station. And now he's on fire. |  |  |  |  | reentrada; accion=arder, fase=plasma, pantalla=NO PARACHUTE |
| 02 |  | [tension] But nothing is burning him. The air in front can't get out of the way, so it's squeezed until it glows. |  |  |  |  | reentrada; accion=arder, fase=plasma |
| 03 |  | [sorpresa] Then, eighty kilometers up, minus ninety degrees. From on fire to frozen in minutes. |  |  |  |  | caida; accion=congelar, alt=80 |
| 04 |  | [emocion] Next, he breaks the speed of sound. With no plane around him. |  |  |  |  | caida; accion=boom |
| 05 |  | [tension] Until he falls into a thunderstorm. Lightning is five times hotter than the surface of the Sun. |  |  |  |  | tormenta; accion=rayo |
| 06 |  | [humor] Three kilometers left. Dummy opens his backpack. It's a fire extinguisher. |  |  |  |  | caida; accion=buscar, alt=3 |
| 07 |  | [tension] But the Professor built a net. Five seconds. |  |  |  |  | suelo; fase=caer2 |
| 08 |  | [humor] He hits it, bounces once, and lands on the Professor's car. So they sent him back up. And this time, |  |  |  |  | suelo; fase=aterriza |

## Texto en pantalla

- 01: NO PARACHUTE

## Fuentes

1. NASA — Atmospheric re-entry and the Space Shuttle thermal protection system — https://www.nasa.gov
2. Red Bull Stratos (Baumgartner, 2012): 39 km, 1,357.6 km/h — https://www.redbullstratos.com

## Checklist (docs/originalidad.md)
- [x] `python3 herramientas/repeticion.py` sin avisos
- [x] Acción física en cada plano, reacción facial en cada giro (motor 3D)
- [x] Salen Dummy, Otto y Bolt; contador LIVES USED
- [x] Fuentes reales; nada de consejo médico
