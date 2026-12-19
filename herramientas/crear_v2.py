#!/usr/bin/env python3
"""crear_v2.py — monta las versiones _v2 de los vídeos largos (encargo editor/estratega, 19-dic-2026).

NO toca los guiones originales ni ningún archivo de animación: crea un guion NUEVO
guiones/largos/7NN-<nombre>_v2.json (7NN = 700 + número original, para que su carpeta de salida
salida/7NN no pise salida/0NN) y copia a salida/7NN/voz las frases de voz que no cambian.

Solo se usan escenas/acciones que ya existen en el guion original: una frase nueva copia los
parámetros de escena de una frase de referencia (`como`). Los cambios son de guion:
quitar relleno, reordenar, y frases nuevas de gancho/re-gancho (voz nueva con la misma voz clonada).

    python3 herramientas/crear_v2.py            # crea/actualiza los 7
    python3 herramientas/crear_v2.py 002        # solo uno
"""
from __future__ import annotations

import json, shutil, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
NO_COPIAR = {"id", "texto", "emo", "capitulo", "pantalla", "habla", "clave", "bocadillo", "planos", "gancho_cerca"}
MIN = ROOT / "miniaturas_nuevas"

# borrar: ids que se quitan · mover: (id, detrás_de) · nuevas: (detrás_de, {id, emo, texto, como, ...extra})
V2 = {
    "002": dict(
        titulo="What If You Fell Through the Earth?",
        miniatura="A_curiosidad",
        borrar=["02", "03", "06", "18", "19", "20", "56"],
        nuevas=[
            ("05", dict(id="05n", emo="tension", como="49", pantalla="ALL 4 LIVES",
                        texto="He has four lives. Before he reaches the other side, he's going to need every single one.")),
            ("30", dict(id="30n", emo="misterio", como="27", pantalla="AN OCEAN?",
                        texto="But the next layer hides something nobody expected. An ocean, four hundred kilometers underground.")),
            ("58", dict(id="58n", emo="misterio", como="61", pantalla="THE CENTER",
                        texto="So there's only one way left to reach the center. And what happens there breaks everything you know about falling.")),
        ],
        capitulo0="The fall",
    ),
    "003": dict(
        titulo="How Every Planet Would Kill You (Except One)",
        miniatura="C_contraste",
        pantalla0="7 WAYS TO DIE",
        borrar=["02", "04", "19"],
        nuevas=[
            ("03", dict(id="03n", emo="tension", como="17", pantalla="ONLY 1 SAFE",
                        texto="He has four lives. And only one of these planets won't take one.")),
            ("21", dict(id="21n", emo="misterio", como="22",
                        texto="But the next planet looks friendly. That's exactly what makes it dangerous.")),
        ],
    ),
    "007": dict(
        titulo="Dropping a Crash Test Dummy From Space",
        miniatura="A_curiosidad",
        borrar=["03", "07", "08", "19"],
        nuevas=[
            ("02", dict(id="02n", emo="humor", como="66", pantalla="NO PARACHUTE",
                        texto="Oh, and he has no parachute. Just a backpack.")),
            ("50", dict(id="50n", emo="misterio", como="51",
                        texto="But the most dangerous part of this fall is still below him. And it isn't the ground.")),
        ],
    ),
    "008": dict(
        titulo="Dropping a Crash Test Dummy Into a Volcano",
        miniatura="C_contraste",
        borrar=["03", "04", "05", "31", "54", "66", "67", "68"],
        nuevas=[
            ("02", dict(id="02n", emo="tension", como="01", pantalla="7 MYTHS",
                        texto="Seven volcano myths. Three lives. And the first test starts the moment that rope snaps.")),
        ],
    ),
    "015": dict(
        titulo="What If Dummy Sank to the Bottom of the Ocean?",
        miniatura="B_emocion",
        borrar=["03", "04", "05"],
        nuevas=[
            ("02", dict(id="02n", emo="misterio", como="23", pantalla="11 KM DOWN",
                        texto="On the way to the deepest point on Earth, he'll meet a fish with a light on its head, and something that should never be down there.")),
        ],
    ),
    "016": dict(
        titulo="Dropping a Crash Test Dummy Into a Tornado",
        miniatura="C_contraste",
        borrar=["03", "04", "05", "06"],
        nuevas=[
            ("02", dict(id="02n", emo="misterio", como="35", pantalla="INSIDE IT",
                        texto="By the end, he'll be inside it, looking straight up. Almost nobody has seen that and lived.")),
        ],
    ),
    "021": dict(
        titulo="Dropping a Crash Test Dummy Into a Black Hole",
        miniatura="A_curiosidad",
        borrar=[],
        mover=[("14", "47"), ("15", "14")],
        nuevas=[
            ("13", dict(id="13n", emo="tension", como="19",
                        texto="And in about thirty seconds, his own feet are going to try to pull him in half.")),
        ],
    ),
}


def crear(num: str, cfg: dict) -> Path:
    org = next((ROOT / "guiones/largos").glob(f"{num}-*.json"))
    g = json.loads(org.read_text(encoding="utf-8"))
    por_id = {l["id"]: l for l in g["lineas"]}
    L = [dict(l) for l in g["lineas"] if l["id"] not in cfg.get("borrar", [])]
    for i, tras in cfg.get("mover", []):
        l = next(x for x in L if x["id"] == i); L.remove(l)
        L.insert(next(k for k, x in enumerate(L) if x["id"] == tras) + 1, l)
    for tras, n in cfg.get("nuevas", []):
        ref = por_id[n.pop("como")]
        nueva = {k: v for k, v in ref.items() if k not in NO_COPIAR}
        nueva = {"id": n.pop("id"), "emo": n.pop("emo"), **nueva, **n}
        L.insert(next(k for k, x in enumerate(L) if x["id"] == tras) + 1, nueva)
    if cfg.get("pantalla0"):
        L[0]["pantalla"] = cfg["pantalla0"]
    if cfg.get("capitulo0"):
        L[0]["capitulo"] = cfg["capitulo0"]
    # el capítulo de una línea borrada pasa a la siguiente que queda
    vivos = {l["id"] for l in L}
    for k, l in enumerate(g["lineas"]):
        if l["id"] not in vivos and l.get("capitulo"):
            sig = next((x for x in g["lineas"][k + 1:] if x["id"] in vivos), None)
            if sig is not None:
                d = next(x for x in L if x["id"] == sig["id"])
                d.setdefault("capitulo", l["capitulo"])
    g2 = dict(g, titulo=cfg["titulo"], lineas=L, version_de=org.stem)
    mdir = next(MIN.glob(f"{num}-*"))
    g2["miniatura_antes"] = g.get("miniatura")
    g2["miniatura"] = json.loads((mdir / f"{cfg['miniatura']}.json").read_text(encoding="utf-8"))
    dest = ROOT / "guiones/largos" / f"7{num[1:]}-{org.stem.split('-', 1)[1]}_v2.json"
    dest.write_text(json.dumps(g2, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    # voz: las frases que no cambian se reutilizan tal cual (mismo audio que el original)
    src, out = ROOT / "salida" / num / "voz", ROOT / "salida" / dest.name[:3] / "voz"
    out.mkdir(parents=True, exist_ok=True)
    for l in L:
        for ext in (".wav", ".propia"):
            f = src / f"{l['id']}{ext}"
            if f.exists() and not (out / f.name).exists():
                shutil.copy2(f, out / f.name)
    faltan = [l["id"] for l in L if not (out / f"{l['id']}.wav").exists()]
    print(f"{dest.relative_to(ROOT)}: {len(g['lineas'])} → {len(L)} frases; voz nueva para {faltan}")
    return dest


if __name__ == "__main__":
    for num in (sys.argv[1:] or V2):
        crear(num, V2[num])
