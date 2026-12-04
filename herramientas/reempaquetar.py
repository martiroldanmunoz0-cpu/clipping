#!/usr/bin/env python3
"""Cambia título y descripción de un vídeo YA SUBIDO a los del guion (lo ejecuta .github/workflows/reempaquetar.yml).

    python herramientas/reempaquetar.py 002-centro-de-la-tierra [003-todos-los-planetas …]

Solo toca título y descripción (mantiene etiquetas, categoría e idioma de YouTube si el guion no trae otras).
Si existe la miniatura (Release video-<guion>/portada.jpg descargada en miniaturas/<guion>.jpg) la intenta poner
(necesita el canal verificado). Guarda el título anterior en data/reempaquetado.json para poder deshacerlo.
"""
from __future__ import annotations

import datetime as dt, json, os, sys
from pathlib import Path

from google.oauth2.credentials import Credentials
from googleapiclient.discovery import build
from googleapiclient.http import MediaFileUpload

sys.path.insert(0, str(Path(__file__).resolve().parent))
from publicar import descripcion  # noqa: E402

ROOT = Path(__file__).resolve().parent.parent
REG, HIST = ROOT / "data/publicados.json", ROOT / "data/reempaquetado.json"


def main(guiones: list[str]) -> int:
    creds = Credentials(None, refresh_token=os.environ["YT_REFRESH_TOKEN"], token_uri="https://oauth2.googleapis.com/token",
                        client_id=os.environ["YT_CLIENT_ID"], client_secret=os.environ["YT_CLIENT_SECRET"])
    yt = build("youtube", "v3", credentials=creds, cache_discovery=False)
    reg = {r["guion"]: r for r in json.loads(REG.read_text(encoding="utf-8"))}
    hist = json.loads(HIST.read_text(encoding="utf-8")) if HIST.exists() else []
    fallos = 0
    for g in guiones:
        if g not in reg:
            print(f"::error::{g} no está en data/publicados.json"); fallos += 1; continue
        f = next(ROOT.glob(f"guiones/*/{g}.json"))
        ep = json.loads(f.read_text(encoding="utf-8"))
        vid = reg[g]["video_id"]
        items = yt.videos().list(part="snippet", id=vid).execute().get("items", [])
        if not items:
            print(f"::error::{g}: el vídeo {vid} no existe en YouTube"); fallos += 1; continue
        sn = items[0]["snippet"]
        antes = {"title": sn["title"], "description": sn.get("description", "")}
        nuevo = {"title": ep["titulo"][:100], "description": descripcion(ep, f, reg), "categoryId": sn["categoryId"],
                 "tags": ep.get("tags", sn.get("tags", []))[:15],
                 "defaultLanguage": sn.get("defaultLanguage", ep.get("idioma", "en")),
                 "defaultAudioLanguage": sn.get("defaultAudioLanguage", ep.get("idioma", "en"))}
        yt.videos().update(part="snippet", body={"id": vid, "snippet": nuevo}).execute()
        print(f"{g}: «{antes['title']}» → «{nuevo['title']}»")
        hist.append({"guion": g, "video_id": vid, "fecha": dt.datetime.now(dt.timezone.utc).isoformat(), "antes": antes,
                     "despues": {"title": nuevo["title"]}})
        mini = ROOT / "miniaturas" / f"{g}.jpg"
        if mini.exists():
            try:
                yt.thumbnails().set(videoId=vid, media_body=MediaFileUpload(str(mini), mimetype="image/jpeg")).execute()
                print(f"{g}: miniatura puesta")
            except Exception as e:  # noqa: BLE001
                print(f"::warning::{g}: no se pudo poner la miniatura (¿canal sin verificar?): {e}")
    HIST.write_text(json.dumps(hist, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    return 1 if fallos else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
