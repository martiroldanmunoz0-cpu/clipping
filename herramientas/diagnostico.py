#!/usr/bin/env python3
"""Estado REAL de los vídeos subidos en YouTube (lo ejecuta .github/workflows/diagnostico.yml).

Lee data/publicados.json y pregunta a la API: privacidad (¿privado bloqueado?), si está procesado o rechazado,
"hecho para niños", vistas/likes/comentarios y datos del canal. Escribe data/diagnostico.json.
"""
import datetime as dt, json, os
from pathlib import Path

from google.oauth2.credentials import Credentials
from googleapiclient.discovery import build

ROOT = Path(__file__).resolve().parent.parent
creds = Credentials(None, refresh_token=os.environ["YT_REFRESH_TOKEN"], token_uri="https://oauth2.googleapis.com/token",
                    client_id=os.environ["YT_CLIENT_ID"], client_secret=os.environ["YT_CLIENT_SECRET"])
yt = build("youtube", "v3", credentials=creds, cache_discovery=False)
reg = json.loads((ROOT / "data/publicados.json").read_text(encoding="utf-8"))
ahora = dt.datetime.now(dt.timezone.utc)
out = {"fecha": ahora.isoformat(), "canal": None, "videos": []}

ch = yt.channels().list(part="snippet,statistics,status,contentDetails", mine=True).execute().get("items", [])
if ch:
    c = ch[0]
    out["canal"] = {"id": c["id"], "titulo": c["snippet"]["title"], "estadisticas": c.get("statistics"),
                    "status": c.get("status")}

ids = [r["video_id"] for r in reg]
vids = {}
for i in range(0, len(ids), 50):
    for v in yt.videos().list(part="snippet,status,statistics,contentDetails,processingDetails",
                              id=",".join(ids[i:i + 50])).execute().get("items", []):
        vids[v["id"]] = v
for r in reg:
    v = vids.get(r["video_id"])
    if not v:
        out["videos"].append({"guion": r["guion"], "video_id": r["video_id"], "problema": "NO EXISTE en YouTube (borrado)"})
        continue
    st = v["status"]
    pub = r.get("publica")
    pasado = pub and dt.datetime.fromisoformat(pub) < ahora
    problemas = []
    if st.get("privacyStatus") != "public" and pasado:
        problemas.append("sigue PRIVADO aunque ya pasó la fecha → nadie puede verlo (¿API sin auditar = privado bloqueado?)")
    if st.get("uploadStatus") not in ("processed", None):
        problemas.append(f"uploadStatus={st.get('uploadStatus')} rejection={st.get('rejectionReason')} failure={st.get('failureReason')}")
    if st.get("madeForKids"):
        problemas.append("marcado como HECHO PARA NIÑOS (sin recomendaciones ni comentarios)")
    out["videos"].append({"guion": r["guion"], "video_id": v["id"], "titulo": v["snippet"]["title"],
                          "privacidad": st.get("privacyStatus"), "publishAt": st.get("publishAt"),
                          "uploadStatus": st.get("uploadStatus"), "madeForKids": st.get("madeForKids"),
                          "embeddable": st.get("embeddable"), "duracion": v["contentDetails"].get("duration"),
                          "publicado": v["snippet"].get("publishedAt"), "estadisticas": v.get("statistics"),
                          "problemas": problemas})

# ── Listas de reproducción por serie (idea 6): pone al día los ya subidos.
try:
    import sys; sys.path.insert(0, str(ROOT / "herramientas"))
    from listas import poner_al_dia
    out["listas"] = poner_al_dia(yt, reg)
except Exception as e:  # noqa: BLE001
    out["listas"] = [f"ERROR {str(e)[:200]}"]

# ── Pregunta del canal (14-dic, docs/jaula-1000.md §8): al subirlo el vídeo está privado y YouTube no deja comentar.
#    Cuando ya es público, se deja aquí la pregunta del guion ("pregunta", o el voto A/B), una sola vez.
try:
    from listas import guion_de
    cid = (out.get("canal") or {}).get("id")
    for v in out["videos"]:
        ep = guion_de(v["guion"]) or {}
        el = ep.get("eleccion")
        txt = (f"What should Dummy do next? 👇\nA = {el['a']}\nB = {el['b']}\nThe most voted wins part "
               f"{int(ep.get('parte', 1)) + 1}.") if el else ep.get("pregunta")
        if not txt or v.get("privacidad") != "public" or not cid:
            continue
        pub = v.get("publicado")  # solo vídeos recientes: no reabrir votos de series ya cerradas
        if not pub or (ahora - dt.datetime.fromisoformat(pub.replace("Z", "+00:00"))).days > 3:
            continue
        hilos = yt.commentThreads().list(part="snippet", videoId=v["video_id"], maxResults=100).execute().get("items", [])
        if any(h["snippet"]["topLevelComment"]["snippet"].get("authorChannelId", {}).get("value") == cid for h in hilos):
            continue
        yt.commentThreads().insert(part="snippet", body={"snippet": {"videoId": v["video_id"], "topLevelComment": {
            "snippet": {"textOriginal": txt}}}}).execute()
        v["pregunta_publicada"] = txt
        v.setdefault("estadisticas", {})["commentCount"] = str(int(v.get("estadisticas", {}).get("commentCount", 0) or 0) + 1)
except Exception as e:  # noqa: BLE001
    out["pregunta_error"] = str(e)[:300]

# ── Comentarios y votos A/B de las series (la parte siguiente sigue la opción ganadora).
import re
for v in out["videos"]:
    if int((v.get("estadisticas") or {}).get("commentCount", 0) or 0) == 0:
        continue
    try:
        hilos = yt.commentThreads().list(part="snippet", videoId=v["video_id"], maxResults=100,
                                         textFormat="plainText").execute().get("items", [])
    except Exception as e:  # noqa: BLE001
        v["comentarios_error"] = str(e)[:200]
        continue
    v["comentarios"] = [h["snippet"]["topLevelComment"]["snippet"]["textOriginal"][:300] for h in hilos]
    votos = {"A": 0, "B": 0}
    for t in v["comentarios"]:
        m = re.findall(r"(?<![A-Za-z])([AaBb])(?![A-Za-z])", t)
        if len(set(x.upper() for x in m)) == 1:
            votos[m[0].upper()] += 1
    v["votos"] = votos

# ── Analítica (retención, vistas "enganchadas", de dónde vienen). Con el scope "youtube" basta, pero hace falta
#    tener activada la "YouTube Analytics API" en Google Cloud. Si falla, se guarda el error y se sigue.
def analitica():
    res = {}
    try:
        ya = build("youtubeAnalytics", "v2", credentials=creds, cache_discovery=False)
        cid = out["canal"]["id"] if out["canal"] else "MINE"
        hoy = ahora.date().isoformat()
        q = lambda **k: ya.reports().query(ids="channel==MINE", startDate="2026-11-01", endDate=hoy, **k).execute()
        def filas(r):
            cab = [h["name"] for h in r.get("columnHeaders", [])]
            return [dict(zip(cab, f)) for f in r.get("rows", []) or []]
        res["por_video"] = filas(q(metrics="views,engagedViews,estimatedMinutesWatched,averageViewDuration,"
                                         "averageViewPercentage,likes,shares,subscribersGained",
                                   dimensions="video", sort="-views", maxResults=50))
        # «Visto vs. deslizado» (docs/jaula-1000.md §7): engagedViews / views. YouTube necesita ≥ 70 % para pasar
        # un Short al siguiente grupo; por debajo se queda en ~1.000 vistas. Aquí se ve sin entrar en Studio.
        nombre = {r["video_id"]: r["guion"] for r in reg}
        res["visto_vs_deslizado"] = {
            nombre.get(f["video"], f["video"]): {"vistas": f["views"], "visto_pct": round(100 * f["engagedViews"] / f["views"]),
                                                 "objetivo": 70, "ok": 100 * f["engagedViews"] / f["views"] >= 70}
            for f in res["por_video"] if f.get("views")}
        res["trafico"] = filas(q(metrics="views,engagedViews,averageViewDuration", dimensions="insightTrafficSourceType"))
        res["pais"] = filas(q(metrics="views,averageViewDuration", dimensions="country", sort="-views", maxResults=10))
        res["dispositivo"] = filas(q(metrics="views", dimensions="deviceType"))
        # quién lo ve (13-14 dic.): edad y sexo del canal, y dispositivo por vídeo (tablet/TV = público infantil o familiar)
        for k, kw in {"edad": dict(metrics="viewerPercentage", dimensions="ageGroup"),
                      "sexo": dict(metrics="viewerPercentage", dimensions="gender"),
                      "suscrito": dict(metrics="views,engagedViews,averageViewDuration", dimensions="subscribedStatus"),
                      "dispositivo_por_video": dict(metrics="views", dimensions="video,deviceType", sort="-views", maxResults=200),
                      "por_dia": dict(metrics="views,engagedViews,shares,likes,subscribersGained", dimensions="day")}.items():
            try:
                res[k] = filas(q(**kw))
            except Exception as e:  # noqa: BLE001
                res[k] = f"error: {str(e)[:200]}"
        res["retencion"] = {}
        for r in reg:
            try:
                res["retencion"][r["guion"]] = [
                    {"t": f["elapsedVideoTimeRatio"], "quedan": round(f["audienceWatchRatio"], 3),
                     "vs_similares": round(f.get("relativeRetentionPerformance") or 0, 3)}
                    for f in filas(ya.reports().query(ids="channel==MINE", startDate="2026-11-01", endDate=hoy,
                                   metrics="audienceWatchRatio,relativeRetentionPerformance",
                                   dimensions="elapsedVideoTimeRatio", filters=f"video=={r['video_id']}").execute())][::5]
            except Exception as e:
                res["retencion"][r["guion"]] = f"error: {str(e)[:200]}"
        for r in reg:
            try:
                res.setdefault("trafico_por_video", {})[r["guion"]] = filas(q(
                    metrics="views,engagedViews", dimensions="insightTrafficSourceType", filters=f"video=={r['video_id']}"))
            except Exception as e:
                res.setdefault("trafico_por_video", {})[r["guion"]] = f"error: {str(e)[:200]}"
    except Exception as e:
        res["error"] = str(e)[:600]
    return res

out["analitica"] = analitica()

p = ROOT / "data/diagnostico.json"
p.write_text(json.dumps(out, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
print(p.read_text())
