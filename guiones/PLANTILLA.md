titulo: (≤ 60 caracteres)
formato: que-pasaria-si | como-funciona | historia-real | mito-o-verdad | respuesta-comentario
gancho: (primera frase hablada, tal cual)
idioma: en | es
busquedas: (3 búsquedas que debe ganar)

# Guion — {título}

Emociones válidas (voz y animación): normal, tension, misterio, sorpresa, emocion, humor,
revelacion, susurro, miedo, rapido, lento.
Efectos de situación (solo cuando la historia lo pide): frio (tiembla), nervioso (tartamudea), llorando,
jadeando, gritando, borracho (arrastra), radio (walkie/teléfono), lejos (otra habitación), eco (cueva/baño).
La voz NUNCA cambia de tono ni de timbre entre frases: la emoción solo toca velocidad y volumen. Para
tartamudeo natural, escríbelo en el texto («I-I-I didn't…»); `"tartamudeo": true` lo fuerza en cualquier línea.

| # | tiempo | voz [emoción] | el personaje hace | interactúa con | el entorno reacciona | cámara | sonido |
|---|--------|---------------|-------------------|----------------|----------------------|--------|--------|
| 1 | 0–2 s | [sorpresa] Gancho… | | | | | |
| 2 | 2–5 s | [normal] … | | | | | |
| 3 | | [tension] … | | | | | |
| 4 | | [revelacion] … | | | | | |
| 5 | final | [normal] frase que enlaza con el gancho (bucle) | queda en la pose del plano 1 | | | | |

## Quién habla (campo `"habla"` de la línea en el .json)
Por defecto todo lo dice el **narrador en tercera persona** (y así sigue siendo: los personajes solo intervienen
cuando de verdad les toca decir algo, nunca se le quitan frases al narrador). Una línea puede decirla un personaje: `"habla": "bolt" | "otto" | "dummy"`.
- Suena con **su voz** (siempre la misma, `herramientas/tono.py` VOCES; Bolt hace su «bi-bip» antes de hablar).
- El plano **empieza con un primer plano CORTO (~1,3 s) de quien habla** y luego vuelve a la escena, con la boca (Bolt: anillo de luz y lente) moviéndose al
  ritmo exacto de su voz, y los subtítulos salen de **su color** (Bolt cian, Otto coral, Dummy lima).
- Reglas de guion: frase **en primera persona y corta** (≤ 12 palabras), con la personalidad del personaje
  (Bolt miedoso, Otto entusiasta, Dummy quejica). **Nunca** «Bolt says…» ni rótulos tipo «ahora habla…»:
  se entiende por la imagen y la voz. Máx. ~1 frase de personaje cada 30–45 s en largos, 1–2 por Short.
- Ejemplo: `{"id": "14", "emo": "miedo", "habla": "bolt", "texto": "Professor? My lens is melting. Is that normal?"}`

## Texto en pantalla (primeros 2 s, distinto de lo hablado)

## Dato extra (lo que casi nadie cuenta)

## Fuentes
1.

## Checklist (docs/originalidad.md + docs/jaula-1000.md)
- [ ] `python3 herramientas/gancho.py <guion>.json` en OK (sin ERROR): primer plano en plena acción, frase 1 ≤ 14 palabras sin «This is…»,
      texto en pantalla ≤ 4 palabras, sin contexto en los segundos 3–6, giro cada ≤ 14 s, 25–40 s, bucle. Largos: título ≤ 50,
      la frase 1 confirma el título, nada de «last time» en los primeros 30 s
- [ ] **Shorts (20-dic, docs/jaula-1000.md §9):** la frase 1 NO empieza por «Dummy…»: habla al espectador («If you… /
      Near a black hole, you…») o da la regla del mundo («At this school, your…»); Dummy entra en la frase 2. Texto grande
      = 2-4 palabras con lo que está en juego («FREE DIAMONDS?»), nunca solo una cifra. Escena de la frase 1 con la CARA
      de Dummy visible (no de espaldas ni de lejos).
- [ ] Si el Short sale de un largo: `"relacionado": "<guion del largo>"` (y en Studio, «Vídeo relacionado»)
- [ ] `python3 herramientas/repeticion.py` sin avisos
- [ ] Acción física cada 2–3 s, reacción facial en cada giro
- [ ] Sale el protagonista con su personalidad
- [ ] Fuentes reales; nada de consejo médico
