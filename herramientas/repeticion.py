#!/usr/bin/env python3
"""Comprobador anti-repetición para guiones.

Compara un guion nuevo con todos los guiones anteriores de guiones/ y avisa si se parece
demasiado (mismo gancho, misma estructura, mismas frases). YouTube desmonetiza los canales
cuyos vídeos parecen hechos con la misma plantilla; esto lo detecta antes de grabar.

Uso:
    python3 herramientas/repeticion.py guiones/shorts/012-nuevo.md
    python3 herramientas/repeticion.py --todo          # revisa el canal entero

Formato de guion recomendado (cabecera opcional):
    formato: que-pasaria-si | como-funciona | historia-real | mito-o-verdad | respuesta-comentario | historia
    gancho: La primera frase hablada
"""
import json, os, re, sys, unicodedata
from collections import Counter

RAIZ = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "guiones")
UMBRAL_TEXTO = 0.25     # similitud de trigramas a partir de la que avisamos
UMBRAL_GANCHO = 0.45    # los ganchos se parecen antes: umbral propio
MAX_MISMO_FORMATO = 3   # cuántos seguidos del mismo formato se permiten


def norm(t):
    t = unicodedata.normalize("NFKD", t.lower())
    t = "".join(c for c in t if not unicodedata.combining(c))
    return re.findall(r"[a-z0-9ñ]+", t)


def trigramas(palabras):
    return Counter(zip(palabras, palabras[1:], palabras[2:]))


def similitud(a, b):
    if not a or not b:
        return 0.0
    inter = sum((a & b).values())
    return inter / min(sum(a.values()), sum(b.values()))


def leer(ruta):
    with open(ruta, encoding="utf-8") as f:
        txt = f.read()
    meta = dict(re.findall(r"^(formato|gancho):\s*(.+)$", txt, re.M | re.I))
    meta = {k.lower(): v.strip() for k, v in meta.items()}
    cuerpo = re.sub(r"^(formato|gancho|titulo|título|fuentes?):.*$", "", txt, flags=re.M | re.I)
    cuerpo = re.sub(r"^#.*$", "", cuerpo, flags=re.M)
    palabras = norm(cuerpo)
    gancho = meta.get("gancho") or " ".join(palabras[:20])
    return {"ruta": ruta, "formato": meta.get("formato", "?"), "palabras": palabras,
            "tri": trigramas(palabras), "gancho": trigramas(norm(gancho))}


def todos():
    out = []
    for d, _, fs in os.walk(RAIZ):
        for f in sorted(fs):
            if f.endswith(".md") and not f.startswith("PLANTILLA"):
                out.append(os.path.join(d, f))
    return sorted(out)


def revisar(nuevo, anteriores):
    n = leer(nuevo)
    avisos = []
    # Un Short que es el «tráiler» de un largo (campo "relacionado" del .json) puede parecerse a ESE largo:
    # comparte escenas y datos a propósito, para mandar al espectador al vídeo completo.
    js = os.path.splitext(nuevo)[0] + ".json"
    rel = json.load(open(js, encoding="utf-8")).get("relacionado") if os.path.exists(js) else None
    for r in anteriores:
        if os.path.abspath(r) == os.path.abspath(nuevo):
            continue
        if rel and os.path.basename(r).startswith(rel):
            continue
        a = leer(r)
        s = similitud(n["tri"], a["tri"])
        g = similitud(n["gancho"], a["gancho"])
        if s >= UMBRAL_TEXTO:
            avisos.append(f"TEXTO  {s:.0%} parecido a {os.path.relpath(r)}")
        if g >= UMBRAL_GANCHO:
            avisos.append(f"GANCHO {g:.0%} parecido a {os.path.relpath(r)}")
    previos = [leer(r)["formato"] for r in anteriores if os.path.abspath(r) != os.path.abspath(nuevo)]
    racha = 0
    for f in reversed(previos):
        if f == n["formato"] and f != "?":
            racha += 1
        else:
            break
    if racha >= MAX_MISMO_FORMATO:
        avisos.append(f"FORMATO '{n['formato']}' usado {racha} veces seguidas: cambia de formato")
    if n["formato"] == "?":
        avisos.append("Sin 'formato:' en la cabecera: no se puede vigilar la rotación de formatos")
    return avisos


def main():
    args = sys.argv[1:]
    if not args:
        print(__doc__)
        return 2
    rutas = todos()
    objetivos = rutas if args[0] == "--todo" else args
    fallos = 0
    for obj in objetivos:
        previos = [r for r in rutas if r < obj] if args[0] == "--todo" else rutas
        avisos = revisar(obj, previos)
        estado = "OK " if not avisos else "OJO"
        print(f"[{estado}] {os.path.relpath(obj)}")
        for a in avisos:
            print("      " + a)
        fallos += bool(avisos)
    return 1 if fallos else 0


if __name__ == "__main__":
    sys.exit(main())
