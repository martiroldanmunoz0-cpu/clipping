#!/usr/bin/env python3
"""Genera las frases de un guion con la voz del usuario clonada (VoxCPM2, Apache-2.0) + control con Whisper.

Mismo método que el repo Youtube-auto (pipeline/voxtts.py):
- Referencia: assets/voz/narrador.wav (10-30 s limpios de la voz del usuario) + narrador.txt (lo que dice).
  Si falta el .txt, se transcribe solo con Whisper y se guarda.
- Cada frase se genera "continuando" la referencia → imita timbre y forma de narrar.
  Si la referencia está en otro idioma que el guion, solo se usa como timbre (sin continuar el texto).
- Whisper escucha cada toma: si no dice el texto, el tono se aleja >15 %, tiene tramos graves/roncos o el
  timbre no es el de la referencia, se repite (hasta 7 intentos) y se queda la mejor.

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


def pitch_info(wav: np.ndarray, sr: int, ref: float | None = None):
    """(tono mediano en Hz, fracción con voz, fracción GRAVE). Poca voz (<25 %) = toma susurrada → se repite.
    Grave = tramos por debajo del 80 % del tono de referencia (voz ronca/de ultratumba): se oye como otra voz."""
    import librosa
    y = librosa.resample(np.asarray(wav, dtype=np.float32), orig_sr=sr, target_sr=16000)
    f0, _, _ = librosa.pyin(y, fmin=60, fmax=300, sr=16000, frame_length=1024, hop_length=160)
    v = f0[~np.isnan(f0)]
    grave = float(np.mean(v < 0.8 * ref)) if (ref and len(v)) else 0.0
    return (float(np.median(v)) if len(v) > 10 else None), (len(v) / max(1, len(f0))), grave


def median_pitch(wav: np.ndarray, sr: int) -> float | None:
    return pitch_info(wav, sr)[0]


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
    sys.path.insert(0, str(ROOT / "herramientas")); import timbre
    ref_tim = timbre.perfil(np.asarray(ref, dtype=np.float32), rsr)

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
        r_tim = None if propia else ref_tim
        # 7 intentos: se exige el texto (Whisper), el MISMO tono que la referencia (±15 %) y voz normal (no
        # susurrada). Cada frase se genera por separado y el modelo a veces cambia de tono o susurra: así no se nota.
        tol = 0.25 if propia else 0.15
        for i in range(7):
            try:   # semilla fija por intento: tomas más parecidas entre frases
                import torch; torch.manual_seed(1234 + i)
            except Exception:
                pass
            kw = dict(text=text, cfg_value=2.0, inference_timesteps=10, max_len=1200, retry_badcase=False,
                      reference_wav_path=str(r_wav))
            if r_cont:
                kw.update(prompt_wav_path=str(r_wav), prompt_text=r_txt)
            wav = model.generate(**kw)
            heard, _ = transcribe(asr, wav, sr, lang)
            score = similarity(text, heard)
            p, voiced, grave = pitch_info(wav, sr, r_p)
            dev = abs(p - r_p) / r_p if (r_p and p) else 1.0
            # timbre (color de la voz) frente a la grabación del usuario: >2.5 dB ya suena a otra persona
            td = timbre.distancia(timbre.perfil(np.asarray(wav, dtype=np.float32), sr), r_tim) if r_tim is not None else 0.0
            same = dev <= tol and voiced >= 0.25 and td <= 2.5 and grave <= 0.12
            rank = score - dev - 0.1 * td - 2 * grave - (0.5 if voiced < 0.25 else 0) - (0 if same else 0.5)
            if best is None or rank > best[0]:
                best = (rank, score, same, wav, heard, p, voiced, td, grave)
            if score >= 0.92 and same:
                break
            print(f"  reintento {ln['id']} ({score:.0%}, tono {p or 0:.0f}/{r_p or 0:.0f} Hz, voz {voiced:.0%}, grave {grave:.0%}, timbre {td:.1f} dB)", flush=True)
        _, score, same, wav, heard, p, voiced, td, grave = best
        sf.write(str(out / "voz" / f"{ln['id']}.wav"), np.asarray(wav, dtype=np.float32), sr)
        if propia:  # marca: esta frase ya tiene la voz del personaje (voz.py no le aplica el filtro de tono.VOCES)
            (out / "voz" / f"{ln['id']}.propia").write_text(pj + "\n", encoding="utf-8")
        linea = f"{ln['id']}  {score:.0%}{'' if same else '  TONO DISTINTO'}  {p or 0:.0f} Hz  grave {grave:.0%}  timbre {td:.1f} dB  {time.time() - t0:.0f}s  «{heard.strip()}»"
        print(linea, flush=True)
        informe.append(linea)
    (out / "voz" / ("informe.txt" if partes == 1 else f"informe-{parte:02d}.txt")).write_text("\n".join(informe) + "\n", encoding="utf-8")
    return 0


if __name__ == "__main__":
    sys.exit(main())
