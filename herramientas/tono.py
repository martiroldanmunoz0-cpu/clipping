#!/usr/bin/env python3
"""Cambia el tono de la voz según lo que pasa en el vídeo.

Corta el audio en tramos, aplica a cada tramo una emoción (tono, velocidad, volumen,
ecualización), puede meter pausas dramáticas, y lo vuelve a unir normalizado a -14 LUFS
(lo que usa YouTube).

Uso:
    python3 herramientas/tono.py voz.mp3 mapa.txt salida.mp3
    python3 herramientas/tono.py --emociones        # lista de emociones

Formato de mapa.txt (una línea por tramo, segundos; lo no listado queda "normal"):
    0     2.5   sorpresa
    32.7  38.6  tension
    pausa 38.6  0.5          # mete 0,5 s de silencio en el segundo 38.6
    77.1  fin   revelacion

Consejo: corta los tramos en las pausas naturales de la voz. Para encontrarlas:
    python3 herramientas/tono.py --pausas voz.mp3

Esto ajusta una voz ya generada. Para emociones más fuertes, lo mejor es generar cada frase
con su emoción en el programa de voz IA (las mismas etiquetas [emoción] del guion).
"""
import os, re, subprocess, sys, tempfile

# semitonos, velocidad, dB de volumen, filtros extra
# REGLA: la voz del narrador es SIEMPRE la misma (mismo tono en Hz y mismo timbre). Las emociones solo tocan
# volumen; nada de subir/bajar tono, ecualizar, eco ni ralentizar (ralentizar la hacía sonar más grave).
# Solo rapido, lento y borracho cambian la velocidad, porque es lo que piden.
# Efectos que pide la historia (no la emoción en general): «frio» = la voz tiembla (temblor de volumen, sin
# cambiar los Hz) y «nervioso» = tartamudea en la primera sílaba (voz.py la repite). Mejor aún si el guion
# lo escribe («I-I-I didn't touch it»): el clonador lo lee de forma natural.
EMOCIONES = {
    "normal":     (0.0, 1.00, 0.0, ""),
    "tension":    (0.0, 1.00, -1.0, ""),
    "misterio":   (0.0, 1.00, -2.0, ""),
    "sorpresa":   (0.0, 1.00, 1.5, ""),
    "emocion":    (0.0, 1.00, 1.0, ""),
    "humor":      (0.0, 1.00, 0.5, ""),
    "revelacion": (0.0, 1.00, 1.0, ""),
    "susurro":    (0.0, 1.00, -5.0, ""),
    "miedo":      (0.0, 1.00, -1.5, "tremolo=f=7:d=0.12"),
    "rapido":     (0.0, 1.10, 0.0, ""),
    "lento":      (0.0, 0.90, 0.0, ""),
    "frio":       (0.0, 1.00, -0.5, "tremolo=f=11:d=0.35"),
    "nervioso":   (0.0, 1.00, -0.5, "tremolo=f=6:d=0.08"),        # + tartamudeo (voz.py)
    "llorando":   (0.0, 1.00, -1.0, "tremolo=f=4.5:d=0.30"),      # voz que se quiebra
    "jadeando":   (0.0, 1.00, 0.0, "tremolo=f=2.2:d=0.40"),       # sin aliento (correr, subir escaleras)
    "gritando":   (0.0, 1.00, 3.0, ""),                           # más fuerte, mismo tono
    "borracho":   (0.0, 0.85, 0.0, ""),                           # arrastra las palabras (meme / mareado)
    "radio":      (0.0, 1.00, 0.0, "highpass=f=400,lowpass=f=3200,acrusher=bits=12:mix=0.15:mode=log:aa=1"),  # walkie, teléfono, altavoz
    "lejos":      (0.0, 1.00, -6.0, "lowpass=f=4500,aecho=0.8:0.5:60:0.25"),   # desde otra habitación / gritando de lejos
    "eco":        (0.0, 1.00, 0.0, "aecho=0.8:0.7:90|180:0.3|0.18"),          # cueva, baño, pasillo vacío
}
# Si una situación nueva lo pide (hipo, congelado, bajo el agua…), se añade aquí con la misma regla: sin cambiar Hz.

# VOCES de los personajes (campo "habla" de la línea). Sale de la misma voz clonada, pero cada personaje
# suena SIEMPRE igual y distinto del narrador, para que el espectador aprenda quién es quién.
#   bolt:  dron pequeño → más agudo y con formantes de cuerpo pequeño, banda de "altavoz" y un toque digital
#   otto:  señor mayor → más grave, formantes grandes y algo de cuerpo
#   dummy: muñeco → un poco más agudo y brillante
VOCES = {
    "bolt":  "rubberband=pitch=1.30:formant=shifted,highpass=f=300,lowpass=f=7500,"
             "equalizer=f=1800:t=q:w=1.2:g=4,acrusher=bits=11:mix=0.22:mode=log:aa=1,"
             "aphaser=in_gain=0.8:out_gain=0.95:delay=1.5:decay=0.3:speed=1.8:type=t",
    "otto":  "rubberband=pitch=0.86:formant=shifted,equalizer=f=160:t=q:w=1:g=3,"
             "equalizer=f=3200:t=q:w=1:g=-2,vibrato=f=5.5:d=0.04",
    "dummy": "rubberband=pitch=1.13:formant=shifted,equalizer=f=2600:t=q:w=1:g=2.5",
}
# sonido que hace el personaje justo antes de hablar (firma sonora): tramos (Hz inicio, Hz fin, segundos, volumen);
# Hz 0 = silencio. Bolt hace un "bi-bip" de dron, siempre el mismo.
SENAL = {
    "bolt": [(1500, 2900, .07, .2), (0, 0, .035, 0), (2700, 1900, .07, .18), (0, 0, .07, 0)],
}


def duracion(ruta):
    out = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration",
                          "-of", "csv=p=0", ruta], capture_output=True, text=True, check=True)
    return float(out.stdout.strip())


def pausas(ruta):
    r = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", ruta, "-af",
                        "silencedetect=noise=-30dB:d=0.12", "-f", "null", "-"],
                       capture_output=True, text=True)
    ini = re.findall(r"silence_start: ([\d.]+)", r.stderr)
    fin = re.findall(r"silence_end: ([\d.]+)", r.stderr)
    for a, b in zip(ini, fin):
        print(f"pausa {float(a):7.2f} → {float(b):7.2f}  (corte recomendado en {float(a):.2f})")


def leer_mapa(ruta, total):
    tramos, silencios = [], []
    for n, linea in enumerate(open(ruta, encoding="utf-8"), 1):
        linea = linea.split("#")[0].strip()
        if not linea:
            continue
        p = linea.split()
        if p[0] == "pausa":
            silencios.append((float(p[1]), float(p[2])))
            continue
        a = float(p[0]); b = total if p[1] == "fin" else float(p[1]); e = p[2].lower()
        if e not in EMOCIONES:
            sys.exit(f"línea {n}: emoción '{e}' no existe. Usa --emociones")
        tramos.append((a, min(b, total), e))
    tramos.sort()
    # rellena huecos con "normal"
    completo, t = [], 0.0
    for a, b, e in tramos:
        if a > t + 0.01:
            completo.append((t, a, "normal"))
        completo.append((max(a, t), b, e)); t = b
    if t < total - 0.01:
        completo.append((t, total, "normal"))
    return completo, silencios


def filtro(emocion, largo):
    st, vel, db, extra = EMOCIONES[emocion]
    f = []
    if st or vel != 1.0:
        f.append(f"rubberband=tempo={vel}:pitch={2 ** (st / 12):.5f}:formant=preserved")
    if db:
        f.append(f"volume={db}dB")
    if extra:
        f.append(extra)
    fade = min(0.015, largo / 4)
    f.append(f"afade=t=in:d={fade}")
    f.append(f"areverse,afade=t=in:d={fade},areverse")
    return ",".join(f)


def main():
    a = sys.argv[1:]
    if not a or a[0] in ("-h", "--help"):
        print(__doc__); return 0
    if a[0] == "--emociones":
        for k, (st, v, db, _) in EMOCIONES.items():
            print(f"{k:11} tono {st:+.1f} st  velocidad x{v:.2f}  volumen {db:+.1f} dB")
        return 0
    if a[0] == "--pausas":
        pausas(a[1]); return 0
    entrada, mapa, salida = a
    total = duracion(entrada)
    tramos, silencios = leer_mapa(mapa, total)
    with tempfile.TemporaryDirectory() as tmp:
        piezas = []
        for i, (ini, fin, emo) in enumerate(tramos):
            for (t, d) in silencios:          # pausa dramática justo antes de este tramo
                if abs(t - ini) < 0.05:
                    s = os.path.join(tmp, f"{i:03d}_pausa.wav")
                    subprocess.run(["ffmpeg", "-v", "error", "-f", "lavfi", "-i",
                                    "anullsrc=r=48000:cl=stereo", "-t", str(d), s], check=True)
                    piezas.append(s)
            out = os.path.join(tmp, f"{i:03d}.wav")
            subprocess.run(["ffmpeg", "-v", "error", "-ss", str(ini), "-to", str(fin), "-i", entrada,
                            "-af", filtro(emo, fin - ini), "-ar", "48000", "-ac", "2", out], check=True)
            piezas.append(out)
            print(f"{ini:7.2f}-{fin:7.2f}  {emo}")
        lista = os.path.join(tmp, "lista.txt")
        with open(lista, "w") as f:
            f.writelines(f"file '{p}'\n" for p in piezas)
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", lista,
                        "-af", "loudnorm=I=-14:TP=-1.5:LRA=11", "-ar", "48000", salida], check=True)
    print(f"→ {salida}  ({duracion(salida):.1f} s)")
    return 0


if __name__ == "__main__":
    sys.exit(main())
