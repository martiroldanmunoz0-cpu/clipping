# Prioridades y hábitos (19-dic-2026) — encargo editor/estratega, Paso 5

Basado en el diagnóstico del 17-dic (data/diagnostico.json): los Shorts pierden en el segundo 4-7 y los largos
casi no reciben impresiones (0-53 vistas) y pierden el 45-60 % en los primeros 30 s.

## Prioridades (de más a menos impacto)

1. **Gancho de los largos** (hecho en los v2): nada de plató ni plan en los primeros 30 s. Es donde se iba la mitad.
2. **Clic de los largos**: miniaturas nuevas + A/B «Probar y comparar» (con tu OK). Sin impresiones no hay retención
   que valga; el CTR es lo primero que mira YouTube para darle más.
3. **Segunda frase de los Shorts**: tiene que escalar, no explicar (ahí está la caída del segundo 4-7). Ejemplo:
   «Dummy is falling into lava.» → bien «And he's not sinking.» / mal «Lava is molten rock that…».
4. **Un dato por plano, en el medio del Short**: el centro de los Shorts va a ~0,4-0,5 frente a similares; los finales
   ya funcionan (0,7-0,94). Cortar el dato secundario del medio, no el final.
5. **Nada de recaps de serie** («You voted A…») al principio: cada vídeo tiene que entenderse solo.
6. **Medir el CTR de verdad**: la API no da impresiones/CTR. Exportar una vez por semana desde YouTube Studio
   (Analytics → Contenido → Impresiones y CTR) y pegarlo en `data/` (o vidIQ, si apruebas el coste).

## Hábitos (cada vídeo nuevo)

- **Antes de escribir**: título + miniatura primero (la promesa); el guion tiene que cumplirla en la frase 1.
- **Guion**: plantilla + `gancho.py` + `repeticion.py` (ya obligatorios); en largos, un giro o pregunta cada ≤ 90 s.
- **Texto de pantalla**: nunca repetir lo que dice la voz; añadir cifra, pregunta o amenaza.
- **Miniatura**: 3 ángulos (curiosidad, emoción, contraste); la que no repite el título; A/B el día de subida.
- **48 h después de publicar**: mirar dónde cae la retención (diagnóstico) y anotar en `md.md` qué frase estaba sonando ahí.
- **Una vez por semana**: export de CTR de Studio + qué miniatura ganó cada A/B → regla nueva en `docs/`.
- **Un solo proceso publicando** y comprobar `data/publicados.json` después (incidencia del 17-dic).
