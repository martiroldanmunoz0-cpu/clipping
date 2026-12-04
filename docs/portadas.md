# Portadas (miniaturas) y títulos: por qué no había clics y qué hacemos ahora

> Análisis del 4 dic. 2026 con datos reales: `herramientas/competencia.py` (workflow «Competencia», resultados en
> `data/competencia/<búsqueda>/`: título, canal, vistas, suscriptores y miniatura de los 12 primeros de YouTube).

## Lo que dicen los datos
1. **El nicho «What if / How long would you survive…» está INUNDADO de canales IA clónicos** (nov–dic 2026).
   Para «how long would you survive at every depth of the ocean» los 10 primeros son canales nuevos con el
   **mismo título palabra por palabra** y **2–106 vistas**. Para «what if you fell through the earth» los
   canales pequeños con nuestro título exacto tenían **2–167 vistas**.
2. Los pequeños que SÍ revientan **cambian algo de la fórmula**: «How Long You'd Last on Every Planet (Real
   Science)» (1.660 subs → 1,27 M), «How Long You'd Last in Every **Prehistoric** Ocean» (3,9 M), «What If You
   Fell and **Couldn't Stop**?» (6.600 subs → 66 k). Mismo tema, giro propio.
3. Las miniaturas que ganan enseñan **lo que le pasa al personaje** (cara congelada, calavera, grito) o
   **comparan en paneles** (planeta A vs. planeta B), con 1–2 palabras por panel. Ninguna es «personaje con los
   brazos arriba + texto grande».

## Qué fallaba en las nuestras
- **No contaban nada**: Dummy con los brazos arriba delante de un fondo borroso. No se ve qué le pasa.
- **Amarillo sobre amarillo**: Dummy amarillo + texto amarillo + Saturno/núcleo amarillo → nada destaca.
- **El texto ocupaba media portada** y repetía el título.
- La de 003 seguía siendo la vieja (la nueva no se había generado).

## Receta nueva (estilo «paneles», `miniatura.js`)
- 2–3 paneles = **sitios/momentos**; en cada uno **Dummy en primer plano dentro de la escena** (cámara automática
  a su cara, `"cerca"`; `"frente": 1` si la cámara del plano le ve desde arriba).
- Arriba, **etiqueta de color** con el sitio (VENUS, 3,000 KM…). Abajo, **una palabra de consecuencia**
  (COOKED, FROZEN, MELTING).
- Efecto que refuerza la consecuencia: `"efecto": "calor" | "fuego" | "hielo"`.
- **El último panel en gris con «?»** = la pregunta que solo responde el vídeo («Except One», «CENTER»).
- Cada panel de **un color distinto**; nada amarillo detrás de Dummy.
- Comprobar siempre a tamaño móvil (360 px de ancho): tiene que leerse.
- Probar en local: `node herramientas/anim3d/render.js salida/<NNN> --k 1 --portada --cfg prueba.json --out x.jpg`.
- Estilo `"escena": true` para una sola imagen a pantalla completa con Dummy dentro (texto ≤ 2 palabras).

## Variedad (instrucción del usuario, 4 dic. 2026)
- Las portadas de 002, 003, 007 y 008 (paneles-3) **no se tocan**.
- **Cada largo nuevo cambia de diseño respecto al anterior**: rotar **escena** (un momento a pantalla completa, con
  círculo/flecha), **duelo** (dos momentos en diagonal con «VS»/«→» en el centro: mito vs. realidad, antes vs. después),
  **paneles-2** y **paneles-3**. Cambiar también la paleta dominante (no siempre naranja/fuego).
- `gancho.py` da ERROR si un largo nuevo (≥ 009) repite el diseño del anterior.
- Duelo: `{"duelo": [{"linea": "08", "etiqueta": "MYTH", "abajo": "SINKS?", "cerca": 2.6}, {…}], "centro": "VS"}`.

## Títulos
- **Nunca el título exacto de la búsqueda** (lo tienen 20 clones). Búsqueda + giro propio, ≤ 50 caracteres.
- Nuestro giro de marca: **es un muñeco de pruebas de choque de verdad** («Crash Test Dummy»): «Dropping a Crash
  Test Dummy From Space» no lo tiene nadie.
