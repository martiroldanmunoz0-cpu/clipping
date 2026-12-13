#!/usr/bin/env python3
"""Mismo timbre en todas las frases de la voz clonada.

El clonador genera cada frase por separado y cada toma sale con un «color» distinto (más brillante, más apagada,
más nasal…): al juntarlas parece que cambia la persona. Aquí se mide el espectro medio de la voz por bandas de
1/3 de octava y se ecualiza cada frase para que tenga el MISMO espectro que la grabación de referencia del usuario
(assets/voz/narrador.wav). Solo numpy.

    python3 herramientas/timbre.py ref.wav frase.wav [salida.wav]   → distancia (dB) antes/después
"""
from __future__ import annotations

import sys, wave
import numpy as np

N = 2048
_BANDAS = 80.0 * 2 ** (np.arange(0, 31) / 3)   # 80 Hz … ~8 kHz, 1/3 de octava
BANDAS = _BANDAS[_BANDAS < 9000]


def leer(ruta):
    with wave.open(ruta) as w:
        sr, n, ch, sw = w.getframerate(), w.getnframes(), w.getnchannels(), w.getsampwidth()
        a = np.frombuffer(w.readframes(n), dtype={2: np.int16, 4: np.int32}[sw]).astype(np.float32)
    a = a.reshape(-1, ch).mean(1) / (32768.0 if sw == 2 else 2 ** 31)
    return a, sr


def escribir(ruta, y, sr):
    y = np.clip(y, -1, 1)
    with wave.open(ruta, "w") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr); w.writeframes((y * 32767).astype(np.int16).tobytes())


def _n(sr):
    return 2048 * max(1, round(sr / 24000))      # misma resolución en Hz con cualquier frecuencia de muestreo


def _stft(y, sr):
    N = _n(sr)
    win = np.hanning(N).astype(np.float32); hop = N // 4
    y = np.pad(y, (N, N))
    k = 1 + (len(y) - N) // hop
    fr = np.stack([y[i * hop:i * hop + N] * win for i in range(k)])
    return np.fft.rfft(fr, axis=1), win, hop, len(y), N


def _bandas_db(S, sr):
    """Espectro medio (dB) por banda, solo con los tramos que tienen voz (los silencios no cuentan)."""
    P = np.abs(S) ** 2
    e = P.sum(1); P = P[e > e.max() * 0.03] if len(e) else P
    f = np.fft.rfftfreq(2 * (P.shape[1] - 1), 1 / sr); m = P.mean(0)
    out = []
    for c in BANDAS:
        sel = (f >= c / 2 ** (1 / 6)) & (f < c * 2 ** (1 / 6))
        out.append(10 * np.log10(m[sel].mean() + 1e-12) if sel.any() else -120)
    out = np.array(out)
    mid = (BANDAS >= 300) & (BANDAS <= 3000)
    return out - out[mid].mean()          # forma del espectro, sin el volumen


def perfil(y, sr):
    return _bandas_db(_stft(np.asarray(y, dtype=np.float32).reshape(-1), sr)[0], sr)


def distancia(a, b):
    """Diferencia media de timbre en dB, desde 250 Hz (≈0–1 igual, 2–3 se nota, >4 parece otra voz)."""
    m = BANDAS >= 250
    return float(np.mean(np.abs(a[m] - b[m])))


def igualar(y, sr, ref, maximo=7.0):
    """Ecualiza y para que su espectro medio sea el de referencia (perfil ref). ±maximo dB por banda."""
    if len(y) < _n(sr) * 2:
        return y
    S, win, hop, L, N = _stft(y, sr)
    g = np.clip(ref - _bandas_db(S, sr), -maximo, maximo)
    g[BANDAS < 250] = 0      # por debajo de 250 Hz está el tono (los Hz) de la voz: no se toca
    g = np.convolve(np.pad(g, 1, mode="edge"), [.25, .5, .25], "valid")   # suaviza entre bandas
    f = np.fft.rfftfreq(N, 1 / sr)
    gl = np.interp(np.log2(np.maximum(f, 1)), np.log2(BANDAS), g, left=0, right=g[-1])
    S = S * (10 ** (gl / 20))[None, :]
    fr = np.fft.irfft(S, n=N, axis=1) * win
    out = np.zeros(L, np.float32); norm = np.zeros(L, np.float32)
    for i, x in enumerate(fr):
        out[i * hop:i * hop + N] += x; norm[i * hop:i * hop + N] += win ** 2
    out = (out / np.maximum(norm, 1e-6))[N:L - N][:len(y)]
    pico = np.abs(out).max()
    return out * (0.97 / pico) if pico > 0.97 else out


if __name__ == "__main__":
    r, rs = leer(sys.argv[1]); y, s = leer(sys.argv[2])
    if rs != s:
        sys.exit("misma frecuencia de muestreo, por favor")
    pr = perfil(r, rs); z = igualar(y, s, pr)
    print(f"antes {distancia(perfil(y, s), pr):.2f} dB → después {distancia(perfil(z, s), pr):.2f} dB")
    if len(sys.argv) > 3:
        escribir(sys.argv[3], z, s)
