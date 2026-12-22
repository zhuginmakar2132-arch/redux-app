"""Day 5 soundtrack: day5/out/audio.wav from day5/out/sfx.json (final time), day5/out/warp.json and day5/voice/t*.wav.
The day 4 sounds and the original calm piano are reused; fishing, oars, rain and thunder are added here.
Run from the minecraft-short folder. Music is an original calm piano piece written here (no existing melody is used);
voice gets the processing chain chosen for this episode (presence EQ, light room echo)."""
import json, subprocess, wave
import numpy as np
from scipy.signal import fftconvolve, lfilter
import audio as A
import audio2 as B
from audio import SR, place, tt, env, lowpass, noise, sine_sweep

W = json.load(open('day5/out/warp.json'))
DUR = W['dur']
N = int(SR * DUR)
R = np.random.default_rng(55)

def bandpass(x, lo, hi):
    return lowpass(x, hi) - lowpass(x, lo)

# ---------- new sounds ----------
def s_cave_wind():
    d = 7.5; t = tt(d)
    w = bandpass(noise(d), 120, 700) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.23 * t + 1)) * np.minimum(1, t / 1.5) * np.minimum(1, (d - t) / 1.5)
    return w * 0.9 + np.sin(2 * np.pi * 55 * t) * 0.05 * np.minimum(1, t / 2) * np.minimum(1, (d - t) / 1.5)

def s_step():
    d = 0.12; t = tt(d)
    return lowpass(noise(d), 1400) * np.exp(-t * 45) * 0.8 + np.sin(2 * np.pi * 90 * t) * np.exp(-t * 40) * 0.3

def chirp(f0, f1, d):
    t = tt(d); f = f0 + (f1 - f0) * np.sin(np.pi * t / d)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t / d) ** 2

def s_birds():
    d = 3.0; out = np.zeros(int(d * SR))
    for i in range(7):
        f = R.uniform(2600, 4200); k = R.uniform(0, 2.4)
        for j in range(R.integers(1, 4)):
            place(out, chirp(f, f * R.uniform(1.1, 1.4), R.uniform(0.05, 0.11)) * R.uniform(0.15, 0.3), k + j * 0.13)
    return out

def s_water_lap():
    d = 3.0; t = tt(d)
    return lowpass(noise(d), 900) * (0.5 + 0.5 * np.sin(2 * np.pi * 0.8 * t) ** 2) * np.sin(np.pi * t / d) * 0.5

def s_chime():
    d = 2.5; out = np.zeros(int(d * SR))
    for i, n in enumerate([0, 7, 12, 16]):
        f = 587.33 * 2 ** (n / 12)
        place(out, (np.sin(2 * np.pi * f * tt(2.0)) + 0.25 * np.sin(2 * np.pi * f * 3 * tt(2.0))) * env(2.0, 0.004, 2.5) * 0.22, i * 0.09)
    return out

def s_chop():  # axe into wood
    d = 0.35; t = tt(d)
    return (sine_sweep(320, 140, d, 0.6) * np.exp(-t * 22) * 0.9 + bandpass(noise(d), 400, 3200) * np.exp(-t * 35) * 0.9)

def s_break_wood():
    d = 0.6; t = tt(d)
    return bandpass(noise(d), 200, 2600) * np.exp(-t * 9) * 1.0 + sine_sweep(180, 70, d, 0.5) * np.exp(-t * 10) * 0.6

def s_leaves():
    d = 1.2; t = tt(d)
    return bandpass(noise(d), 1500, 7000) * (0.5 + 0.5 * np.abs(np.sin(2 * np.pi * 9 * t))) * np.exp(-t * 3) * 0.5

def s_place():  # block placed: short woody knock
    d = 0.16; t = tt(d); f = R.uniform(150, 210)
    return np.sin(2 * np.pi * f * t) * np.exp(-t * 32) * 0.8 + bandpass(noise(d), 300, 2500) * np.exp(-t * 60) * 0.6

def s_glass():
    d = 0.8; t = tt(d)
    return sum(np.sin(2 * np.pi * f * t) * g for f, g in [(2100, 0.3), (3300, 0.2), (4700, 0.12)]) * np.exp(-t * 7) + noise(d) * np.exp(-t * 80) * 0.2

def s_hoe():
    d = 0.22; t = tt(d)
    return bandpass(noise(d), 300, 2000) * np.exp(-t * 20) * 0.8 + np.sin(2 * np.pi * 110 * t) * np.exp(-t * 30) * 0.4

def s_splash2():
    d = 1.0; t = tt(d)
    bl = np.zeros(len(t)); place(bl, chirp(500, 1100, 0.12) * 0.5, 0.05); place(bl, chirp(700, 1500, 0.1) * 0.4, 0.22)
    return bandpass(noise(d), 500, 5000) * np.exp(-t * 5) * 0.6 + bl

def s_seed():
    d = 0.1; t = tt(d)
    return bandpass(noise(d), 1500, 6000) * np.exp(-t * 50) * 0.6

def s_grow():  # soft rising shimmer for the timelapse
    d = 2.8; t = tt(d); out = np.zeros(len(t))
    for i in range(12):
        f = 880 * 2 ** ([0, 2, 4, 7, 9][i % 5] / 12 + (i // 5))
        place(out, np.sin(2 * np.pi * f * tt(0.6)) * env(0.6, 0.01, 6) * 0.12, i * 0.2)
    return out

def s_dig():
    d = 0.18; t = tt(d)
    return bandpass(noise(d), 200, 1500) * np.exp(-t * 18) * 0.7

def s_oink():
    d = 0.45; t = tt(d)
    f = 150 + 70 * np.sin(np.pi * t / d)
    ph = 2 * np.pi * np.cumsum(f) / SR
    sig = (np.sign(np.sin(ph)) * 0.4 + np.sin(ph * 2) * 0.3) * (0.6 + 0.4 * np.sin(2 * np.pi * 34 * t))
    return lowpass(sig, 1500) * np.sin(np.pi * t / d) ** 0.7 * 0.8

def s_gate():
    d = 0.4; t = tt(d)
    return np.sin(2 * np.pi * 200 * t) * np.exp(-t * 25) * 0.7 + bandpass(noise(d), 600, 3000) * np.exp(-t * 40) * 0.5

def s_lamp_on():
    d = 1.4; t = tt(d)
    return sine_sweep(300, 900, d, 0.5) * np.exp(-t * 2.5) * 0.12 + np.sin(2 * np.pi * 1320 * t) * env(d, 0.02, 3) * 0.08

def s_crickets():
    d = 15.0; t = tt(d); out = np.zeros(len(t))
    for c, (f, rate, ph) in enumerate([(4300, 2.3, 0), (4700, 2.9, 0.4), (3900, 1.9, 1.1), (5100, 3.3, 0.7)]):
        gate = (np.sin(2 * np.pi * rate * t + ph) > 0.4) * (np.sin(2 * np.pi * 30 * t) > 0)
        out += np.sin(2 * np.pi * f * t) * gate * 0.06
    return lowpass(out, 6000) * np.minimum(1, t / 1.0) * np.minimum(1, (d - t) / 1.0)

def s_fire_crackle():
    d = 15.5; out = lowpass(noise(d), 500) * 0.12
    for i in range(160):
        k = R.uniform(0, d - 0.05); dd = 0.02; tq = tt(dd)
        place(out, bandpass(noise(dd), 1000, 6000) * np.exp(-tq * 200) * R.uniform(0.2, 0.7), k)
    t = tt(d); return out * np.minimum(1, t / 0.8) * np.minimum(1, (d - t) / 0.8)


def s_reel():  # the reel clicking
    d = 0.7; out = np.zeros(int(d * SR))
    for i in range(14):
        k = i * 0.045; dd = 0.012; place(out, bandpass(noise(dd), 2500, 7000) * np.exp(-tt(dd) * 300) * (0.5 + 0.3 * (i % 2)), k)
    return out

def s_plop():  # bobber or small drop into water
    d = 0.35; t = tt(d)
    return np.pad(chirp(420, 1000, 0.09), (0, len(t) - int(0.09 * SR))) * 0.6 + bandpass(noise(d), 600, 3000) * np.exp(-t * 18) * 0.35

def s_flop():  # the fish flapping
    d = 0.6; out = np.zeros(int(d * SR))
    for i in range(4):
        dd = 0.06; place(out, bandpass(noise(dd), 300, 2500) * np.exp(-tt(dd) * 60) * 0.7, i * 0.13)
    return out

def s_oar():  # one stroke: a soft swish and water
    d = 0.9; t = tt(d)
    return bandpass(noise(d), 400, 2400) * np.sin(np.pi * t / d) ** 2 * 0.45 + lowpass(noise(d), 500) * np.exp(-((t - 0.45) / 0.2) ** 2) * 0.35

def s_rain():  # a long summer shower that fades in and out
    d = 9.0; t = tt(d)
    base = bandpass(noise(d), 800, 9000) * 0.35 + lowpass(noise(d), 700) * 0.25
    out = base * np.minimum(1, t / 1.2) * np.minimum(1, (d - t) / 2.0)
    for i in range(260):
        k = R.uniform(0, d - 0.03); dd = 0.015; place(out, bandpass(noise(dd), 2000, 8000) * np.exp(-tt(dd) * 260) * R.uniform(0.1, 0.35) * min(1, k / 1.2) * min(1, (d - k) / 2.0), k)
    return out

def s_thunder():  # distant, soft
    d = 3.5; t = tt(d)
    return lowpass(noise(d), 180) * (np.exp(-t * 1.3) * (0.6 + 0.4 * np.sin(2 * np.pi * 3.1 * t) ** 2)) * np.minimum(1, t / 0.15) * 1.4

SFX = dict(B.SFX)
SFX.update({
    'cave_wind': (s_cave_wind, 0.8), 'step': (s_step, 0.7), 'birds': (s_birds, 0.6), 'water_lap': (s_water_lap, 0.6), 'chime': (s_chime, 0.7),
    'chop': (s_chop, 1.0), 'break_wood': (s_break_wood, 1.0), 'leaves': (s_leaves, 0.9), 'place': (s_place, 0.9), 'glass': (s_glass, 0.6),
    'door': (A.s_door, 0.8), 'hoe': (s_hoe, 0.9), 'splash': (s_splash2, 0.8), 'seed': (s_seed, 0.8), 'grow': (s_grow, 0.8), 'dig': (s_dig, 0.9),
    'oink': (s_oink, 0.9), 'gate': (s_gate, 0.9), 'lamp_on': (s_lamp_on, 0.8), 'crickets': (s_crickets, 0.7), 'fire_crackle': (s_fire_crackle, 0.8),
    'reel': (s_reel, 0.7), 'plop': (s_plop, 0.8), 'flop': (s_flop, 0.8), 'oar': (s_oar, 0.8), 'rain': (s_rain, 0.9), 'thunder': (s_thunder, 0.8),
})

# ---------- original calm piano music ----------
def piano(f, d=3.2, vel=1.0):
    t = tt(d)
    s = np.zeros(len(t))
    for h, g in [(1, 1.0), (2, 0.42), (3, 0.2), (4, 0.11), (5, 0.06), (6, 0.03)]:
        fh = f * h * (1 + 0.0004 * h * h)
        s += np.sin(2 * np.pi * fh * t + h) * g * np.exp(-t * (1.1 + 0.55 * h) * (f / 440) ** 0.3)
    hammer = bandpass(noise(0.03), 800, 5000) * np.exp(-tt(0.03) * 140) * 0.05
    s[:len(hammer)] += hammer
    return s * np.minimum(1, t / 0.004) * vel * 0.5

def pad(f, d, vol):
    t = tt(d)
    s = sum(np.sin(2 * np.pi * f * m * t + m) * g for m, g in [(1, 1), (2.003, 0.3), (0.998, 0.6)])
    return lowpass(s, 900) * np.minimum(1, t / 1.6) * np.minimum(1, (d - t) / 1.6) * vol

def m2f(m): return 440 * 2 ** ((m - 69) / 12)

def calm(out, a, b, vol=1.0, high=0):
    # four chords, four seconds each: Fmaj9, Am7, Cmaj7/G, Gsus2 (MIDI note numbers)
    prog = [(41, [60, 64, 67, 69, 72]), (45, [60, 64, 67, 69, 76]), (43, [59, 64, 67, 71, 74]), (43, [62, 67, 69, 71, 74])]
    # a slow, sparse line written for this video
    line = [[76, None, 79, None, 77, None, None, 74], [76, None, None, 72, 74, None, 76, None], [79, None, 76, None, 74, 72, None, None], [74, None, 71, None, None, 69, 71, None]]
    bar = 4.0; i = 0
    while a + i * bar < b - 0.5:
        t0 = a + i * bar; root, ch = prog[i % 4]
        place(out, piano(m2f(root), 4.2, 0.55) * vol, t0)
        place(out, piano(m2f(root + 12), 4.0, 0.35) * vol, t0 + 0.02)
        arp = [ch[0], ch[2], ch[1], ch[3], ch[2], ch[4]]
        for k, m in enumerate(arp):
            if t0 + k * 0.66 < b: place(out, piano(m2f(m + 12 * high), 2.8, 0.28 + 0.05 * (k % 2)) * vol, t0 + 0.05 + k * 0.66)
        for k, m in enumerate(line[i % 4]):
            if m and t0 + k * 0.5 < b - 0.2: place(out, piano(m2f(m + 12 * high), 3.0, 0.42) * vol, t0 + k * 0.5 + 0.03)
        place(out, pad(m2f(root + 24), min(bar + 1.0, b - t0), 0.035 * vol), t0)
        i += 1

def reverb(x, rt=2.6, mix=0.28):
    n = int(rt * SR); t = np.arange(n) / SR
    ir = R.standard_normal(n) * np.exp(-t * 6.9 / rt); ir = lowpass(ir, 4500); ir[:int(0.012 * SR)] = 0; ir /= np.sqrt((ir ** 2).sum())
    wet = fftconvolve(x, ir)[:len(x)]
    return x * (1 - mix) + wet * mix * 1.6

def music():
    out = np.zeros(N)
    L = [l[0] for l in W['lines']]
    rain0, rainbow0, night0 = L[9] - 0.3, L[10] - 0.5, L[12] - 0.3
    calm(out, 0.3, rain0, 1.0)
    calm(out, rain0, rainbow0, 0.55)
    for k, m in enumerate([72, 76, 79, 84]): place(out, piano(m2f(m), 3.5, 0.32), rainbow0 + 0.2 + k * 0.28)
    calm(out, rainbow0 + 1.4, night0, 0.9)
    calm(out, night0, DUR, 0.8, high=1)
    out = reverb(out)
    f = int(1.2 * SR); out[-f:] *= np.linspace(1, 0, f)
    return out

def process_voice(v):
    """The chain the user picked for this voice: highpass, presence boost, small room echo."""
    tmp_in, tmp_out = 'day5/out/voice_raw.wav', 'day5/out/voice_fx.wav'
    with wave.open(tmp_in, 'w') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(v, -1, 1) * 32767).astype(np.int16).tobytes())
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', tmp_in, '-af',
                    'highpass=f=90,equalizer=f=3200:t=q:w=1.2:g=2.5,equalizer=f=250:t=q:w=1:g=-2,aecho=0.8:0.5:22:0.12', tmp_out], check=True)
    return A.read_wav(tmp_out)[:len(v)]

def main():
    cues = json.load(open('day5/out/sfx.json'))
    sfx = np.zeros(N)
    for c in cues:
        fn, g = SFX[c['type']]
        place(sfx, np.asarray(fn(), dtype=np.float64), c['t'], g * c.get('v', 1))
    voice = np.zeros(N)
    for i, s in enumerate(W['starts'], 1):
        v = A.read_wav(f'day5/voice/t{i}.wav')
        place(voice, v / (np.abs(v).max() + 1e-9) * 0.9, s)
    voice = process_voice(voice)
    voice = np.pad(voice, (0, max(0, N - len(voice))))[:N]
    mus = music()
    venv = np.convolve(np.abs(voice), np.ones(int(0.2 * SR)) / int(0.2 * SR), mode='same')
    duck = 1 - 0.5 * np.clip(venv * 8, 0, 1)
    sduck = 1 - 0.35 * np.clip(venv * 8, 0, 1)
    mix = mus * duck * 0.85 + sfx * 0.5 * sduck + voice * 1.05
    mix = np.tanh(mix * 1.1) * 0.92
    f = int(0.02 * SR); mix[:f] *= np.linspace(0, 1, f)
    mix[-int(0.4 * SR):] *= np.linspace(1, 0, int(0.4 * SR))
    with wave.open('day5/out/audio.wav', 'w') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((np.clip(mix, -1, 1) * 32767).astype(np.int16).tobytes())
    print('peak', np.abs(mix).max(), 'rms', np.sqrt((mix ** 2).mean()))

if __name__ == '__main__':
    main()
