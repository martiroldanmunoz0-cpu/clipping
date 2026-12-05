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

Líneas con "habla": "bolt" | "otto" | "dummy" → las dice ese personaje: se les aplica su voz (tono.VOCES),
su sonido de aviso (tono.SENAL) y se guarda en el timeline "env" = volumen de la voz 30 veces por
segundo (0–1), con lo que el animador le mueve la boca / la luz al personaje que habla.
"""
import json, os, subprocess, sys, tempfile, wave
from array import array

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from tono import filtro, duracion, VOCES, SENAL  # noqa: E402

HUECO = 0.22      # silencio entre líneas
INICIO = 0.05     # el gancho empieza ya


def run(*cmd):
    subprocess.run(cmd, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.PIPE)


def envolvente(ruta, fps=30):
    """Volumen (0–1) de un wav mono de 16 bits, fps valores por segundo (para mover la boca)."""
    with wave.open(ruta) as w:
        sr, n = w.getframerate(), w.getnframes(); a = array("h", w.readframes(n))
    paso = max(1, sr // fps); v = []
    for i in range(0, len(a), paso):
        b = a[i:i + paso]; v.append((sum(x * x for x in b) / max(1, len(b))) ** .5)
    top = sorted(v)[int(len(v) * .95)] if v else 1
    return [round(min(1.0, x / top), 2) if top else 0 for x in v]


def senal(tramos, ruta, sr=48000):
    """Sintetiza el aviso de un personaje (barridos de tono suaves) en un wav mono."""
    import math
    a, fase = array("h"), 0.0
    for f0, f1, d, vol in tramos:
        n = int(sr * d)
        for k in range(n):
            f = f0 + (f1 - f0) * k / max(1, n); fase += 2 * math.pi * f / sr
            env = min(1, k / (sr * .006), (n - k) / (sr * .012))
            a.append(int(32767 * vol * env * (math.sin(fase) + .25 * math.sin(2 * fase)) / 1.25))
    with wave.open(ruta, "w") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr); w.writeframes(a.tobytes())
    return ruta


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
            quien = ln.get("habla")
            # voz propia del personaje (clonar_voz.py deja <id>.propia): ya suena como él, sin filtro de tono
            propia_pj = os.path.exists(os.path.join(out, "voz", ln["id"] + ".propia"))
            if quien and quien not in VOCES and not propia_pj:
                sys.exit(f"línea {ln['id']}: habla '{quien}' no tiene voz (tono.VOCES o assets/voz/{quien}.wav)")
            # misma voz en todas las frases: tono corregido al de la referencia (<id>.tono, lo deja clonar_voz.py;
            # máx. ±3 semitonos) y volumen igualado por frase antes de la emoción
            iguala = ""
            ftono = os.path.join(out, "voz", ln["id"] + ".tono")
            if propio and not propia_pj and os.path.exists(ftono):
                r = min(1.19, max(0.84, float(open(ftono).read())))
                if abs(r - 1) > 0.04:
                    iguala += f"rubberband=pitch={r:.4f}:formant=preserved,"
            if propio:
                iguala += "loudnorm=I=-18:TP=-2:LRA=7,"
            run("ffmpeg", "-y", "-i", crudo, "-af",
                iguala + "silenceremove=start_periods=1:start_threshold=-45dB,areverse,"
                "silenceremove=start_periods=1:start_threshold=-45dB,areverse,"
                + (VOCES[quien] + "," if quien and not propia_pj else "") + filtro(emo, 10),
                "-ar", "48000", "-ac", "1", "-sample_fmt", "s16", fin)
            p = ln.get("pausa_antes", 0)
            if p:
                piezas.append(sil(p, os.path.join(tmp, ln["id"] + "_p.wav"))); t += p
            if quien and SENAL.get(quien):   # el personaje "avisa" antes de hablar (bip del dron)
                s = senal(SENAL[quien], os.path.join(tmp, ln["id"] + "_s.wav"))
                piezas.append(s); t += duracion(s)
            d = duracion(fin)
            timeline.append({**ln, "inicio": round(t, 3), "fin": round(t + d, 3),
                             "voz": "propia" if propio else "guia",
                             **({"env": envolvente(fin)} if quien else {})})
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
