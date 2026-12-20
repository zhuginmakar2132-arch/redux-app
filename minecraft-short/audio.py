"""Builds out/audio.wav: chiptune music + synthesized SFX (cues from out/sfx.json) + narration (voice/t*.wav)."""
import json, wave
import numpy as np

SR = 44100
DUR = 30.0
N = int(SR * DUR)
rng = np.random.default_rng(7)

def read_wav(path):
    with wave.open(path) as w:
        sr, ch, n = w.getframerate(), w.getnchannels(), w.getnframes()
        x = np.frombuffer(w.readframes(n), dtype=np.int16).astype(np.float32) / 32768
    if ch > 1:
        x = x.reshape(-1, ch).mean(1)
    if sr != SR:
        x = np.interp(np.arange(int(len(x) * SR / sr)) * sr / SR, np.arange(len(x)), x)
    return x

def place(buf, sig, t, gain=1.0):
    i = int(t * SR)
    if i >= len(buf):
        return
    j = min(len(buf), i + len(sig))
    buf[i:j] += sig[: j - i] * gain

def tt(d):
    return np.arange(int(d * SR)) / SR

def env(d, a=0.005, decay=8.0):
    t = tt(d)
    return np.minimum(1, t / a) * np.exp(-t * decay)

def lowpass(x, cutoff):
    # one-pole lowpass
    a = np.exp(-2 * np.pi * cutoff / SR)
    from scipy.signal import lfilter
    return lfilter([1 - a], [1, -a], x)

def noise(d):
    return rng.uniform(-1, 1, int(d * SR)).astype(np.float32)

def sq(f, t, duty=0.5):
    return np.where((t * f) % 1 < duty, 1.0, -1.0)

def tri(f, t):
    return 2 * np.abs(2 * ((t * f) % 1) - 1) - 1

def sine_sweep(f0, f1, d, curve=2.0):
    t = tt(d)
    f = f0 + (f1 - f0) * (t / d) ** curve
    return np.sin(2 * np.pi * np.cumsum(f) / SR)

# ---------- SFX ----------
def s_whoosh(d=0.6, f0=300, f1=3000):
    n = noise(d)
    t = tt(d)
    e = np.sin(np.pi * t / d) ** 2
    return lowpass(n, 1800) * e * 0.9 + sine_sweep(f0, f1, d) * e * 0.05

def s_land():
    d = 0.45
    return sine_sweep(120, 40, d, 0.5) * env(d, 0.002, 9) * 1.2 + lowpass(noise(d), 600) * env(d, 0.002, 14) * 0.8

def s_punch():
    d = 0.18
    return sine_sweep(260, 90, d, 0.6) * env(d, 0.001, 22) * 0.9 + lowpass(noise(d), 2500) * env(d, 0.001, 40) * 0.6

def s_break(bright=1500):
    d = 0.35
    return lowpass(noise(d), bright) * env(d, 0.001, 12) * 1.0 + sine_sweep(180, 60, d) * env(d, 0.001, 16) * 0.4

def s_pick():
    d = 0.12
    t = tt(d)
    return (np.sin(2 * np.pi * 2300 * t) * 0.4 + np.sin(2 * np.pi * 3400 * t) * 0.25) * env(d, 0.001, 35) + noise(d) * env(d, 0.001, 60) * 0.4

def s_pop():
    d = 0.14
    return sine_sweep(500, 1400, d, 0.7) * env(d, 0.002, 18) * 0.6

def s_sparkle():
    out = np.zeros(int(0.7 * SR))
    for k, f in enumerate([1568, 2093, 2637, 3136, 4186]):
        d = 0.35
        t = tt(d)
        place(out, np.sin(2 * np.pi * f * t) * env(d, 0.002, 10) * 0.18, k * 0.06)
    return out

def s_tada():
    out = np.zeros(int(1.0 * SR))
    for k, f in enumerate([523, 659, 784, 1047]):
        d = 0.5 if k < 3 else 0.9
        t = tt(d)
        place(out, (sq(f, t, 0.25) * 0.12 + tri(f, t) * 0.2) * env(d, 0.003, 4), k * 0.08)
    return out

def s_boing():
    d = 0.3
    t = tt(d)
    f = 300 + 200 * np.sin(2 * np.pi * 12 * t) * np.exp(-t * 6)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(d, 0.002, 7) * 0.5

def s_clock():
    out = np.zeros(int(1.1 * SR))
    for k in range(9):
        d = 0.09
        t = tt(d)
        place(out, sq(1800 + (k % 2) * 300, t, 0.5) * env(d, 0.001, 30) * 0.12, k * 0.11)
    return out

def s_sting():
    d = 0.9
    t = tt(d)
    chord = sum(sq(f, t, 0.3) for f in [392, 494, 587, 784]) * 0.06
    return chord * env(d, 0.003, 3)

def s_place():
    d = 0.22
    return sine_sweep(160, 70, d) * env(d, 0.001, 18) * 0.9 + lowpass(noise(d), 900) * env(d, 0.001, 25) * 0.5

def s_ignite(d=1.0):
    t = tt(d)
    e = np.minimum(1, t / 0.08) * np.exp(-t * 2.5)
    return lowpass(noise(d), 1200) * e * 0.9

def s_door():
    d = 0.5
    return sine_sweep(140, 55, d, 0.5) * env(d, 0.001, 10) * 1.0 + lowpass(noise(d), 1500) * env(d, 0.001, 20) * 0.7

def s_bang():
    d = 0.7
    t = tt(d)
    body = sine_sweep(110, 38, d, 0.4) * env(d, 0.001, 7) * 1.3
    knock = lowpass(noise(d), 1800) * env(d, 0.001, 18) * 1.0
    rattle = np.sin(2 * np.pi * 190 * t) * np.sin(2 * np.pi * 23 * t) * env(d, 0.01, 9) * 0.25
    return np.tanh((body + knock + rattle) * 1.6)

def s_groan():
    d = 1.4
    t = tt(d)
    f = 95 + 25 * np.sin(2 * np.pi * 0.9 * t) + 6 * np.sin(2 * np.pi * 7 * t)
    ph = 2 * np.pi * np.cumsum(f) / SR
    saw = 2 * ((ph / (2 * np.pi)) % 1) - 1
    rough = 1 + 0.4 * np.sin(2 * np.pi * 31 * t)
    e = np.sin(np.pi * t / d) ** 0.8
    return np.tanh(lowpass(saw * rough, 900) * 3) * e * 0.55

def s_night():
    d = 2.2
    t = tt(d)
    boom = sine_sweep(70, 30, d, 0.5) * np.exp(-t * 1.6) * 1.2
    swell = sum(np.sin(2 * np.pi * f * t) for f in [146.8, 155.6, 220]) * np.exp(-t * 1.2) * 0.12
    return np.tanh(boom + swell + lowpass(noise(d), 400) * np.exp(-t * 3) * 0.5)

def s_ding():
    d = 1.2
    t = tt(d)
    return (np.sin(2 * np.pi * 1319 * t) * 0.3 + np.sin(2 * np.pi * 1976 * t) * 0.15) * env(d, 0.002, 3.5)

def s_select():
    d = 0.18
    t = tt(d)
    return sq(880, t, 0.25) * env(d, 0.002, 14) * 0.18 + sq(1320, t, 0.25) * env(d, 0.06, 14) * 0.12

def s_swish():
    return s_whoosh(0.28, 600, 2400) * 0.6

SFX = {
    'whoosh': (lambda: s_whoosh(0.6), 0.7), 'land': (s_land, 1.0), 'sting': (s_sting, 0.9),
    'clock': (s_clock, 0.9), 'boing': (s_boing, 0.8), 'punch': (s_punch, 1.0),
    'break_wood': (lambda: s_break(1200), 1.0), 'pop': (s_pop, 0.8), 'sparkle': (s_sparkle, 0.9),
    'tada': (s_tada, 0.9), 'pick': (s_pick, 0.6), 'break_stone': (lambda: s_break(2200), 0.6),
    'whoosh_small': (lambda: s_whoosh(0.4), 0.5), 'place': (s_place, 0.9), 'ignite': (lambda: s_ignite(1.2), 0.9),
    'ignite_small': (lambda: s_ignite(0.5), 0.5), 'door': (s_door, 1.0), 'night': (s_night, 1.0),
    'groan': (s_groan, 0.9), 'bang': (s_bang, 1.0), 'ding': (s_ding, 0.8), 'select': (s_select, 0.9),
    'swish': (s_swish, 0.6),
}
_cache = {}

# ---------- music ----------
def music():
    out = np.zeros(N)
    bpm = 128
    beat = 60 / bpm
    NIGHT = o2n(19.4)
    # day: I - vi - IV - V in C, chiptune
    prog = [(261.63, [0, 4, 7, 12]), (220.0, [0, 3, 7, 12]), (174.61, [0, 4, 7, 12]), (196.0, [0, 4, 7, 11])]
    melody = [12, 14, 16, 19, 16, 14, 12, 7, 9, 12, 14, 12, 9, 7, 5, 7]
    b = 0
    while b * beat < NIGHT - 0.05:
        t0 = b * beat
        root, iv = prog[(b // 4) % 4]
        # bass on beats
        d = beat * 0.9
        t = tt(d)
        place(out, sq(root / 2, t, 0.5) * env(d, 0.003, 5) * 0.10, t0)
        # arpeggio 16ths
        for k in range(4):
            f = root * 2 ** (iv[(k + b) % 4] / 12) * 2
            d2 = beat / 4 * 0.85
            place(out, sq(f, tt(d2), 0.25) * env(d2, 0.002, 18) * 0.045, t0 + k * beat / 4)
        # melody on 8ths every other bar group
        if (b // 8) % 2 == 1 or b >= 16:
            for k in range(2):
                f = 261.63 * 2 ** (melody[(b * 2 + k) % 16] / 12)
                d3 = beat / 2 * 0.8
                place(out, tri(f, tt(d3)) * env(d3, 0.004, 6) * 0.07, t0 + k * beat / 2)
        # drums
        if b % 2 == 0:
            place(out, sine_sweep(150, 45, 0.18, 0.5) * env(0.18, 0.001, 18) * 0.35, t0)
        else:
            place(out, lowpass(noise(0.15), 3000) * env(0.15, 0.001, 22) * 0.18, t0)
        for k in (0.5,):
            place(out, noise(0.04) * env(0.04, 0.001, 80) * 0.06, t0 + k * beat)
        b += 1
    # night: dark drone + heartbeat accelerating
    t = np.arange(int((DUR - NIGHT) * SR)) / SR
    drone = (np.sin(2 * np.pi * 73.4 * t) * 0.10 + np.sin(2 * np.pi * 110 * t) * 0.05 + np.sin(2 * np.pi * 116.5 * t) * 0.035)
    drone *= np.minimum(1, t / 1.5) * (0.85 + 0.15 * np.sin(2 * np.pi * 0.5 * t))
    place(out, drone, NIGHT)
    tb = NIGHT + 0.6
    period = 0.85
    while tb < DUR - 0.2:
        for off, g in ((0, 0.5), (0.18, 0.32)):
            place(out, sine_sweep(90, 40, 0.2, 0.5) * env(0.2, 0.002, 16) * g, tb + off)
        tb += period
        period = max(0.42, period * 0.96)
    # poll section: pulsing ticks
    tk = o2n(24.2)
    while tk < DUR:
        place(out, sq(1760, tt(0.03), 0.5) * env(0.03, 0.001, 90) * 0.05, tk)
        tk += 0.25
    return out

WARP = json.load(open('out/warp.json'))

def o2n(t):
    """scene time -> final time (inverse of the warp anchors)"""
    A = WARP['anchors']
    for (n0, o0), (n1, o1) in zip(A, A[1:]):
        if t <= o1:
            return n0 + (n1 - n0) * min(1, max(0, (t - o0) / (o1 - o0)))
    return t

def main():
    cues = [dict(c, t=o2n(c['t'])) for c in json.load(open('out/sfx.json'))]
    sfx = np.zeros(N)
    for c in cues:
        fn, g = SFX[c['type']]
        if c['type'] not in _cache or c['type'] in ('whoosh', 'whoosh_small', 'swish', 'break_wood', 'break_stone', 'punch', 'ignite', 'bang', 'ignite_small'):
            _cache[c['type']] = np.asarray(fn(), dtype=np.float64)
        place(sfx, _cache[c['type']], c['t'], g * c.get('v', 1))
    # furnace crackle bed from ignite on
    cr = np.zeros(N)
    for k in range(int((DUR - o2n(15.35)) * 18)):
        tk = o2n(15.35) + k / 18 + rng.uniform(0, 0.05)
        place(cr, noise(0.02) * env(0.02, 0.001, 120) * rng.uniform(0.02, 0.08), tk)
    sfx += cr

    # narration
    starts = WARP['starts']
    voice = np.zeros(N)
    for i, s in enumerate(starts, 1):
        v = read_wav(f'voice/t{i}.wav')
        v = v / (np.abs(v).max() + 1e-9) * 0.92
        place(voice, v, s)
    # light "radio" presence: slight saturation for punch
    voice = np.tanh(voice * 1.3) / np.tanh(1.3)

    mus = music()
    # duck music under voice
    venv = np.abs(voice)
    win = int(0.15 * SR)
    venv = np.convolve(venv, np.ones(win) / win, mode='same')
    duck = 1 - 0.6 * np.clip(venv * 8, 0, 1)
    sfx_duck = 1 - 0.45 * np.clip(venv * 8, 0, 1)
    mix = mus * duck * 0.9 + sfx * 0.55 * sfx_duck + voice * 1.05
    mix = np.tanh(mix * 1.1) * 0.92
    # fade edges
    f = int(0.02 * SR)
    mix[:f] *= np.linspace(0, 1, f)
    mix[-int(0.3 * SR):] *= np.linspace(1, 0, int(0.3 * SR))
    pcm = (np.clip(mix, -1, 1) * 32767).astype(np.int16)
    with wave.open('out/audio.wav', 'w') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes(pcm.tobytes())
    print('peak', np.abs(mix).max(), 'rms', np.sqrt((mix ** 2).mean()))

if __name__ == '__main__':
    main()
