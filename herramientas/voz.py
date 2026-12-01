#!/usr/bin/env python3
"""Monta la pista de voz de un episodio y su línea de tiempo.

Uso:
    python3 herramientas/voz.py guiones/shorts/001-kola-superdeep.json salida/001

Para cada línea del guion busca primero TU audio en  <salida>/voz/<id>.wav|.mp3
(ej. salida/001/voz/01.mp3). Si no existe, genera una voz GUÍA robótica con espeak-ng solo
para cuadrar tiempos. Después aplica la emoción de la línea (herramientas/tono.py), añade las
pausas y escribe:
    <salida>/voz.wav        pista de voz completa, normalizada a -14 LUFS
    <salida>/timeline.json  inicio y fin de cada línea (lo usa el animador)

Opciones: --sin-tono  (no aplicar emociones, p. ej. si tu programa de voz ya las hace)
"""
import json, os, subprocess, sys, tempfile

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from tono import filtro, duracion  # noqa: E402

HUECO = 0.22      # silencio entre líneas
INICIO = 0.05     # el gancho empieza ya


def run(*cmd):
    subprocess.run(cmd, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.PIPE)


def main():
    a = [x for x in sys.argv[1:] if not x.startswith("--")]
    sin_tono = "--sin-tono" in sys.argv
    if len(a) != 2:
        print(__doc__); return 2
    ep = json.load(open(a[0], encoding="utf-8"))
    out = a[1]
    os.makedirs(os.path.join(out, "voz"), exist_ok=True)
    timeline, piezas, t = [], [], INICIO
    guia = 0
    with tempfile.TemporaryDirectory() as tmp:
        sil = lambda d, n: (run("ffmpeg", "-y", "-f", "lavfi", "-i", "anullsrc=r=48000:cl=mono",
                                "-t", f"{d:.3f}", n), n)[1]
        piezas.append(sil(INICIO, os.path.join(tmp, "ini.wav")))
        for ln in ep["lineas"]:
            propio = next((os.path.join(out, "voz", ln["id"] + e) for e in (".wav", ".mp3", ".m4a")
                           if os.path.exists(os.path.join(out, "voz", ln["id"] + e))), None)
            crudo = os.path.join(tmp, ln["id"] + "_crudo.wav")
            if propio:
                run("ffmpeg", "-y", "-i", propio, "-ar", "48000", "-ac", "1", crudo)
            else:
                guia += 1
                run("espeak-ng", "-v", "en-us+m3", "-s", "168", "-p", "45", "-w", crudo, ln["texto"])
            fin = os.path.join(tmp, ln["id"] + ".wav")
            emo = "normal" if sin_tono else ln.get("emo", "normal")
            run("ffmpeg", "-y", "-i", crudo, "-af",
                "silenceremove=start_periods=1:start_threshold=-45dB,areverse,"
                "silenceremove=start_periods=1:start_threshold=-45dB,areverse,"
                + filtro(emo, 10), "-ar", "48000", "-ac", "1", fin)
            p = ln.get("pausa_antes", 0)
            if p:
                piezas.append(sil(p, os.path.join(tmp, ln["id"] + "_p.wav"))); t += p
            d = duracion(fin)
            timeline.append({**ln, "inicio": round(t, 3), "fin": round(t + d, 3),
                             "voz": "propia" if propio else "guia"})
            piezas.append(fin); t += d
            piezas.append(sil(HUECO, os.path.join(tmp, ln["id"] + "_h.wav"))); t += HUECO
        lista = os.path.join(tmp, "l.txt")
        open(lista, "w").writelines(f"file '{x}'\n" for x in piezas)
        run("ffmpeg", "-y", "-f", "concat", "-safe", "0", "-i", lista,
            "-af", "loudnorm=I=-14:TP=-1.5:LRA=11", "-ar", "48000", "-ac", "2",
            os.path.join(out, "voz.wav"))
    total = round(t + 0.6, 3)
    json.dump({"titulo": ep["titulo"], "total": total, "lineas": timeline},
              open(os.path.join(out, "timeline.json"), "w", encoding="utf-8"),
              ensure_ascii=False, indent=1)
    for x in timeline:
        print(f"{x['inicio']:6.2f}-{x['fin']:6.2f} [{x['emo']:10}] {x['voz']:6} {x['texto'][:60]}")
    print(f"total {total:.1f} s" + (f"  ({guia} líneas con voz GUÍA)" if guia else ""))
    return 0


if __name__ == "__main__":
    sys.exit(main())
