# Personajes que interactúan con el entorno

Instrucción del usuario: como en Zach D Films, los personajes **no posan mientras habla el
narrador**: tocan, empujan, se caen, se mojan, reaccionan. El entorno también responde.

## Por qué importa para el algoritmo
- Cada interacción es un **cambio visual** → la vista no se cansa → menos gente desliza.
- Una acción física **cuenta la historia sin audio** (mucha gente ve Shorts sin sonido).
- Es trabajo de dirección propio → **originalidad** frente a canales de imágenes fijas con zoom.

## Las 8 reglas
1. **Cada 2–3 segundos pasa algo físico.** Si un plano dura más sin acción, se corta o se añade.
2. **El personaje vive la situación, no la señala.** No "este es el imán": el personaje se lo
   traga, lo vemos bajar.
3. **Causa → consecuencia visible.** Si salta, cae; si toca algo caliente, retira la mano y sale
   humo; si entra agua, se le moja la ropa.
4. **El entorno reacciona:** polvo, salpicaduras, cosas que tiemblan, luces que parpadean,
   otros personajes que miran.
5. **Reacción facial en cada giro** de la historia (sorpresa, miedo, alivio). Primer plano de cara
   0,5–1 s justo después del momento clave.
6. **Cambios de escala y cámara:** de fuera hacia dentro (rayos X, corte transversal, cámara
   dentro del cuerpo/máquina), POV del personaje, cámara lenta en la revelación.
7. **La emoción del plano = la emoción de la voz.** La etiqueta `[tension]` del guion se usa
   para la voz (`herramientas/tono.py`) **y** para la animación (luz más fría, cámara más cerca).
8. **El final vuelve al principio** (bucle): la última acción deja al personaje en la posición
   del primer plano.

## Cómo se escribe en el guion
Cada plano lleva: tiempo · voz con [emoción] · qué hace el personaje · con qué interactúa ·
cómo reacciona el entorno · cámara · sonido. Plantilla en `guiones/PLANTILLA.md`.

## Prompt para generar cada plano (imagen → vídeo)
```
[ESTILO: ver canal/estilo.md]. [PERSONAJE: descripción fija de canal/personaje.md].
Acción: el personaje {verbo físico} {objeto}. Consecuencia: {qué le pasa al objeto/personaje}.
Entorno: {cómo reacciona el entorno}. Emoción en la cara: {emoción}.
Cámara: {plano y movimiento}. Duración: {2–4 s}. Sin texto en pantalla.
```
Ejemplo: *El personaje mete la mano en el río helado. Consecuencia: la mano se pone roja y le
tiembla el brazo. Entorno: el agua salpica y se forma escarcha en la orilla. Emoción: dolor y
sorpresa. Cámara: primer plano de la mano, luego zoom rápido a la cara. 3 s.*
