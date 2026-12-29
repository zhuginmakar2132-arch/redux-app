"""Draft voices with Piper: python voice.py ep2. Reads epN/lines.txt, writes epN/voice/t*.wav.
MODELS is the folder with the vits-piper-ru_RU-* models. Each speaker is a model, a pitch and a tempo."""
import os, sys, wave
import numpy as np
from piper import PiperVoice, SynthesisConfig
EP, M = sys.argv[1], os.environ['MODELS']; SCALE = float(os.environ.get('SCALE', .9))
CAST = {'P': ('dmitri', 1, 1), 'C': ('denis', .94, 1), 'L': ('denis', 1.17, .95), 'R': ('dmitri', 1.13, .95), 'J': ('dmitri', .84, 1), 'F': ('denis', 1.07, .97), 'A': ('dmitri', .8, 1.02), 'B': ('denis', .82, 1.03)}
here = os.path.dirname(os.path.abspath(__file__)); V = {}; tot = 0
for i, l in enumerate([l.strip() for l in open(f'{here}/{EP}/lines.txt', encoding='utf-8') if l.strip()], 1):
    f = l.split('|') + ['', '']; n, pitch, tempo = CAST[f[0]]; text = (f[2] or f[1]).replace('*', '')
    if n not in V: d = f'{M}/vits-piper-ru_RU-{n}-medium/ru_RU-{n}-medium.onnx'; V[n] = PiperVoice.load(d, config_path=d + '.json')
    cs = list(V[n].synthesize(text, syn_config=SynthesisConfig(length_scale=SCALE * tempo * pitch, noise_scale=.75, noise_w_scale=.9))); sr = cs[0].sample_rate
    x = np.concatenate([p for c in cs for p in (c.audio_float_array, np.zeros(int(.07 * sr), np.float32))])
    x = np.interp(np.arange(0, len(x) - 1, pitch), np.arange(len(x)), x)
    k = np.where(abs(x) > .02 * abs(x).max())[0]; x = x[max(0, k[0] - 200):k[-1] + 600]; x = x / abs(x).max() * .95; tot += len(x) / sr
    with wave.open(f'{here}/{EP}/voice/t{i}.wav', 'w') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr); w.writeframes((x * 32767).astype(np.int16).tobytes())
print(EP, 'voice', round(tot, 1), 's')
