#!/usr/bin/env python3
"""Publica un vídeo en TikTok con la Content Posting API (oficial, gratis). Lo usan los workflows tiktok.yml y publicar.yml.

    python herramientas/tiktok.py url                         → enlace para autorizar la app (paso 1 de «Conectar TikTok»)
    python herramientas/tiktok.py conectar "<dirección o código>" → cambia el código por el token y lo guarda en el secreto TT_REFRESH_TOKEN
    python herramientas/tiktok.py publicar guion.json video.mp4  → sube el vídeo (privado hasta que TikTok audite la app)

Secretos: TT_CLIENT_KEY, TT_CLIENT_SECRET, TT_REFRESH_TOKEN y GH_PAT (token de GitHub con permiso «Secrets: write»
en este repo, para guardar el token de TikTok, que cambia). Variable opcional TT_PRIVACIDAD: SELF_ONLY (por defecto;
lo único que permite TikTok antes de la auditoría) o PUBLIC_TO_EVERYONE (después).
"""
from __future__ import annotations

import json, os, subprocess, sys, time, urllib.parse, urllib.request
from pathlib import Path

API = "https://open.tiktokapis.com/v2"
REDIRECT = os.environ.get("TT_REDIRECT", "https://martiroldanmunoz0-cpu.github.io/clipping/")
SCOPES = "user.info.basic,video.publish,video.upload"


class ErrorTikTok(Exception):
    pass


def pedir(url, data=None, token=None, form=False, metodo=None, cab=None, lanzar=False):
    h = dict(cab or {})
    if token:
        h["Authorization"] = f"Bearer {token}"
    if data is not None and not isinstance(data, bytes):
        if form:
            data = urllib.parse.urlencode(data).encode(); h["Content-Type"] = "application/x-www-form-urlencoded"
        else:
            data = json.dumps(data).encode(); h["Content-Type"] = "application/json; charset=UTF-8"
    req = urllib.request.Request(url, data=data, headers=h, method=metodo or ("POST" if data is not None else "GET"))
    try:
        with urllib.request.urlopen(req, timeout=300) as r:
            txt = r.read().decode() or "{}"
    except urllib.error.HTTPError as e:
        txt = e.read().decode()
        print(f"TikTok respondió {e.code}: {txt[:500]}")
        if lanzar:
            raise ErrorTikTok(txt)
        raise SystemExit(1)
    return json.loads(txt)


def guardar_secreto(nombre, valor):
    if not os.environ.get("GH_TOKEN"):
        print(f"::warning::no hay GH_PAT: no se puede guardar {nombre} (créalo, ver docs/tiktok.md)"); return False
    subprocess.run(["gh", "secret", "set", nombre, "--repo", os.environ["GITHUB_REPOSITORY"], "--body", valor], check=True)
    return True


def token():
    ck, cs, rt = os.environ["TT_CLIENT_KEY"], os.environ["TT_CLIENT_SECRET"], os.environ.get("TT_REFRESH_TOKEN", "")
    if not rt:
        sys.exit("Falta TT_REFRESH_TOKEN: ejecuta antes «Conectar TikTok» (docs/tiktok.md).")
    r = pedir(f"{API}/oauth/token/", {"client_key": ck, "client_secret": cs, "grant_type": "refresh_token", "refresh_token": rt}, form=True)
    if "access_token" not in r:
        sys.exit(f"No se pudo renovar el token de TikTok: {r}. Vuelve a ejecutar «Conectar TikTok».")
    if r.get("refresh_token") and r["refresh_token"] != rt:
        print("::add-mask::" + r["refresh_token"]); guardar_secreto("TT_REFRESH_TOKEN", r["refresh_token"])
    return r["access_token"]


def pie(ep):
    tags = " ".join("#" + "".join(w.capitalize() if i else w for i, w in enumerate(t.split())) for t in ep.get("tags", [])[:6])
    txt = f"{ep['titulo']}\n\n{ep.get('descripcion', '')}\n\n{tags} #fyp"
    return txt[:2200]


def publicar(guion, video):
    ep = json.loads(Path(guion).read_text(encoding="utf-8")); tok = token()
    info = pedir(f"{API}/post/publish/creator_info/query/", {}, token=tok).get("data", {})
    opciones = info.get("privacy_level_options", [])
    priv = os.environ.get("TT_PRIVACIDAD") or "SELF_ONLY"
    if opciones and priv not in opciones:
        priv = "SELF_ONLY" if "SELF_ONLY" in opciones else opciones[0]
    print(f"cuenta: {info.get('creator_username')} · privacidad: {priv}")
    n = os.path.getsize(video); MB = 1024 * 1024
    trozo = n if n <= 64 * MB else 20 * MB; total = max(1, n // trozo)
    fuente = {"source": "FILE_UPLOAD", "video_size": n, "chunk_size": trozo, "total_chunk_count": total}
    borrador = os.environ.get("TT_MODO") == "borrador"
    if not borrador:
        try:
            r = pedir(f"{API}/post/publish/video/init/", {
                "post_info": {"title": pie(ep), "privacy_level": priv, "disable_duet": False, "disable_comment": False, "disable_stitch": False, "video_cover_timestamp_ms": 1500},
                "source_info": fuente}, token=tok, lanzar=True)
        except ErrorTikTok as e:
            # sin auditar y con la cuenta pública, TikTok no deja publicar directo: se manda a la bandeja de
            # borradores de la app (notificación en TikTok → editar → publicar, con sonido y texto si quieres)
            if "unaudited" not in str(e):
                raise SystemExit(1)
            borrador = True
    if borrador:
        print("→ se manda a tu bandeja de TikTok (borrador). Pie para pegar:\n" + pie(ep))
        r = pedir(f"{API}/post/publish/inbox/video/init/", {"source_info": fuente}, token=tok)
    d = r.get("data", {}); pid, up = d.get("publish_id"), d.get("upload_url")
    if not up:
        sys.exit(f"TikTok no dio dirección de subida: {r}")
    with open(video, "rb") as f:
        for k in range(total):
            a = k * trozo; b = n if k == total - 1 else a + trozo; f.seek(a); datos = f.read(b - a)
            pedir(up, datos, metodo="PUT", cab={"Content-Type": "video/mp4", "Content-Length": str(len(datos)), "Content-Range": f"bytes {a}-{b - 1}/{n}"})
            print(f"  subido {b * 100 // n} %")
    for _ in range(60):
        time.sleep(10)
        s = pedir(f"{API}/post/publish/status/fetch/", {"publish_id": pid}, token=tok).get("data", {})
        print("  estado:", s.get("status"), s.get("fail_reason", ""))
        if s.get("status") in ("PUBLISH_COMPLETE", "SEND_TO_USER_INBOX"):
            print("OK: en TikTok" + (" — abre la notificación de TikTok («bandeja»), pega el pie y publica" if borrador
                  else " (en PRIVADO: pásalo a público desde la app)" if priv == "SELF_ONLY" else "")); return 0
        if s.get("status") == "FAILED":
            sys.exit(f"TikTok rechazó el vídeo: {s}")
    print("::warning::TikTok sigue procesando el vídeo; mira la app en unos minutos"); return 0


def main(a):
    if not a:
        print(__doc__); return 2
    if a[0] == "url":
        q = urllib.parse.urlencode({"client_key": os.environ["TT_CLIENT_KEY"], "scope": SCOPES, "response_type": "code", "redirect_uri": REDIRECT, "state": "dummy"})
        print(f"https://www.tiktok.com/v2/auth/authorize/?{q}"); return 0
    if a[0] == "conectar":
        txt = a[1].strip(); code = urllib.parse.parse_qs(urllib.parse.urlparse(txt).query).get("code", [None])[0] if "code=" in txt else urllib.parse.unquote(txt)
        r = pedir(f"{API}/oauth/token/", {"client_key": os.environ["TT_CLIENT_KEY"], "client_secret": os.environ["TT_CLIENT_SECRET"], "code": code,
                                          "grant_type": "authorization_code", "redirect_uri": REDIRECT}, form=True)
        if "refresh_token" not in r:
            sys.exit(f"TikTok no aceptó el código (caduca en pocos minutos; repite el paso de autorizar): {r}")
        print("::add-mask::" + r["refresh_token"]); print("::add-mask::" + r["access_token"])
        if guardar_secreto("TT_REFRESH_TOKEN", r["refresh_token"]):
            print(f"OK: TikTok conectado (permisos: {r.get('scope')}). Ya puedes publicar.")
        return 0
    if a[0] == "publicar":
        return publicar(a[1], a[2])
    print(__doc__); return 2


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
