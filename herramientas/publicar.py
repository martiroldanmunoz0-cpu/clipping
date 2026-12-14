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


def capitulos(guion: Path) -> list[str]:
    """Capítulos de YouTube a partir de salida/<NNN>/timeline.json (líneas con "capitulo")."""
    tl = ROOT / "salida" / guion.stem.split("-")[0] / "timeline.json"
    if not tl.exists():
        return []
    ep = json.loads(guion.read_text(encoding="utf-8"))
    cap = {l["id"]: l["capitulo"] for l in ep["lineas"] if l.get("capitulo")}
    out = []
    for l in json.loads(tl.read_text(encoding="utf-8"))["lineas"]:
        if l["id"] in cap:
            s = 0 if not out else int(l["inicio"] - l.get("pausa_antes", 0))
            out.append(f"{s // 60}:{s % 60:02d} {cap[l['id']]}")
    return out if len(out) >= 3 else []


def descripcion(ep: dict, guion: Path | None = None, reg: dict | None = None) -> str:
    partes = [ep.get("descripcion") or ep["titulo"], ""]
    if ep.get("eleccion"):  # serie A/B: el voto también en la descripción (los votos se cuentan en los comentarios)
        el = ep["eleccion"]
        partes = [f"👇 YOU decide part {int(ep.get('parte', 1)) + 1}. Comment A or B:", f"A = {el['a']}", f"B = {el['b']}", ""] + partes
    rel = ep.get("relacionado")  # Short → su vídeo largo (también hay que ponerlo como «Vídeo relacionado» en Studio)
    if rel and reg is None and REG.exists():
        reg = {r["guion"]: r for r in json.loads(REG.read_text(encoding="utf-8"))}
    if rel and reg and rel in reg:
        partes = [f"▶ Full video: https://youtube.com/watch?v={reg[rel]['video_id']}", ""] + partes
    partes += ["Dummy tries it so you don't have to.", ""]
    caps = capitulos(guion) if guion and ep.get("tipo") == "largo" else []
    if caps:
        partes += ["Chapters:"] + caps + [""]
    if ep.get("fuentes"):
        partes += ["Sources:"] + [f"- {f}" for f in ep["fuentes"]] + [""]
    partes += ["#whatif #science #animation" if ep.get("tipo") == "largo" else "#shorts #whatif #science"]
    return limpiar("\n".join(partes))


def limpiar(texto: str) -> str:
    """YouTube rechaza (400 invalidDescription) descripciones con < o > o de más de 5.000 bytes."""
    for a, b in ((">=", "≥"), ("<=", "≤"), (">", "›"), ("<", "‹")):
        texto = texto.replace(a, b)
    while len(texto.encode("utf-8")) > 5000:
        texto = texto[: -100].rsplit("\n", 1)[0]
    return texto


def main() -> int:
    guion, video, cuando = Path(sys.argv[1]), Path(sys.argv[2]), sys.argv[3]
    ep = json.loads(guion.read_text(encoding="utf-8"))
    publish_at = dt.datetime.fromisoformat(cuando).astimezone(dt.timezone.utc)
    creds = Credentials(None, refresh_token=os.environ["YT_REFRESH_TOKEN"], token_uri="https://oauth2.googleapis.com/token",
                        client_id=os.environ["YT_CLIENT_ID"], client_secret=os.environ["YT_CLIENT_SECRET"])
    yt = build("youtube", "v3", credentials=creds, cache_discovery=False)
    body = {
        "snippet": {"title": limpiar(ep["titulo"])[:100], "description": descripcion(ep, guion), "tags": ep.get("tags", [])[:15],
                    "categoryId": "28", "defaultLanguage": ep.get("idioma", "en"), "defaultAudioLanguage": ep.get("idioma", "en")},
        "status": {"privacyStatus": "private", "publishAt": publish_at.strftime("%Y-%m-%dT%H:%M:%S.000Z"),
                   "selfDeclaredMadeForKids": False, "containsSyntheticMedia": True},
    }
    req = yt.videos().insert(part="snippet,status", body=body, media_body=MediaFileUpload(str(video), chunksize=-1, resumable=True))
    res = None
    while res is None:
        _, res = req.next_chunk()
    vid = res["id"]
    largo = ep.get("tipo") == "largo"
    portada = video.with_suffix(".jpg")
    if largo and portada.exists():
        try:  # miniatura propia (requiere canal verificado)
            yt.thumbnails().set(videoId=vid, media_body=MediaFileUpload(str(portada), mimetype="image/jpeg")).execute()
            print("miniatura subida")
        except Exception as e:  # noqa: BLE001
            print(f"no se pudo subir la miniatura: {e}")
    try:  # su lista de reproducción (serie en orden / ciencia)
        from listas import meter
        print(f"lista: {meter(yt, ep, vid)}")
    except Exception as e:  # noqa: BLE001
        print(f"no se pudo meter en la lista: {e}")
    # 14-dic: 0 comentarios en casi todos los Shorts. Una pregunta fácil de contestar (sí/no, A/B) en un comentario del
    # canal da a la gente algo que escribir; los comentarios son una de las señales que YouTube compara.
    txt = None
    if ep.get("eleccion"):
        el = ep["eleccion"]
        txt = f"What should Dummy do next? 👇\nA = {el['a']}\nB = {el['b']}\nThe most voted wins part {int(ep.get('parte', 1)) + 1}."
    elif ep.get("pregunta"):
        txt = ep["pregunta"]
    if txt:
        try:  # en vídeos programados a veces YouTube no deja comentar aún: entonces fíjalo a mano en Studio
            yt.commentThreads().insert(part="snippet", body={"snippet": {"videoId": vid, "topLevelComment": {
                "snippet": {"textOriginal": txt}}}}).execute()
            print("comentario de voto publicado (fíjalo en Studio: ⋮ → Fijar)")
        except Exception as e:  # noqa: BLE001
            print(f"no se pudo comentar (aún privado): {e}")
    url = f"https://youtube.com/watch?v={vid}" if largo else f"https://youtube.com/shorts/{vid}"
    reg = json.loads(REG.read_text(encoding="utf-8")) if REG.exists() else []
    reg.append({"guion": guion.stem, "video_id": vid, "url": url,
                "publica": publish_at.isoformat(), "estado": res.get("status", {}).get("privacyStatus")})
    REG.parent.mkdir(exist_ok=True)
    REG.write_text(json.dumps(reg, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    print(f"subido: {url}  (se publica {publish_at.isoformat()})")
    return 0


if __name__ == "__main__":
    sys.exit(main())
