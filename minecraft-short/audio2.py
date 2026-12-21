"""Day 2 soundtrack (one-minute cut): day2/out/audio.wav from day2/out/sfx.json (scene time), day2/out/warp.json and day2/voice/t*.wav.
Run from the minecraft-short folder. Reuses the synth helpers in audio.py."""
import json, wave
import numpy as np
import audio as A
from audio import SR, place, tt, env, lowpass, noise, sq, tri, sine_sweep, rng

W = json.load(open('day2/out/warp.json'))
DUR = W['dur']
N = int(SR * DUR)

def o2n(t):
    an = W['anchors']
    for (n0, o0), (n1, o1) in zip(an, an[1:]):
        if t <= o1:
            return n0 + (n1 - n0) * min(1, max(0, (t - o0) / (o1 - o0)))
    return t

# ---------- new sounds ----------
def s_swoosh():
    d = 0.22; t = tt(d)
    e = np.sin(np.pi * t / d) ** 2
    return lowpass(noise(d), 4000) * e * 0.8 + sine_sweep(1800, 500, d) * e * 0.08

def s_hit():
    d = 0.2
    return np.tanh((sine_sweep(220, 70, d, 0.5) * env(d, 0.001, 18) + lowpass(noise(d), 2500) * env(d, 0.001, 30)) * 1.8)

def s_crit():
    out = np.zeros(int(1.0 * SR))
    place(out, s_hit() * 1.3, 0)
    d = 0.7; t = tt(d)
    place(out, (np.sin(2 * np.pi * 1568 * t) * 0.3 + np.sin(2 * np.pi * 2349 * t) * 0.2) * env(d, 0.002, 5), 0.02)
    return out

def s_hurt():
    d = 0.35; t = tt(d)
    f = 420 - 220 * t / d
    v = np.sin(2 * np.pi * np.cumsum(f) / SR) + 0.4 * np.sin(4 * np.pi * np.cumsum(f) / SR)
    out = np.tanh(lowpass(v, 2200) * 2) * env(d, 0.005, 6) * 0.6
    h = s_hit(); out[: len(h)] += h * 0.6
    return out

def s_groan_short():
    g = A.s_groan()
    return g[: int(0.6 * SR)] * np.linspace(1, 0, int(0.6 * SR))

def s_unsheathe():
    d = 0.45; t = tt(d)
    return (np.sin(2 * np.pi * (3000 + 1500 * t / d) * t) * 0.15 + lowpass(noise(d), 6000) * 0.25) * np.sin(np.pi * t / d)

def s_door_break():
    out = np.zeros(int(0.9 * SR))
    place(out, A.s_bang() * 1.1, 0)
    for k in range(6):
        place(out, lowpass(noise(0.08), 3000) * env(0.08, 0.001, 40) * 0.5, 0.1 + k * 0.07)
    return out

def s_fanfare():
    out = np.zeros(int(1.4 * SR))
    for k, (f, d0) in enumerate([(523, 0.12), (659, 0.12), (784, 0.12), (1047, 0.7)]):
        t = tt(d0 + 0.3)
        place(out, (sq(f, t, 0.25) * 0.14 + tri(f, t) * 0.18 + sq(f * 1.5, t, 0.5) * 0.05) * env(d0 + 0.3, 0.004, 3.5), k * 0.11)
    return out

def s_confetti():
    out = np.zeros(int(0.9 * SR))
    for k in range(30):
        place(out, noise(0.015) * env(0.015, 0.001, 150) * rng.uniform(0.05, 0.2), rng.uniform(0, 0.8))
    return out

def s_sunrise():
    d = 2.0; t = tt(d)
    chord = sum(np.sin(2 * np.pi * f * t) for f in [261.6, 329.6, 392.0, 523.3]) * 0.07
    return chord * np.minimum(1, t / 0.8) * np.exp(-np.maximum(0, t - 1.2) * 3)

def s_run():
    out = np.zeros(int(1.3 * SR))
    for k in range(9):
        place(out, lowpass(noise(0.05), 900) * env(0.05, 0.001, 50) * 0.5, k * 0.13)
    return out

def s_growl():
    d = 0.8; t = tt(d)
    f = 70 + 15 * np.sin(2 * np.pi * 3 * t) + 25 * t / d
    v = np.sin(2 * np.pi * np.cumsum(f) / SR) * (1 + 0.7 * np.sin(2 * np.pi * 23 * t))
    return np.tanh(lowpass(v, 500) * 3) * np.sin(np.pi * t / d) * 0.6

def s_moo():
    d = 0.9; t = tt(d)
    f = 150 - 40 * t / d + 8 * np.sin(2 * np.pi * 5 * t)
    ph = np.cumsum(f) / SR
    saw = 2 * (ph % 1) - 1
    v = lowpass(saw, 700) * (0.6 + 0.4 * np.sin(np.pi * t / d))
    return np.tanh(v * 2.5) * np.sin(np.pi * t / d) ** 0.6 * 0.55

def s_fall():
    out = np.zeros(int(0.8 * SR))
    place(out, sine_sweep(900, 200, 0.2) * env(0.2, 0.002, 4) * 0.25, 0)
    place(out, A.s_land() * 1.1, 0.18)
    return out

def s_sizzle():
    d = 1.6; t = tt(d)
    n = noise(d) - lowpass(noise(d), 3000)
    crack = np.zeros(int(d * SR))
    for k in range(40):
        place(crack, noise(0.01) * env(0.01, 0.001, 200) * rng.uniform(0.1, 0.4), rng.uniform(0, d - 0.02))
    return (n * 0.35 + crack) * np.minimum(1, t / 0.1) * np.exp(-np.maximum(0, t - 1.2) * 6)

def s_eat():
    out = np.zeros(int(0.35 * SR))
    for k in range(3):
        place(out, lowpass(noise(0.06), 2000) * env(0.06, 0.001, 40) * 0.7, k * 0.09)
    return out

def s_heal():
    out = np.zeros(int(0.8 * SR))
    for k, f in enumerate([784, 988, 1175, 1568]):
        place(out, np.sin(2 * np.pi * f * tt(0.3)) * env(0.3, 0.002, 9) * 0.2, k * 0.07)
    return out

def s_hiss():
    d = 1.9; t = tt(d)
    n = noise(d) - lowpass(noise(d), 2500)
    return n * (0.15 + 0.85 * (t / d) ** 1.5) * 0.55 * np.minimum(1, (d - t) / 0.05 + 0.01)

def s_sting_low():
    d = 1.2; t = tt(d)
    v = sum(sq(f, t, 0.5) for f in [110, 116.5, 164.8]) * 0.08 + sine_sweep(80, 35, d) * 0.6
    return np.tanh(v * 1.5) * env(d, 0.003, 2.5)

def s_whine():
    d = 0.55; t = tt(d)
    f = 950 - 380 * t / d + 25 * np.sin(2 * np.pi * 7 * t)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t / d) ** 1.5 * 0.35

def s_bark():
    out = np.zeros(int(0.25 * SR))
    d = 0.13; t = tt(d)
    f = 420 - 200 * t / d
    v = sq(1, np.cumsum(f) / SR, 0.35) * 0.5 + lowpass(noise(d), 2500) * 0.6
    place(out, np.tanh(lowpass(v, 1800) * 3) * env(d, 0.004, 14) * 0.7, 0)
    return out

def s_sniff():
    out = np.zeros(int(0.5 * SR))
    for k in range(3):
        n = noise(0.07); n = n - lowpass(n, 3000)
        place(out, n * np.sin(np.pi * tt(0.07) / 0.07) * 0.5, k * 0.13)
    return out

def s_hmm():
    d = 0.75; t = tt(d)
    f = 190 - 30 * t / d + 18 * (t > d * 0.45)
    ph = np.cumsum(f) / SR
    v = lowpass(sq(1, ph, 0.3), 900) * (0.7 + 0.3 * np.sin(2 * np.pi * 30 * t))
    return np.tanh(v * 2) * np.sin(np.pi * t / d) ** 0.5 * 0.5

def s_laugh():
    out = np.zeros(int(1.0 * SR))
    for k, f in enumerate([300, 280, 290, 260]):
        d = 0.13; t = tt(d)
        v = lowpass(sq(f, t, 0.3), 1400) + lowpass(noise(d), 2000) * 0.3
        place(out, np.tanh(v * 2) * np.sin(np.pi * t / d) * 0.45, k * 0.19)
    return out

def s_clink():
    d = 0.6; t = tt(d)
    return sum(np.sin(2 * np.pi * f * t) * a * np.exp(-t * k) for f, a, k in [(2200, 0.3, 9), (3310, 0.2, 12), (5120, 0.12, 16)]) * np.minimum(1, t / 0.001)

def s_thud():
    d = 0.4; t = tt(d)
    return np.tanh((sine_sweep(95, 32, d, 0.5) * env(d, 0.002, 9) + lowpass(noise(d), 400) * env(d, 0.001, 20) * 0.8) * 2.2) * 0.9

def s_bell():
    d = 2.2; t = tt(d)
    return sum(np.sin(2 * np.pi * 392 * r * t) * a * np.exp(-t * k) for r, a, k in [(1, 0.35, 1.6), (2.0, 0.2, 2.4), (2.4, 0.15, 3), (3.0, 0.1, 4), (4.2, 0.07, 6)]) * np.minimum(1, t / 0.003)

def s_kid():
    out = np.zeros(int(0.9 * SR))
    for k, f in enumerate([520, 560, 480]):
        d = 0.18; t = tt(d)
        v = lowpass(sq(f, t, 0.3), 2000)
        place(out, np.tanh(v * 2) * np.sin(np.pi * t / d) * 0.35, k * 0.22)
    return out

def s_twang():
    d = 0.5; t = tt(d)
    return (np.sin(2 * np.pi * 170 * t) * 0.5 + np.sin(2 * np.pi * 340 * t) * 0.2) * np.exp(-t * 9)

def s_press():
    out = np.zeros(int(0.4 * SR))
    place(out, A.s_punch() * 0.8, 0)
    place(out, A.s_pop() * 0.8, 0.02)
    return out

def s_bellring():
    out = np.zeros(int(1.0 * SR))
    place(out, A.s_ding(), 0); place(out, A.s_ding() * 0.8, 0.16)
    return out

SFX = {
    'bang': (A.s_bang, 0.9), 'fanfare': (s_fanfare, 0.9), 'confetti': (s_confetti, 0.8), 'unsheathe': (s_unsheathe, 0.9),
    'door_break': (s_door_break, 1.0), 'swoosh': (s_swoosh, 0.9), 'hit': (s_hit, 1.0), 'groan_short': (s_groan_short, 0.8),
    'hurt': (s_hurt, 1.0), 'crit': (s_crit, 1.1), 'sunrise': (s_sunrise, 0.9), 'ignite': (lambda: A.s_ignite(1.2), 0.9),
    'run': (s_run, 0.8), 'groan': (A.s_groan, 0.8), 'tada': (A.s_tada, 0.9), 'growl': (s_growl, 1.0), 'moo': (s_moo, 1.0),
    'fall': (s_fall, 1.0), 'sizzle': (s_sizzle, 0.9), 'eat': (s_eat, 1.0), 'heal': (s_heal, 0.9), 'hiss': (s_hiss, 1.0),
    'sting_low': (s_sting_low, 1.0), 'ding': (A.s_ding, 0.8), 'select': (A.s_select, 0.9), 'swish': (A.s_swish, 0.6),
    'sparkle': (A.s_sparkle, 0.8), 'pick': (A.s_pick, 0.9), 'boing': (A.s_boing, 0.8), 'pop': (A.s_pop, 0.9), 'whoosh': (A.s_whoosh, 0.7),
    'whine': (s_whine, 0.9), 'bark': (s_bark, 1.0), 'sniff': (s_sniff, 0.8), 'hmm': (s_hmm, 1.0), 'door_slam': (A.s_bang, 1.0),
    'laugh': (s_laugh, 0.9), 'clink': (s_clink, 0.8), 'thud': (s_thud, 1.1), 'bell': (s_bell, 1.0), 'kid': (s_kid, 0.9), 'twang': (s_twang, 1.0),
    'press': (s_press, 1.0), 'bellring': (s_bellring, 0.9),
}

def happy(out, a, b, vol=1.0, bpm=128):
    beat = 60 / bpm
    prog = [(261.63, [0, 4, 7, 12]), (220.0, [0, 3, 7, 12]), (174.61, [0, 4, 7, 12]), (196.0, [0, 4, 7, 11])]
    mel = [12, 14, 16, 19, 16, 14, 12, 7, 9, 12, 14, 12, 9, 7, 5, 7]
    b_ = 0
    while a + b_ * beat < b - 0.05:
        t0 = a + b_ * beat
        root, iv = prog[(b_ // 4) % 4]
        place(out, sq(root / 2, tt(beat * 0.9), 0.5) * env(beat * 0.9, 0.003, 5) * 0.09 * vol, t0)
        for k in range(4):
            fq = root * 2 ** (iv[(k + b_) % 4] / 12) * 2
            place(out, sq(fq, tt(beat / 4 * 0.85), 0.25) * env(beat / 4 * 0.85, 0.002, 18) * 0.04 * vol, t0 + k * beat / 4)
        for k in range(2):
            fq = 261.63 * 2 ** (mel[(b_ * 2 + k) % 16] / 12)
            place(out, tri(fq, tt(beat / 2 * 0.8)) * env(beat / 2 * 0.8, 0.004, 6) * 0.065 * vol, t0 + k * beat / 2)
        if b_ % 2 == 0: place(out, sine_sweep(150, 45, 0.18, 0.5) * env(0.18, 0.001, 18) * 0.3 * vol, t0)
        else: place(out, lowpass(noise(0.15), 3000) * env(0.15, 0.001, 22) * 0.16 * vol, t0)
        b_ += 1

def music():
    out = np.zeros(N)
    # 1) fight: D minor riff, 160 bpm, until sunrise
    fight_end = o2n(8.8)
    beat = 60 / 160
    riff = [146.8, 146.8, 174.6, 146.8, 196.0, 174.6, 146.8, 130.8]
    b = 0
    while b * beat < fight_end:
        t0 = b * beat
        f = riff[b % 8]
        place(out, sq(f / 2, tt(beat * 0.8), 0.5) * env(beat * 0.8, 0.002, 6) * 0.11, t0)
        place(out, sq(f * 2, tt(beat / 2 * 0.7), 0.25) * env(beat / 2 * 0.7, 0.002, 14) * 0.04, t0 + beat / 2)
        place(out, sine_sweep(160, 45, 0.16, 0.5) * env(0.16, 0.001, 20) * 0.4, t0)
        if b % 2: place(out, lowpass(noise(0.14), 3500) * env(0.14, 0.001, 22) * 0.22, t0)
        place(out, noise(0.03) * env(0.03, 0.001, 90) * 0.07, t0 + beat / 2)
        b += 1
    # 2) day theme from sunrise to the forest
    happy(out, o2n(9.6), o2n(22.4))
    # 3) forest: soft pad while the wolf whines
    p0, p1 = o2n(22.4), o2n(24.6)
    t = np.arange(int((p1 - p0) * SR)) / SR
    pad = sum(np.sin(2 * np.pi * f * t) for f in [220, 261.6, 329.6]) * 0.05 * np.minimum(1, t / 0.4) * np.minimum(1, (p1 - p0 - t) / 0.4)
    place(out, pad, p0)
    # 4) friends and the village: day theme again, a bit brighter
    happy(out, o2n(24.6), o2n(42.2), 1.0, 136)
    # 5) night: heartbeat and low drone until the poll
    tb, period = o2n(43.9), 0.62
    while tb < o2n(54.2) - 0.2:
        for off, g in ((0, 0.5), (0.16, 0.32)):
            place(out, sine_sweep(90, 40, 0.2, 0.5) * env(0.2, 0.002, 16) * g, tb + off)
        tb += period; period = max(0.42, period * 0.985)
    n0 = o2n(42.2); n1 = o2n(54.2)
    t = np.arange(int((n1 - n0) * SR)) / SR
    drone = (np.sin(2 * np.pi * 73.4 * t) * 0.08 + np.sin(2 * np.pi * 110 * t) * 0.04 + np.sin(2 * np.pi * 77.8 * t) * 0.03) * np.minimum(1, t / 1.0) * np.minimum(1, (n1 - n0 - t) / 0.2)
    place(out, drone, n0)
    tk = o2n(50.0)
    while tk < n1:
        place(out, sq(1760, tt(0.03), 0.5) * env(0.03, 0.001, 90) * 0.05, tk); tk += 0.25
    # 6) subscribe: quick happy outro
    happy(out, n1, DUR, 1.1, 150)
    return out

def main():
    cues = [dict(c, t=o2n(c['t'])) for c in json.load(open('day2/out/sfx.json'))]
    sfx = np.zeros(N)
    for c in cues:
        fn, g = SFX[c['type']]
        place(sfx, np.asarray(fn(), dtype=np.float64), c['t'], g * c.get('v', 1))
    voice = np.zeros(N)
    for i, s in enumerate(W['starts'], 1):
        v = A.read_wav(f'day2/voice/t{i}.wav')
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
    with wave.open('day2/out/audio.wav', 'w') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((np.clip(mix, -1, 1) * 32767).astype(np.int16).tobytes())
    print('peak', np.abs(mix).max(), 'rms', np.sqrt((mix ** 2).mean()))

if __name__ == '__main__':
    main()
