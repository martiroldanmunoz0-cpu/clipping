#!/usr/bin/env python3
"""Pone en OCULTO (unlisted) el vídeo original de cada largo cuando su v2 ya es público.

Decisión del usuario (19-dic-2026): los v2 salen 1 por sábado a las 19:00 y el original pasa a oculto
(no se borra: conserva vistas y enlaces, y se puede volver atrás). Las parejas están en data/v2.json.
Lo lanza .github/workflows/ocultar.yml (cada sábado después de las 19:00 y a mano). Solo toca un original
si su v2 ya está público en YouTube; si no, no hace nada.
"""
from __future__ import annotations

import datetime as dt, json, os, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
REG, V2 = ROOT / "data/publicados.json", ROOT / "data/v2.json"


def youtube():
    from google.oauth2.credentials import Credentials
    from googleapiclient.discovery import build
    creds = Credentials(None, refresh_token=os.environ["YT_REFRESH_TOKEN"], token_uri="https://oauth2.googleapis.com/token",
                        client_id=os.environ["YT_CLIENT_ID"], client_secret=os.environ["YT_CLIENT_SECRET"])
    return build("youtube", "v3", credentials=creds, cache_discovery=False)


def main() -> int:
    reg = {x["guion"]: x for x in json.loads(REG.read_text(encoding="utf-8"))}
    pares = json.loads(V2.read_text(encoding="utf-8"))
    yt, cambios = youtube(), 0
    for p in pares:
        if p.get("original_oculto"):
            continue
        nuevo, viejo = reg.get(p["v2"]), reg.get(p["original"])
        if not nuevo or not viejo:
            print(f"{p['v2']}: sin subir todavía"); continue
        st = {i["id"]: i for i in yt.videos().list(part="status", id=f"{nuevo['video_id']},{viejo['video_id']}").execute().get("items", [])}
        if st.get(nuevo["video_id"], {}).get("status", {}).get("privacyStatus") != "public":
            print(f"{p['v2']}: el v2 aún no es público"); continue
        sv = st.get(viejo["video_id"], {}).get("status")
        if not sv:
            print(f"{p['original']}: ya no existe en YouTube"); continue
        if sv.get("privacyStatus") == "public":
            yt.videos().update(part="status", body={"id": viejo["video_id"], "status": {
                "privacyStatus": "unlisted", "selfDeclaredMadeForKids": sv.get("selfDeclaredMadeForKids", False),
                "containsSyntheticMedia": True}}).execute()
            print(f"{p['original']} ({viejo['video_id']}) → oculto")
        p["original_oculto"] = dt.datetime.now(dt.timezone.utc).isoformat(timespec="minutes"); cambios += 1
    V2.write_text(json.dumps(pares, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    print(f"{cambios} original(es) ocultado(s)")
    return 0


if __name__ == "__main__":
    sys.exit(main())
