"""Day 3 soundtrack: day3/out/audio.wav from day3/out/sfx.json (final time), day3/out/warp.json and day3/voice/t*.wav.
Run from the minecraft-short folder. Reuses the synth helpers of audio.py and the sounds of audio2.py."""
import json, wave
import numpy as np
import audio as A
import audio2 as B
from audio import SR, place, tt, env, lowpass, noise, sq, tri, sine_sweep

W = json.load(open('day3/out/warp.json'))
DUR = W['dur']
N = int(SR * DUR)

def pad(sig, n):
    return np.pad(sig, (0, max(0, n - len(sig))))[:n]

# ---------- new sounds ----------
def s_creak():  # bowstring being drawn
    d = 1.2; t = tt(d)
    f = 180 + 120 * t / d + 20 * np.sin(2 * np.pi * 7 * t)
    ph = 2 * np.pi * np.cumsum(f) / SR
    return (np.sign(np.sin(ph)) * 0.3 + lowpass(noise(d), 1200) * 0.4) * np.minimum(1, t / 0.2) * np.exp(-((t - d) ** 2) * 0) * 0.5

def s_slowmo():  # downward whoosh into slow motion plus a deep boom
    d = 1.2; t = tt(d)
    sw = sine_sweep(900, 60, d, 0.6) * np.exp(-t * 2.2) * 0.5
    boom = sine_sweep(80, 30, d, 0.5) * np.exp(-t * 2.5) * 0.9
    return sw + boom + lowpass(noise(d), 600) * np.exp(-t * 3) * 0.4

def s_arrow():
    d = 0.35; t = tt(d)
    return lowpass(noise(d), 4000) * np.sin(np.pi * t / d) ** 2 * 0.6 + sine_sweep(1400, 700, d) * np.sin(np.pi * t / d) * 0.15

def s_tick():
    d = 0.5; t = tt(d)
    return (np.sin(2 * np.pi * 60 * t) * 0.9 + np.sin(2 * np.pi * 120 * t) * 0.3) * np.exp(-t * 9)

def s_dzin():  # metal parry
    d = 1.3; t = tt(d)
    s = sum(np.sin(2 * np.pi * f * t) * g for f, g in [(1850, 0.5), (2770, 0.35), (4130, 0.2), (930, 0.3)])
    return s * np.exp(-t * 4) + noise(d) * np.exp(-t * 60) * 0.5

def s_thunk():  # arrow into wood
    d = 0.3; t = tt(d)
    return sine_sweep(220, 90, d, 0.5) * np.exp(-t * 18) * 0.9 + lowpass(noise(d), 2500) * np.exp(-t * 40) * 0.5

def s_shatter():  # bones clattering
    d = 1.1; out = np.zeros(int(d * SR))
    r = np.random.default_rng(7)
    for i in range(16):
        k = int(r.uniform(0, 0.8) * SR); f = r.uniform(700, 1900); dd = 0.07; tq = tt(dd)
        c = (np.sin(2 * np.pi * f * tq) + 0.5 * np.sin(2 * np.pi * f * 1.6 * tq)) * np.exp(-tq * 50) * r.uniform(0.25, 0.6)
        out[k:k + len(c)] += c[:len(out) - k]
    return out

def s_heartbeat():
    out = np.zeros(int(1.6 * SR))
    for k, (off, g) in enumerate([(0, 0.8), (0.18, 0.5), (0.85, 0.8), (1.03, 0.5)]):
        place(out, sine_sweep(90, 40, 0.22, 0.5) * env(0.22, 0.002, 16) * g, off)
    return out

def s_rumble():  # golem rises
    d = 1.4; t = tt(d)
    return (lowpass(noise(d), 200) * 1.6 + sine_sweep(55, 35, d) * 0.6) * np.minimum(1, t / 0.1) * np.exp(-t * 1.6)

def s_item():  # rare item reveal
    d = 1.6; t = tt(d); out = np.zeros(len(t))
    for i, n in enumerate([0, 4, 7, 12, 16, 19]):
        f = 523.25 * 2 ** (n / 12)
        place(out, (np.sin(2 * np.pi * f * tt(0.9)) + 0.3 * np.sin(2 * np.pi * f * 2 * tt(0.9))) * env(0.9, 0.003, 4) * 0.35, i * 0.07)
    return out + np.sin(2 * np.pi * 65 * t) * np.exp(-t * 3) * 0.5

def s_paper():  # map unrolling
    d = 0.7; t = tt(d)
    crk = lowpass(noise(d), 5000) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 23 * t))) * np.sin(np.pi * t / d)
    return crk * 0.5

SFX = dict(B.SFX)
SFX.update({
    'creak': (s_creak, 0.7), 'slowmo': (s_slowmo, 1.0), 'arrow': (s_arrow, 0.9), 'tick': (s_tick, 0.9), 'dzin': (s_dzin, 0.9),
    'thunk': (s_thunk, 1.0), 'shatter': (s_shatter, 1.0), 'heartbeat': (s_heartbeat, 1.0), 'rumble': (s_rumble, 1.1),
    'item': (s_item, 0.9), 'paper': (s_paper, 0.8),
})

def drone(out, a, b, freqs, vol=1.0):
    t = np.arange(int((b - a) * SR)) / SR
    s = sum(np.sin(2 * np.pi * f * t) * g for f, g in freqs) * np.minimum(1, t / 0.4) * np.minimum(1, (b - a - t) / 0.2)
    place(out, s * vol, a)

def chase(out, a, b, bpm=170, vol=1.0):
    beat = 60 / bpm
    riff = [164.8, 164.8, 196.0, 164.8, 220.0, 196.0, 164.8, 146.8]
    k = 0
    while a + k * beat < b - 0.05:
        t0 = a + k * beat; f = riff[k % 8]
        place(out, sq(f / 2, tt(beat * 0.8), 0.5) * env(beat * 0.8, 0.002, 6) * 0.11 * vol, t0)
        place(out, sq(f * 2, tt(beat / 2 * 0.7), 0.25) * env(beat / 2 * 0.7, 0.002, 14) * 0.04 * vol, t0 + beat / 2)
        place(out, sine_sweep(160, 45, 0.16, 0.5) * env(0.16, 0.001, 20) * 0.4 * vol, t0)
        if k % 2: place(out, lowpass(noise(0.14), 3500) * env(0.14, 0.001, 22) * 0.22 * vol, t0)
        place(out, noise(0.03) * env(0.03, 0.001, 90) * 0.07 * vol, t0 + beat / 2)
        k += 1

def music():
    out = np.zeros(N)
    B.happy(out, 0.0, 3.8, 1.0, 150)
    chase(out, 3.8, 8.86, 170, 0.9)
    drone(out, 8.86, 10.5, [(55, 0.12), (82.4, 0.06)])
    chase(out, 10.5, 15.9, 176, 1.0)
    B.happy(out, 15.9, 20.65, 1.0, 140)
    chase(out, 20.65, 23.3, 180, 0.8)
    drone(out, 23.3, 26.12, [(73.4, 0.08), (110, 0.04), (77.8, 0.03)])
    B.happy(out, 26.12, 31.3, 1.15, 146)
    B.happy(out, 31.3, 37.5, 0.85, 128)
    drone(out, 37.5, 45.6, [(98, 0.06), (146.8, 0.03), (103.8, 0.02)])
    tk = 39.9
    while tk < 45.6:
        place(out, sq(1760, tt(0.03), 0.5) * env(0.03, 0.001, 90) * 0.05, tk); tk += 0.25
    B.happy(out, 45.6, DUR, 1.1, 150)
    return out

def main():
    cues = json.load(open('day3/out/sfx.json'))
    sfx = np.zeros(N)
    for c in cues:
        fn, g = SFX[c['type']]
        place(sfx, np.asarray(fn(), dtype=np.float64), c['t'], g * c.get('v', 1))
    voice = np.zeros(N)
    for i, s in enumerate(W['starts'], 1):
        v = A.read_wav(f'day3/voice/t{i}.wav')
        place(voice, v / (np.abs(v).max() + 1e-9) * 0.92, s)
    voice = np.tanh(voice * 1.3) / np.tanh(1.3)
    mus = music()
    venv = np.convolve(np.abs(voice), np.ones(int(0.15 * SR)) / int(0.15 * SR), mode='same')
    duck = 1 - 0.6 * np.clip(venv * 8, 0, 1)
    sduck = 1 - 0.45 * np.clip(venv * 8, 0, 1)
    mix = mus * duck * 0.9 + sfx * 0.55 * sduck + voice * 1.05
    mix = np.tanh(mix * 1.1) * 0.92
    f = int(0.02 * SR); mix[:f] *= np.linspace(0, 1, f)
    mix[-int(0.3 * SR):] *= np.linspace(1, 0, int(0.3 * SR))
    with wave.open('day3/out/audio.wav', 'w') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((np.clip(mix, -1, 1) * 32767).astype(np.int16).tobytes())
    print('peak', np.abs(mix).max(), 'rms', np.sqrt((mix ** 2).mean()))

if __name__ == '__main__':
    main()
