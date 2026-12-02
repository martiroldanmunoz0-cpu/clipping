#!/usr/bin/env python3
"""Pone la miniatura (portada.jpg) a un vídeo ya subido a YouTube.

Uso (lo lanza .github/workflows/miniatura.yml):  python herramientas/miniatura_yt.py 002-centro-de-la-tierra salida/002/portada.jpg
YouTube solo deja poner miniaturas propias si el canal está VERIFICADO (youtube.com/verify, con el teléfono).
"""
import json, os, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def main() -> int:
    guion, img = sys.argv[1], sys.argv[2]
    reg = json.loads((ROOT / "data" / "publicados.json").read_text(encoding="utf-8"))
    item = next((x for x in reg if x["guion"] == guion), None)
    if not item:
        print(f"{guion} aún no está subido a YouTube: la miniatura se pondrá sola al publicarlo."); return 0
    from google.oauth2.credentials import Credentials
    from googleapiclient.discovery import build
    from googleapiclient.http import MediaFileUpload
    creds = Credentials(None, refresh_token=os.environ["YT_REFRESH_TOKEN"], token_uri="https://oauth2.googleapis.com/token",
                        client_id=os.environ["YT_CLIENT_ID"], client_secret=os.environ["YT_CLIENT_SECRET"])
    yt = build("youtube", "v3", credentials=creds, cache_discovery=False)
    try:
        yt.thumbnails().set(videoId=item["video_id"], media_body=MediaFileUpload(img, mimetype="image/jpeg")).execute()
    except Exception as e:  # noqa: BLE001
        if "permissions to upload and set custom video thumbnails" in str(e):
            print("::error::YouTube no deja poner miniaturas: verifica el canal en https://www.youtube.com/verify (teléfono) y vuelve a pulsar «Miniatura».")
        else:
            print(f"::error::No se pudo poner la miniatura: {e}")
        return 1
    print(f"miniatura puesta en {item['url']}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
