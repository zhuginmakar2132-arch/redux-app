"""Draft voices with Piper: python voice.py ep2. Reads epN/lines.txt, writes epN/voice/t*.wav.
MODELS is the folder with the vits-piper-ru_RU-* models. Each speaker is a model, a pitch and a tempo."""
import json, os, re, sys, wave
import numpy as np
from piper import PiperVoice, SynthesisConfig
EP, M = sys.argv[1], os.environ['MODELS']; ONLY = [int(a) for a in sys.argv[2:]]; SCALE = float(os.environ.get('SCALE', .9))
CAST = {'P': ('dmitri', 1, 1), 'C': ('denis', .94, 1), 'L': ('denis', 1.17, .95), 'R': ('dmitri', 1.13, .95), 'J': ('dmitri', .84, 1), 'F': ('denis', 1.07, .97), 'A': ('dmitri', .8, 1.02), 'B': ('denis', .82, 1.03), 'V': ('irina', 1, .95)}
here = os.path.dirname(os.path.abspath(__file__)); V = {}; tot = 0
for i, l in enumerate([l.strip() for l in open(f'{here}/{EP}/lines.txt', encoding='utf-8') if l.strip()], 1):
    if ONLY and i not in ONLY: continue
    f = (l if '|' in l else 'P|' + l).split('|') + ['', '']; n, pitch, tempo = CAST[f[0]]; text = (f[2] or f[1]).replace('*', '').replace('едукс', 'еду\u0301кс')  # the stress is on the second syllable
    if n not in V: d = f'{M}/vits-piper-ru_RU-{n}-medium/ru_RU-{n}-medium.onnx'; V[n] = PiperVoice.load(d, config_path=d + '.json')
    cs = list(V[n].synthesize(text, syn_config=SynthesisConfig(length_scale=SCALE * tempo * pitch, noise_scale=.75, noise_w_scale=.9))); sr = cs[0].sample_rate
    ad = 'Неон' in text; season = EP.startswith('season'); parts = [c.audio_float_array for c in cs]; gaps = [.42 if ad and 0 < len(p) < .95 * sr else .16 if season else .07 for p in parts]  # the ad gives every look its own beat
    x = np.concatenate([p for q, g in zip(parts, gaps) for p in (q, np.zeros(int(g * sr), np.float32))]); st = np.cumsum([0] + [len(q) + int(g * sr) for q, g in zip(parts, gaps)])[:-1] / pitch
    x = np.interp(np.arange(0, len(x) - 1, pitch), np.arange(len(x)), x)
    k = np.where(abs(x) > .02 * abs(x).max())[0]; cut = max(0, k[0] - 200); x = x[cut:k[-1] + 600]; x = x / abs(x).max() * .95; tot += len(x) / sr
    if season: ad = len(re.findall(r'[.!?:]+ ', f[1].replace('*', ''))) + 1 == len(cs); ad or print('  no sentence times:', EP, i, len(cs), f[1])
    if ad: json.dump([round(max(0, (s - cut) / sr), 3) for s in st], open(f'{here}/{EP}/voice/t{i}.json', 'w'))
    with wave.open(f'{here}/{EP}/voice/t{i}.wav', 'w') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr); w.writeframes((x * 32767).astype(np.int16).tobytes())
print(EP, 'voice', round(tot, 1), 's')
