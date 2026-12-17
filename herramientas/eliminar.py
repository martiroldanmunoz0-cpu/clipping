#!/usr/bin/env python3
"""Elimina un vídeo: de YouTube (si estaba subido), del calendario y del panel. El guion se conserva.

Uso (lo lanza .github/workflows/eliminar.yml desde el panel):
    python herramientas/eliminar.py --guion 001-kola-superdeep [--aunque_publico]
Por seguridad, si el vídeo ya es público en YouTube no se borra salvo con --aunque_publico.
El vídeo del panel (rama gh-pages) lo borra el propio workflow.
"""
from __future__ import annotations

import argparse, datetime as dt, json, sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from reprogramar import REG, youtube  # noqa: E402

ELIM = REG.parent / "eliminados.json"


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--guion", required=True); ap.add_argument("--aunque_publico", action="store_true")
    ap.add_argument("--video_id", default="")  # solo esa copia (p. ej. un duplicado)
    a = ap.parse_args()
    reg = json.loads(REG.read_text(encoding="utf-8")) if REG.exists() else []
    item = next((x for x in reg if x["guion"] == a.guion and (not a.video_id or x["video_id"] == a.video_id)), None)
    if item:
        yt = youtube()
        st = yt.videos().list(part="status", id=item["video_id"]).execute().get("items", [])
        if st and st[0]["status"].get("privacyStatus") == "public" and not a.aunque_publico:
            sys.exit("Ya es público en YouTube: no se borra (márcalo «aunque sea público» si de verdad quieres).")
        if st:
            yt.videos().delete(id=item["video_id"]).execute()
            print(f"borrado de YouTube: {item['video_id']}")
        reg = [x for x in reg if not (x["guion"] == a.guion and (not a.video_id or x["video_id"] == a.video_id))]
        REG.write_text(json.dumps(reg, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    el = json.loads(ELIM.read_text(encoding="utf-8")) if ELIM.exists() else []
    el.append({"guion": a.guion, "video_id": item and item["video_id"], "cuando": dt.datetime.now(dt.timezone.utc).isoformat()})
    ELIM.parent.mkdir(exist_ok=True)
    ELIM.write_text(json.dumps(el, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    print(f"{a.guion} eliminado del calendario")
    return 0


if __name__ == "__main__":
    sys.exit(main())
