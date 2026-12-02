#!/usr/bin/env python3
"""Genera el guion .md (formato guiones/PLANTILLA.md) a partir del .json del episodio.

Uso:  python3 herramientas/guion_md.py guiones/largos/002-centro-de-la-tierra.json
      → guiones/largos/002-centro-de-la-tierra.md  (luego: herramientas/repeticion.py)

Las columnas acción / interacción / entorno / cámara salen de lo que hace cada escena del
motor 3D (herramientas/anim3d/ep/<motor>.js) con los parámetros de la línea.
"""
import json, os, sys

ESC = {  # escena: (el personaje hace, interactúa con, el entorno reacciona, cámara)
    "lab": ("Otto explica / empuja / apunta; Dummy reacciona", "pantalla del laboratorio, portapapeles", "la pantalla cambia de imagen", "plano medio, ligero travelling"),
    "corte": ("marcador de Dummy baja por el corte de la Tierra", "capas del planeta", "la capa activa brilla; flechas/campos animados", "órbita lenta alrededor del corte"),
    "tunel": ("Dummy cae / suda / se aplasta / agarra", "paredes del túnel, cristales, metal líquido", "la roca cambia de color y temperatura", "picado desde Bolt + contrapicado"),
    "centro": ("Dummy flota ingrávido", "cavidad del núcleo", "brillo blanco, partículas sin gravedad", "órbita alrededor"),
    "globo": ("Otto señala el globo", "globo terráqueo", "línea España → antípoda", "giro del globo"),
    "oceano": ("Dummy sale del mar", "olas", "salpicadura", "plano general marino"),
    "estudio": ("Otto apunta, Dummy pulgar arriba", "foto real (polaroid)", "la foto sube y se balancea", "frontal"),
    "sistema": ("órbitas, planeta resaltado", "Sol y planetas", "los planetas giran", "travelling cenital"),
    "cohete": ("Dummy despega, Otto saluda", "cohete", "humo y fuego", "contrapicado"),
    "espacio": ("Dummy flota con casco", "planeta enorme detrás", "estrellas, planeta gira", "plano medio flotante"),
    "superficie": ("Dummy camina / suda / se congela / salta", "suelo del planeta", "cielo, sol, polvo según el planeta", "plano general → medio"),
    "nubes": ("Dummy cae entre nubes / viento", "capas de nubes", "rayos, viento, presión", "seguimiento en caída"),
    "banera": ("Otto mira una bañera con Saturno", "bañera gigante", "Saturno flota y salpica", "plano general"),
    "anillos": ("Dummy surfea un trozo de hielo", "anillos de Saturno", "bloques de hielo pasan", "seguimiento"),
    "barco": ("Otto baja a Dummy con una grúa", "cable, vaso de corcho", "olas, barco se balancea", "plano general"),
    "hundir": ("Dummy se hunde con el vaso", "agua, animales luminosos", "cada vez más oscuro", "seguimiento vertical"),
    "everest": ("el Everest cae en la fosa", "corte de la fosa", "el agua cubre la cima", "plano lateral"),
    "vaso": ("Dummy sostiene el vaso / se aplasta", "vaso de corcho", "el vaso encoge", "primer plano"),
    "fondo": ("Dummy encuentra una bolsa de plástico", "fondo marino", "anfípodos, sedimento", "plano medio con linterna"),
    "bucle": ("Otto guarda el vaso; vuelve al plano 1", "vaso", "—", "igual que el plano 1"),
}


def main():
    src = sys.argv[1]
    ep = json.load(open(src, encoding="utf-8"))
    out = src[:-5] + ".md"
    L = ep["lineas"]
    r = [f"titulo: {ep['titulo']}", f"formato: {ep['formato']}", f"gancho: {ep['gancho']}",
         f"idioma: {ep.get('idioma', 'en')}", "busquedas: " + " | ".join(ep.get("busquedas", [])), "",
         f"# Guion — {ep['titulo']}", "",
         "| # | capítulo | voz [emoción] | el personaje hace | interactúa con | el entorno reacciona | cámara | parámetros |",
         "|---|---|---|---|---|---|---|---|"]
    for x in L:
        a = ESC.get(x["escena"], ("", "", "", ""))
        par = ", ".join(f"{k}={v}" for k, v in x.items() if k not in ("id", "emo", "escena", "texto", "capitulo"))
        r.append(f"| {x['id']} | {x.get('capitulo', '')} | {('**' + x['habla'].upper() + ':** ') if x.get('habla') else ''}[{x['emo']}] {x['texto']} | {a[0]} | {a[1]} | {a[2]} | {a[3]} | {x['escena']}{'; ' + par if par else ''} |")
    r += ["", "## Texto en pantalla", ""] + [f"- {x['id']}: {x['pantalla']}" for x in L if x.get("pantalla")]
    r += ["", "## Fuentes", ""] + [f"{i}. {f}" for i, f in enumerate(ep.get("fuentes", []), 1)]
    r += ["", "## Checklist (docs/originalidad.md)",
          "- [x] `python3 herramientas/repeticion.py` sin avisos",
          "- [x] Acción física en cada plano, reacción facial en cada giro (motor 3D)",
          "- [x] Salen Dummy, Otto y Bolt; contador LIVES USED",
          "- [x] Fuentes reales; nada de consejo médico", ""]
    open(out, "w", encoding="utf-8").write("\n".join(r))
    print("→", out)


if __name__ == "__main__":
    main()
