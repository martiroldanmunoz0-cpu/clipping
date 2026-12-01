#!/usr/bin/env python3
"""Sube un vídeo a YouTube programado (privado hasta la fecha de publicación).

Uso (lo ejecuta .github/workflows/publicar.yml):
    python herramientas/publicar.py guiones/shorts/001-kola-superdeep.json video.mp4 2026-12-05T19:00:00+01:00

Necesita los secretos YT_CLIENT_ID, YT_CLIENT_SECRET, YT_REFRESH_TOKEN (ver docs/CONFIGURACION.md).
Título, descripción, etiquetas y fuentes salen del guion. Guarda el resultado en data/publicados.json.
Igual que en Youtube-auto: si la API no está auditada, YouTube lo deja en privado; entonces solo hay que
cambiarlo a "Programado" en YouTube Studio.
"""
from __future__ import annotations

import datetime as dt, json, os, sys
from pathlib import Path

from google.oauth2.credentials import Credentials
from googleapiclient.discovery import build
from googleapiclient.http import MediaFileUpload

ROOT = Path(__file__).resolve().parent.parent
REG = ROOT / "data" / "publicados.json"


def descripcion(ep: dict) -> str:
    partes = [ep.get("descripcion") or ep["titulo"], ""]
    partes += ["Dummy tries it so you don't have to.", ""]
    if ep.get("fuentes"):
        partes += ["Sources:"] + [f"- {f}" for f in ep["fuentes"]] + [""]
    partes += ["#shorts #whatif #science"]
    return "\n".join(partes)


def main() -> int:
    guion, video, cuando = Path(sys.argv[1]), Path(sys.argv[2]), sys.argv[3]
    ep = json.loads(guion.read_text(encoding="utf-8"))
    publish_at = dt.datetime.fromisoformat(cuando).astimezone(dt.timezone.utc)
    creds = Credentials(None, refresh_token=os.environ["YT_REFRESH_TOKEN"], token_uri="https://oauth2.googleapis.com/token",
                        client_id=os.environ["YT_CLIENT_ID"], client_secret=os.environ["YT_CLIENT_SECRET"])
    yt = build("youtube", "v3", credentials=creds, cache_discovery=False)
    body = {
        "snippet": {"title": ep["titulo"][:100], "description": descripcion(ep), "tags": ep.get("tags", [])[:15],
                    "categoryId": "28", "defaultLanguage": ep.get("idioma", "en"), "defaultAudioLanguage": ep.get("idioma", "en")},
        "status": {"privacyStatus": "private", "publishAt": publish_at.strftime("%Y-%m-%dT%H:%M:%S.000Z"),
                   "selfDeclaredMadeForKids": False, "containsSyntheticMedia": True},
    }
    req = yt.videos().insert(part="snippet,status", body=body, media_body=MediaFileUpload(str(video), chunksize=-1, resumable=True))
    res = None
    while res is None:
        _, res = req.next_chunk()
    vid = res["id"]
    reg = json.loads(REG.read_text(encoding="utf-8")) if REG.exists() else []
    reg.append({"guion": guion.stem, "video_id": vid, "url": f"https://youtube.com/shorts/{vid}",
                "publica": publish_at.isoformat(), "estado": res.get("status", {}).get("privacyStatus")})
    REG.parent.mkdir(exist_ok=True)
    REG.write_text(json.dumps(reg, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    print(f"subido: https://youtube.com/shorts/{vid}  (se publica {publish_at.isoformat()})")
    return 0


if __name__ == "__main__":
    sys.exit(main())
