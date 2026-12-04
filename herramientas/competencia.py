#!/usr/bin/env python3
"""Qué miniaturas y títulos GANAN en YouTube para unas búsquedas (lo ejecuta .github/workflows/competencia.yml).

    python herramientas/competencia.py "what if you fell into a black hole" "what if you fell through the earth"

Por cada búsqueda guarda en data/competencia/<busqueda>/ los 12 primeros vídeos (título, canal, vistas, suscriptores,
duración) en resumen.json y su miniatura NN.jpg (480×360). También baja la miniatura que YouTube enseña AHORA de
nuestros largos (data/competencia/_nuestros/<guion>.jpg) para comprobar que la portada buena está puesta.
"""
import json, os, re, sys, urllib.request
from pathlib import Path

from google.oauth2.credentials import Credentials
from googleapiclient.discovery import build

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "data" / "competencia"
creds = Credentials(None, refresh_token=os.environ["YT_REFRESH_TOKEN"], token_uri="https://oauth2.googleapis.com/token",
                    client_id=os.environ["YT_CLIENT_ID"], client_secret=os.environ["YT_CLIENT_SECRET"])
yt = build("youtube", "v3", credentials=creds, cache_discovery=False)


def bajar(url, dest):
    try:
        urllib.request.urlretrieve(url, dest)
    except Exception as e:  # noqa: BLE001
        print("no se pudo bajar", url, e)


def mejor(th):
    for k in ("maxres", "standard", "high", "medium", "default"):
        if k in th:
            return th[k]["url"]


for q in sys.argv[1:]:
    d = OUT / re.sub(r"[^a-z0-9]+", "-", q.lower()).strip("-")
    d.mkdir(parents=True, exist_ok=True)
    ids = [i["id"]["videoId"] for i in yt.search().list(part="id", q=q, type="video", maxResults=15, regionCode="US",
                                                        relevanceLanguage="en", videoDuration="medium").execute()["items"] if i["id"].get("videoId")]
    vids = yt.videos().list(part="snippet,statistics,contentDetails", id=",".join(ids)).execute()["items"]
    chs = {c["id"]: c for c in yt.channels().list(part="statistics", id=",".join({v["snippet"]["channelId"] for v in vids})).execute()["items"]}
    res = []
    for n, v in enumerate(vids[:12], 1):
        s = v["snippet"]
        bajar(s["thumbnails"].get("high", s["thumbnails"]["default"])["url"], d / f"{n:02d}.jpg")
        res.append({"n": n, "titulo": s["title"], "canal": s["channelTitle"], "vistas": int(v["statistics"].get("viewCount", 0)),
                    "subs": int(chs.get(s["channelId"], {}).get("statistics", {}).get("subscriberCount", 0)),
                    "publicado": s["publishedAt"][:10], "duracion": v["contentDetails"]["duration"], "id": v["id"]})
    (d / "resumen.json").write_text(json.dumps({"busqueda": q, "videos": res}, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    print(f"\n== {q}"); [print(f"{r['n']:2d} {r['vistas']:>11,} vistas  {r['subs']:>10,} subs  {r['titulo']}  [{r['canal']}]") for r in res]

reg = json.loads((ROOT / "data/publicados.json").read_text(encoding="utf-8"))
(OUT / "_nuestros").mkdir(parents=True, exist_ok=True)
largos = [r for r in reg if "/watch" in r["url"]]
for v in yt.videos().list(part="snippet", id=",".join(r["video_id"] for r in largos)).execute()["items"]:
    g = next(r["guion"] for r in largos if r["video_id"] == v["id"])
    u = mejor(v["snippet"]["thumbnails"]); bajar(u, OUT / "_nuestros" / f"{g}.jpg")
    print(g, "miniatura actual:", u, "| claves:", list(v["snippet"]["thumbnails"]))
