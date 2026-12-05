#!/usr/bin/env python3
"""Genera las frases de un guion con la voz del usuario clonada (VoxCPM2, Apache-2.0) + control con Whisper.

Mismo método que el repo Youtube-auto (pipeline/voxtts.py):
- Referencia: assets/voz/narrador.wav (10-30 s limpios de la voz del usuario) + narrador.txt (lo que dice).
  Si falta el .txt, se transcribe solo con Whisper y se guarda.
- Cada frase se genera "continuando" la referencia → imita timbre y forma de narrar.
  Si la referencia está en otro idioma que el guion, solo se usa como timbre (sin continuar el texto).
- Whisper escucha cada toma: si no dice el texto o el tono se aleja >40 % del original, se repite
  (hasta 3 intentos) y se queda la mejor.

Uso (lo ejecuta el workflow .github/workflows/voz.yml, necesita ~5 GB de modelo):
    python herramientas/clonar_voz.py guiones/shorts/001-kola-superdeep.json salida/001
Salida: salida/001/voz/01.wav, 02.wav, ... (las recoge herramientas/voz.py) + informe.txt
Vídeos largos: --parte 3/10 genera solo una de cada 10 frases (el workflow lanza 10 a la vez).
Las frases que ya tienen .wav se saltan.
"""
from __future__ import annotations

import difflib, json, re, sys, time
from pathlib import Path

import numpy as np
import soundfile as sf

ROOT = Path(__file__).resolve().parent.parent
REF_WAV = ROOT / "assets" / "voz" / "narrador.wav"
REF_TXT = ROOT / "assets" / "voz" / "narrador.txt"
REF_LANG = ROOT / "assets" / "voz" / "narrador.lang"
DIR_VOZ = ROOT / "assets" / "voz"


def words(s: str) -> list[str]:
    s = s.lower()
    for a, b in zip("áéíóúü", "aeiouu"):
        s = s.replace(a, b)
    return re.sub(r"[^a-zñ0-9 ]", " ", s).split()


def similarity(target: str, heard: str) -> float:
    tw, hw = words(target), words(heard)
    if not tw:
        return 1.0
    ok = 0
    for tag, i1, i2, j1, j2 in difflib.SequenceMatcher(None, tw, hw).get_opcodes():
        if tag == "equal":
            ok += i2 - i1
        elif tag == "replace":
            for x, y in zip(tw[i1:i2], hw[j1:j2]):
                if difflib.SequenceMatcher(None, x, y).ratio() >= 0.85 or (x.isdigit() != y.isdigit()):
                    ok += 1  # números: "180" vs "one hundred eighty" no penaliza
    return ok / max(len(tw), len(hw))


def median_pitch(wav: np.ndarray, sr: int) -> float | None:
    import librosa
    y = librosa.resample(np.asarray(wav, dtype=np.float32), orig_sr=sr, target_sr=16000)
    f0, _, _ = librosa.pyin(y, fmin=60, fmax=400, sr=16000)
    f0 = f0[~np.isnan(f0)]
    return float(np.median(f0)) if len(f0) > 10 else None


def transcribe(asr, wav, sr, lang=None):
    import librosa
    y = librosa.resample(np.asarray(wav, dtype=np.float32), orig_sr=sr, target_sr=16000)
    segs, info = asr.transcribe(y, language=lang)
    return " ".join(s.text.strip() for s in segs), info.language


def main() -> int:
    argv, parte, partes = list(sys.argv[1:]), 0, 1
    if "--parte" in argv:
        i = argv.index("--parte"); parte, partes = map(int, argv[i + 1].split("/")); del argv[i:i + 2]
    args = argv
    guion, out = Path(args[0]), Path(args[1])
    ep = json.loads(guion.read_text(encoding="utf-8"))
    lang = ep.get("idioma", "en")
    (out / "voz").mkdir(parents=True, exist_ok=True)

    from faster_whisper import WhisperModel
    asr = WhisperModel("small", device="cpu", compute_type="int8")

    ref, rsr = sf.read(str(REF_WAV), dtype="float32")
    ref = ref if ref.ndim == 1 else ref.mean(1)
    if not REF_TXT.exists():
        txt, rl = transcribe(asr, ref, rsr)
        REF_TXT.write_text(txt.strip() + "\n", encoding="utf-8")
        REF_LANG.write_text(rl + "\n", encoding="utf-8")
        print(f"referencia transcrita ({rl}): {txt}", flush=True)
    ref_text = REF_TXT.read_text(encoding="utf-8").strip()
    ref_lang = REF_LANG.read_text().strip() if REF_LANG.exists() else lang
    continuar = ref_lang == lang
    print(f"referencia en '{ref_lang}', guion en '{lang}' → {'continuar la referencia' if continuar else 'solo timbre'}", flush=True)
    ref_p = median_pitch(ref, rsr)

    import warnings
    warnings.filterwarnings("ignore")
    from voxcpm import VoxCPM
    model = VoxCPM.from_pretrained("openbmb/VoxCPM2", load_denoiser=False, optimize=False, device="cpu")
    sr = model.tts_model.sample_rate

    informe = []
    for k, ln in enumerate(ep["lineas"]):
        if k % partes != parte or (out / "voz" / f"{ln['id']}.wav").exists():
            continue
        text, best = ln["texto"], None
        t0 = time.time()
        # personaje con voz propia (herramientas/voces_personajes.py): se clona desde SU referencia
        pj = ln.get("habla")
        pw, pt = DIR_VOZ / f"{pj}.wav", DIR_VOZ / f"{pj}.txt"
        propia = bool(pj) and pw.exists() and pt.exists()
        if propia:
            r_wav, r_txt, r_cont = pw, pt.read_text(encoding="utf-8").strip(), lang == "en"
            rr, rs = sf.read(str(pw), dtype="float32"); r_p = median_pitch(rr if rr.ndim == 1 else rr.mean(1), rs)
        else:
            r_wav, r_txt, r_cont, r_p = REF_WAV, ref_text, continuar, ref_p
        for i in range(3):
            kw = dict(text=text, cfg_value=2.0, inference_timesteps=10, max_len=1200, retry_badcase=False,
                      reference_wav_path=str(r_wav))
            if r_cont:
                kw.update(prompt_wav_path=str(r_wav), prompt_text=r_txt)
            wav = model.generate(**kw)
            heard, _ = transcribe(asr, wav, sr, lang)
            score = similarity(text, heard)
            p = median_pitch(wav, sr)
            same = not r_p or not p or abs(p - r_p) / r_p <= (0.25 if propia else 0.40)
            rank = score if same else score - 1
            if best is None or rank > best[0]:
                best = (rank, score, same, wav, heard)
            if score >= 0.92 and same:
                break
            print(f"  reintento {ln['id']} ({score:.0%}{'' if same else ', tono distinto'})", flush=True)
        _, score, same, wav, heard = best
        sf.write(str(out / "voz" / f"{ln['id']}.wav"), np.asarray(wav, dtype=np.float32), sr)
        if propia:  # marca: esta frase ya tiene la voz del personaje (voz.py no le aplica el filtro de tono.VOCES)
            (out / "voz" / f"{ln['id']}.propia").write_text(pj + "\n", encoding="utf-8")
        linea = f"{ln['id']}  {score:.0%}{'' if same else '  TONO DISTINTO'}  {time.time() - t0:.0f}s  «{heard.strip()}»"
        print(linea, flush=True)
        informe.append(linea)
    (out / "voz" / ("informe.txt" if partes == 1 else f"informe-{parte:02d}.txt")).write_text("\n".join(informe) + "\n", encoding="utf-8")
    return 0


if __name__ == "__main__":
    sys.exit(main())
