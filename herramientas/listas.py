#!/usr/bin/env python3
"""Listas de reproducción automáticas (idea 6 del 10-dic): cada serie A/B en su lista, en orden, y la ciencia
en otra. Así quien ve la parte 2 encadena la 3 sola (más vistas por persona) y el canal se ve ordenado.

Lo usan herramientas/publicar.py (al subir cada vídeo) y herramientas/diagnostico.py (pone al día los ya subidos).
"""
from __future__ import annotations

import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent

SERIES = {  # serie del guion → título de la lista en YouTube
    "chico-nuevo": "Dummy Is The New Kid (Vote What Happens Next)",
    "in-this-town-brainrot": "In This Town… (Brainrot Series)",
    "primer-dia": "Dummy's First Day At Work",
    "la-carta": "The Letter (Dummy Series)",
}
CIENCIA = "What If… Science (Dummy Tries It)"


def guion_de(nombre: str) -> dict | None:
    for p in (ROOT / "guiones").glob(f"*/{nombre}.json"):
        return json.loads(p.read_text(encoding="utf-8"))
    return None


def titulo_lista(ep: dict) -> str:
    s = ep.get("serie")
    if s:
        return ep.get("serie_titulo") or SERIES.get(s) or s.replace("-", " ").title()
    return CIENCIA


def _listas(yt) -> dict[str, str]:
    out, tok = {}, None
    while True:
        r = yt.playlists().list(part="snippet", mine=True, maxResults=50, pageToken=tok).execute()
        out.update({p["snippet"]["title"]: p["id"] for p in r.get("items", [])})
        tok = r.get("nextPageToken")
        if not tok:
            return out


def _crear(yt, titulo: str) -> str:
    body = {"snippet": {"title": titulo, "description": "Dummy tries it so you don't have to.", "defaultLanguage": "en"},
            "status": {"privacyStatus": "public"}}
    return yt.playlists().insert(part="snippet,status", body=body).execute()["id"]


def _dentro(yt, lista: str) -> set[str]:
    out, tok = set(), None
    while True:
        r = yt.playlistItems().list(part="contentDetails", playlistId=lista, maxResults=50, pageToken=tok).execute()
        out |= {i["contentDetails"]["videoId"] for i in r.get("items", [])}
        tok = r.get("nextPageToken")
        if not tok:
            return out


def meter(yt, ep: dict, video_id: str, cache: dict | None = None) -> str:
    """Mete el vídeo en su lista (la crea si no existe). Las partes de una serie van en orden (posición = parte-1)."""
    cache = cache if cache is not None else {}
    if "listas" not in cache:
        cache["listas"] = _listas(yt)
    t = titulo_lista(ep)
    lid = cache["listas"].get(t)
    if not lid:  # recién creada: YouTube tarda en dejar leerla (404), así que empieza vacía
        lid = cache["listas"][t] = _crear(yt, t)
        cache[lid] = set()
    if lid not in cache:
        cache[lid] = _dentro(yt, lid)
    dentro = cache[lid]
    if video_id in dentro:
        return t
    item = {"snippet": {"playlistId": lid, "resourceId": {"kind": "youtube#video", "videoId": video_id}}}
    if ep.get("serie") and ep.get("parte"):
        item["snippet"]["position"] = min(int(ep["parte"]) - 1, len(dentro))
    yt.playlistItems().insert(part="snippet", body=item).execute()
    dentro.add(video_id)
    return t


def poner_al_dia(yt, reg: list[dict]) -> list[str]:
    """Para diagnostico.py: mete en su lista todo lo ya subido (por orden de publicación)."""
    hecho, cache = [], {}
    for r in sorted(reg, key=lambda r: (guion_de(r["guion"]) or {}).get("parte", 0)):
        ep = guion_de(r["guion"])
        if not ep:
            continue
        try:
            hecho.append(f"{r['guion']} → {meter(yt, ep, r['video_id'], cache)}")
        except Exception as e:  # noqa: BLE001
            hecho.append(f"{r['guion']} → ERROR {str(e)[:150]}")
    return hecho
