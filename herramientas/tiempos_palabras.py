"""Guarda junto a cada .wav un .json con el tiempo de cada palabra (Whisper), para sincronizar los rótulos."""
import json, subprocess, sys
import numpy as np
from pathlib import Path
from faster_whisper import WhisperModel

d = Path(sys.argv[1])
pend = [w for w in sorted(d.glob("*.wav")) if not w.with_suffix(".json").exists()]
if pend:
    m = WhisperModel("small", device="cpu", compute_type="int8")
    for w in pend:
        pcm = subprocess.run(["ffmpeg", "-v", "error", "-i", str(w), "-ar", "16000", "-ac", "1", "-f", "f32le", "-"], capture_output=True, check=True).stdout
        segs, _ = m.transcribe(np.frombuffer(pcm, np.float32), language="es", word_timestamps=True)
        pal = [{"p": x.word.strip(), "i": round(x.start, 3), "f": round(x.end, 3)} for s in segs for x in s.words]
        w.with_suffix(".json").write_text(json.dumps(pal, ensure_ascii=False), encoding="utf-8")
        print(w.name, len(pal), "palabras")
