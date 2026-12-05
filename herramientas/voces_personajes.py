#!/usr/bin/env python3
"""Voces PROPIAS de los personajes (5 dic. 2026: el usuario no quiere «siempre la misma voz»).

El narrador sigue siendo la voz del usuario (assets/voz/narrador.wav). Cada personaje tiene una voz distinta,
DISEÑADA con VoxCPM2 a partir de una descripción («(A nervous teenage boy...)texto»), y se guarda UNA vez como
referencia en assets/voz/<personaje>.wav + .txt. A partir de ahí clonar_voz.py clona cada frase del personaje
desde su referencia, así suena siempre igual en todos los vídeos.

Uso (lo lanza producir.yml antes de la voz):
    python herramientas/voces_personajes.py guiones/shorts/011-la-carta-parte-1.json
Genera solo las referencias que falten de los personajes que hablan en ese guion. Prueba 3 tomas y se queda la
que Whisper entiende mejor y cuyo tono encaja con el personaje (chica/chico).
"""
from __future__ import annotations

import json, sys
from pathlib import Path

import numpy as np
import soundfile as sf

ROOT = Path(__file__).resolve().parent.parent
DIR = ROOT / "assets" / "voz"

# desc: cómo suena (VoxCPM2 voice design); frase: lo que dice la referencia (~8-10 s, natural);
# tono: rango de tono medio (Hz) aceptable, para descartar tomas que salgan con voz de otro tipo
PERSONAJES = {
    "dummy": dict(desc="A nervous, awkward teenage boy, about sixteen, slightly high and shaky voice, talks fast when embarrassed",
                  frase="Okay, okay, I can do this. It's just a letter. It's literally just a piece of paper. Why are my hands shaking?",
                  tono=(110, 260)),
    "lily": dict(desc="A confident teenage girl, about sixteen, clear and warm voice, calm, a little playful",
                 frase="Hey. You don't have to be so nervous around me, you know. I actually think it's kind of cute.",
                 tono=(170, 330)),
    "chad": dict(desc="A young man with a deep, low-pitched baritone voice, eighteen, cocky and smug, slow mocking drawl, chest voice, not shouting",
                 frase="Yo, everybody listen up! You are not gonna believe what I just found in my locker. This is gold.",
                 tono=(75, 165)),
    "alumna": dict(desc="A gossipy teenage girl, about fifteen, bright, excited and fast voice",
                   frase="Oh my god, did you see that? No way. No way! I'm literally texting everyone right now.",
                   tono=(170, 350)),
    "alumno": dict(desc="A young man, seventeen, low male voice, relaxed and goofy, chuckling, speaks casually, not shouting",
                   frase="Bro, that is the funniest thing I have ever seen. I can't breathe. Somebody record this!",
                   tono=(80, 185)),
}


def tono_medio(wav, sr):
    import librosa
    y = librosa.resample(wav, orig_sr=sr, target_sr=16000)
    f0, _, _ = librosa.pyin(y, fmin=60, fmax=500, sr=16000)
    f0 = f0[~np.isnan(f0)]
    return float(np.median(f0)) if len(f0) else None


def referencia(pj: str) -> tuple[Path, Path]:
    return DIR / f"{pj}.wav", DIR / f"{pj}.txt"


def main() -> int:
    ep = json.loads(Path(sys.argv[1]).read_text(encoding="utf-8"))
    hace_falta = sorted({l["habla"] for l in ep["lineas"] if l.get("habla") in PERSONAJES} - {
        pj for pj in PERSONAJES if referencia(pj)[0].exists()})
    if not hace_falta:
        print("todas las voces de personaje ya existen"); return 0
    print("voces a diseñar:", ", ".join(hace_falta), flush=True)

    import warnings
    warnings.filterwarnings("ignore")
    sys.path.insert(0, str(ROOT / "herramientas"))
    from clonar_voz import transcribe, similarity, median_pitch  # noqa: E402
    from faster_whisper import WhisperModel
    from voxcpm import VoxCPM
    asr = WhisperModel("small", device="cpu", compute_type="int8")
    model = VoxCPM.from_pretrained("openbmb/VoxCPM2", load_denoiser=False, optimize=False, device="cpu")
    sr = model.tts_model.sample_rate
    for pj in hace_falta:
        P, best = PERSONAJES[pj], None
        for i in range(8):
            wav = model.generate(text=f"({P['desc']}){P['frase']}", cfg_value=2.0, inference_timesteps=10,
                                 max_len=1200, retry_badcase=False)
            heard, _ = transcribe(asr, wav, sr, "en")
            sc, p = similarity(P["frase"], heard), tono_medio(np.asarray(wav, dtype=np.float32), sr)
            ok = p is not None and P["tono"][0] <= p <= P["tono"][1]
            rank = sc + (0 if ok else -1)
            print(f"  {pj} toma {i + 1}: {sc:.0%}, tono {p and round(p)} Hz{'' if ok else ' (fuera de rango)'}", flush=True)
            if best is None or rank > best[0]:
                best = (rank, wav, heard)
            if sc >= .95 and ok:
                break
        w, t = referencia(pj)
        sf.write(str(w), np.asarray(best[1], dtype=np.float32), sr)
        t.write_text(P["frase"] + "\n", encoding="utf-8")
        print(f"→ {w.name}: «{best[2].strip()}»", flush=True)
    return 0


if __name__ == "__main__":
    sys.exit(main())
