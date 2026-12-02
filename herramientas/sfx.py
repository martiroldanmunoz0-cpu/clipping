#!/usr/bin/env python3
"""Genera efectos de sonido sincronizados con la línea de tiempo y los mezcla con la voz.

Uso:  python3 herramientas/sfx.py salida/001      → salida/001/audio.wav

Todos los sonidos se sintetizan con ffmpeg (sin bancos de sonido con derechos). Los momentos
salen de timeline.json y coinciden con las animaciones de herramientas/anim/lab.js.
"""
import json, os, subprocess, sys, tempfile

SONIDOS = {  # nombre: (fuente lavfi, filtros, duración)
    "whoosh":  ("anoisesrc=color=pink:amplitude=0.6", "bandpass=f=1800:w=1600,afade=t=in:d=0.12,afade=t=out:st=0.15:d=0.25", 0.4),
    "tela":    ("anoisesrc=color=white:amplitude=0.4", "highpass=f=1500,lowpass=f=6000,afade=t=in:d=0.05,afade=t=out:st=0.1:d=0.35", 0.45),
    "golpe":   ("aevalsrc='0.9*sin(2*PI*(90-60*t)*t)*exp(-7*t)':s=48000", "lowpass=f=400", 0.6),
    "ding":    ("aevalsrc='0.5*sin(2*PI*1320*t)*exp(-4*t)+0.3*sin(2*PI*1980*t)*exp(-5*t)':s=48000", "", 0.9),
    "rebobina":("aevalsrc='0.35*sin(2*PI*(300+1400*t*t)*t)':s=48000", "afade=t=out:st=0.6:d=0.3,tremolo=f=18:d=0.6", 0.9),
    "scratch": ("aevalsrc='0.5*sin(2*PI*(900-700*t)*t)*(1+0.5*sin(2*PI*30*t))':s=48000", "afade=t=out:st=0.25:d=0.2,highpass=f=200", 0.45),
    "click":   ("anoisesrc=color=white:amplitude=0.8", "highpass=f=2000,afade=t=out:d=0.06", 0.08),
    "boing":   ("aevalsrc='0.4*sin(2*PI*(220+200*sin(2*PI*6*t))*t)*exp(-3*t)':s=48000", "", 0.8),
    "viento":  ("anoisesrc=color=brown:amplitude=0.5", "lowpass=f=500,tremolo=f=0.3:d=0.5", None),
    "rumor":   ("anoisesrc=color=brown:amplitude=0.7", "lowpass=f=160", None),
    "chisporro":("anoisesrc=color=white:amplitude=0.25", "highpass=f=3500,tremolo=f=11:d=0.8", None),
}


def eventos_generico(tl):
    """Episodios nuevos: efectos según los campos de cada línea (escena, vidas, pantalla, bocadillo...)."""
    L, ev = tl["lineas"], []
    def add(n, t, vol=1.0, dur=None): ev.append((n, max(0, t), vol, dur))
    add("viento", 0, 0.18, tl["total"])
    fuego = {"tunel", "nubes", "hundir", "fondo"}
    prev = None
    for i, x in enumerate(L):
        s = x["inicio"] - x.get("pausa_antes", 0)
        fin = L[i + 1]["inicio"] if i + 1 < len(L) else tl["total"]
        if i and x["escena"] != prev:
            add("whoosh", s - 0.1, 0.45)
        prev = x["escena"]
        if x["escena"] in fuego:
            add("rumor", s, 0.35, max(0.5, fin - s))
        if x.get("capa") in ("manto", "mantoinf", "nucleoext", "nucleoint", "borde"):
            add("chisporro", s, 0.3, max(0.5, fin - s))
        if x.get("vidas") is not None:
            add("golpe", x["inicio"] + 1.1, 1.0); add("ding", x["inicio"] + 1.2, 0.6)
        if x.get("pantalla"):
            add("ding", s + 0.15, 0.3)
        if x.get("bocadillo"):
            add("boing", x["inicio"] + 0.4, 0.45)
        if x["escena"] == "estudio":
            add("click", s + 0.15, 0.9)
        if x.get("capitulo") and i:
            add("tela", s + 0.05, 0.5)
        if x.get("gesto") == "empuja" or x.get("accion") in ("caer", "rapido") and i and L[i - 1]["escena"] != x["escena"]:
            add("whoosh", fin - 0.7, 0.8)
    return ev


def eventos(tl):
    L, ev = tl["lineas"], []
    if not any(x["escena"] == "reveal" for x in L):
        return eventos_generico(tl)
    def add(n, t, vol=1.0, dur=None): ev.append((n, max(0, t), vol, dur))
    esc = {x["escena"]: x for x in L}
    add("viento", 0, 0.35, tl["total"])
    for i, x in enumerate(L):
        s = x["inicio"] - x.get("pausa_antes", 0)
        if i and x["escena"] != "stuck":
            add("whoosh", s - 0.1, 0.5)
    if "reveal" in esc: add("tela", 0.2, 0.8)
    if "push" in esc:
        p = esc["push"]; nxt = esc.get("fossils", p)["inicio"]
        add("whoosh", nxt - 0.7, 0.9); add("boing", p["inicio"] + 0.4, 0.5)
    if "fossils" in esc and "bottom" in esc:
        a = esc["fossils"]["inicio"]; add("rumor", a, 0.6, esc["bottom"]["inicio"] - a + 0.5)
        add("ding", a + 3.2, 0.25)
    if "heat" in esc and "stuck" in esc:
        a = esc["heat"]["inicio"]; add("chisporro", a, 0.5, esc["stuck"]["inicio"] - 0.6 - a)
    if "bottom" in esc:
        b = esc["bottom"]["inicio"]; add("golpe", b + 0.35, 1.0); add("ding", b + 2.5, 0.8)
    if "stuck" in esc:
        s = esc["stuck"]; add("scratch", s["inicio"] - s.get("pausa_antes", 0), 0.9)
        add("rebobina", s["inicio"] + 1.5, 0.6)
    if "proof" in esc: add("click", esc["proof"]["inicio"] + 0.15, 0.9)
    if "loop" in esc: add("tela", tl["total"] - 0.6, 0.6)
    return ev


def main():
    d = sys.argv[1]
    tl = json.load(open(os.path.join(d, "timeline.json"), encoding="utf-8"))
    ev = eventos(tl)
    with tempfile.TemporaryDirectory() as tmp:
        ins, fc = ["-i", os.path.join(d, "voz.wav")], []
        for k, (n, t, vol, dur) in enumerate(ev, 1):
            src, flt, dd = SONIDOS[n]
            dd = dur or dd
            f = os.path.join(tmp, f"{k}.wav")
            af = ",".join(x for x in [flt, f"volume={vol}", f"afade=t=out:st={max(0, dd - 0.3)}:d=0.3"] if x)
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "lavfi", "-t", f"{dd:.3f}", "-i", src,
                            "-af", af, "-ar", "48000", "-ac", "2", f], check=True)
            ins += ["-i", f]
            ms = int(t * 1000)
            fc.append(f"[{k}]adelay={ms}|{ms}[s{k}]")
        mix = "".join(f"[s{k}]" for k in range(1, len(ev) + 1))
        fc.append(f"{mix}amix=inputs={len(ev)}:normalize=0,volume=0.55[fx]")
        fc.append("[0][fx]amix=inputs=2:normalize=0:duration=first,loudnorm=I=-14:TP=-1.5:LRA=11[a]")
        subprocess.run(["ffmpeg", "-v", "error", "-y", *ins, "-filter_complex", ";".join(fc),
                        "-map", "[a]", "-ar", "48000", os.path.join(d, "audio.wav")], check=True)
    print(f"{len(ev)} efectos → {os.path.join(d, 'audio.wav')}")


if __name__ == "__main__":
    main()
