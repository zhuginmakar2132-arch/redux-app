"""Neural narration with Piper Russian voices (pip install piper-tts).
Usage: python3 tts.py <voice> <length_scale> <outdir>
  voice: dmitri | denis | ruslan  (vits-piper-ru_RU-<voice>-medium, from the k2-fsa/sherpa-onnx "tts-models" GitHub release)
  length_scale < 1 speaks faster.
Writes <outdir>/t1.wav ... t10.wav, one per line of lines.txt, silence trimmed.
"""
import os, sys, wave
import numpy as np
from piper import PiperVoice, SynthesisConfig

MODELS = os.environ.get('TTS_MODELS', '/tmp/claude-0/s/428352575090/scratchpad/models')
name, ls, outdir = sys.argv[1], float(sys.argv[2]), sys.argv[3]
d = f'{MODELS}/vits-piper-ru_RU-{name}-medium'
voice = PiperVoice.load(f'{d}/ru_RU-{name}-medium.onnx', config_path=f'{d}/ru_RU-{name}-medium.onnx.json')
cfg = SynthesisConfig(length_scale=ls, noise_scale=0.75, noise_w_scale=0.9)
os.makedirs(outdir, exist_ok=True)
here = os.path.dirname(os.path.abspath(__file__))
lines = [l.strip() for l in open(os.path.join(here, 'lines.txt'), encoding='utf-8') if l.strip()]
for i, text in enumerate(lines, 1):
    chunks = list(voice.synthesize(text, syn_config=cfg))
    sr = chunks[0].sample_rate
    parts = []
    for k, c in enumerate(chunks):
        parts.append(c.audio_float_array)
        if k < len(chunks) - 1:
            parts.append(np.zeros(int(0.12 * sr), dtype=np.float32))  # pause between sentences
    x = np.concatenate(parts)
    idx = np.where(np.abs(x) > 0.02 * np.abs(x).max())[0]
    x = x[max(0, idx[0] - 200): idx[-1] + 600]
    x = x / (np.abs(x).max() + 1e-9) * 0.95
    with wave.open(f'{outdir}/t{i}.wav', 'w') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr)
        w.writeframes((x * 32767).astype(np.int16).tobytes())
    print(i, round(len(x) / sr, 2), text)
