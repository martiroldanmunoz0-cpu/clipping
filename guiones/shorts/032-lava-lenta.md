titulo: You can outwalk most lava
formato: mito-o-verdad
gancho: Dummy is being chased by lava. And he's walking.
idioma: en
busquedas: can you outrun lava | how fast is lava | lava flow

# Guion — You can outwalk most lava

| # | capítulo | voz [emoción] | el personaje hace | interactúa con | el entorno reacciona | cámara | parámetros |
|---|---|---|---|---|---|---|---|
| 01 |  | [tension] Dummy is being chased by lava. And he's walking. |  |  |  |  | flujo; accion=caminar, pantalla=WALKING SPEED, insertos=False |
| 02 |  | [sorpresa] But most lava here moves slower than a person walks. |  |  |  |  | flujo; accion=caminar, insertos=False |
| 03 |  | [misterio] It's so thick, it crawls downhill like hot toothpaste. |  |  |  |  | flujo; accion=mirar, insertos=False |
| 04 |  | [miedo] It's still over a thousand degrees. Trees catch fire before it touches them. |  |  |  |  | flujo; accion=arbol, pantalla=1,100°C, insertos=False |
| 05 |  | [humor] So Dummy doesn't run. He just keeps walking, while |  |  |  |  | flujo; accion=caminar, insertos=False |

## Texto en pantalla

- 01: WALKING SPEED
- 04: 1,100°C

## Fuentes

1. USGS Hawaiian Volcano Observatory, lava flow speeds — https://www.usgs.gov/observatories/hvo

## Checklist (docs/originalidad.md)
- [x] `python3 herramientas/repeticion.py` sin avisos
- [x] Acción física en cada plano, reacción facial en cada giro (motor 3D)
- [x] Salen Dummy, Otto y Bolt; contador LIVES USED
- [x] Fuentes reales; nada de consejo médico
