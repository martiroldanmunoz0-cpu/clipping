#!/usr/bin/env python3
"""Cambia el día y la hora de publicación de un vídeo ya subido (también en YouTube).

Uso (lo lanza .github/workflows/reprogramar.yml desde el panel):
    python herramientas/reprogramar.py --guion 001-kola-superdeep --fecha 2026-12-06 --hora 19:30
La fecha y la hora son de España (Europe/Madrid). Si el vídeo ya es público, no cambia nada.
"""
from __future__ import annotations

import argparse, datetime as dt, json, os, sys
from pathlib import Path
from zoneinfo import ZoneInfo

ROOT = Path(__file__).resolve().parent.parent
REG = ROOT / "data" / "publicados.json"


def youtube():
    from google.oauth2.credentials import Credentials
    from googleapiclient.discovery import build
    creds = Credentials(None, refresh_token=os.environ["YT_REFRESH_TOKEN"], token_uri="https://oauth2.googleapis.com/token",
                        client_id=os.environ["YT_CLIENT_ID"], client_secret=os.environ["YT_CLIENT_SECRET"])
    return build("youtube", "v3", credentials=creds, cache_discovery=False)


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--guion", required=True); ap.add_argument("--fecha", required=True); ap.add_argument("--hora", required=True)
    a = ap.parse_args()
    cuando = dt.datetime.fromisoformat(f"{a.fecha}T{a.hora}").replace(tzinfo=ZoneInfo("Europe/Madrid"))
    if cuando < dt.datetime.now(dt.timezone.utc) + dt.timedelta(minutes=15):
        sys.exit("La nueva fecha tiene que ser al menos 15 minutos en el futuro.")
    reg = json.loads(REG.read_text(encoding="utf-8")) if REG.exists() else []
    item = next((x for x in reg if x["guion"] == a.guion), None)
    if not item:
        sys.exit(f"{a.guion} no está programado.")
    yt = youtube()
    st = yt.videos().list(part="status", id=item["video_id"]).execute().get("items", [])
    if not st:
        sys.exit("El vídeo ya no existe en YouTube.")
    if st[0]["status"].get("privacyStatus") == "public":
        item["estado"] = "public"
        print("Ya está publicado: no se cambia nada.")
    else:
        iso = cuando.astimezone(dt.timezone.utc).strftime("%Y-%m-%dT%H:%M:%S.000Z")
        yt.videos().update(part="status", body={"id": item["video_id"], "status": {
            "privacyStatus": "private", "publishAt": iso, "selfDeclaredMadeForKids": False, "containsSyntheticMedia": True}}).execute()
        item["publica"] = cuando.astimezone(dt.timezone.utc).isoformat()
        print(f"{a.guion} → {cuando.isoformat()}")
    REG.write_text(json.dumps(reg, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    return 0


if __name__ == "__main__":
    sys.exit(main())
