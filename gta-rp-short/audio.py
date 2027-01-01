"""Soundtrack for one episode (python audio.py ep2): epN/out/audio.wav from epN/out/cues.json and epN/voice/t*.wav.
All effects are synthesised here and the music is an original loop, so nothing needs a licence."""
import json, wave, re, sys
import numpy as np
from scipy.signal import butter, sosfilt
SR = 44100; EP = sys.argv[1] if len(sys.argv) > 1 else 'ep1'
J = json.load(open(f'{EP}/out/cues.json')); DUR = J['dur']; N = int(DUR * SR); R = np.random.default_rng(5)
tt = lambda d: np.arange(int(d * SR)) / SR
def flt(x, lo=None, hi=None):
    return sosfilt(butter(2, [lo, hi] if lo and hi else (hi or lo), 'band' if lo and hi else ('low' if hi else 'high'), fs=SR, output='sos'), x)
nz = lambda d: R.standard_normal(int(d * SR)) * .5
sw = lambda f0, f1, d: np.sin(2 * np.pi * np.cumsum(np.geomspace(f0, f1, int(d * SR))) / SR)
def put(b, x, t, g=1.):
    i = max(0, int(t * SR)); j = min(len(b), i + len(x))
    if j > i: b[i:j] += x[:j - i] * g
def engine(d=1.9, far=False):
    t = tt(d); f = (55 + 45 * np.minimum(1, t / d)) if far else 82 + 14 * np.sin(t * 2.1) + 6 * np.sin(t * 5.3); ph = np.cumsum(f) / SR
    x = flt((ph % 1 - .5) + .6 * ((ph * 1.5) % 1 - .5) + nz(d)[:len(t)] * .25, 60, 900)
    return x * (np.minimum(1, (t / d) ** 2 + .05) if far else np.minimum(1, t / .2) * np.minimum(1, (d - t) / .25)) * .55
def screech(d=.6): t = tt(d); return (flt(nz(d), 1400, 3800) * .8 + np.sin(2 * np.pi * np.cumsum(1500 - 500 * t / d + 60 * np.sin(t * 170)) / SR) * .25) * np.sin(np.pi * np.minimum(1, t / d * 1.02)) ** .5 * .55
def crash(d=.9): t = tt(d); return flt(nz(d), 100, 5000) * np.exp(-t * 7) * 1.5 + sw(150, 38, d) * np.exp(-t * 7) * 1.2 + sum(np.sin(2 * np.pi * f * t) for f in (1730, 2410, 3190)) * np.exp(-t * 11) * .1
def boing(d=.7): t = tt(d); return np.sin(2 * np.pi * np.cumsum(260 + 260 * t / d + 70 * np.sin(t * 60)) / SR) * np.exp(-t * 4) * .45
def thud(d=.4): t = tt(d); return sw(130, 40, d) * np.exp(-t * 11) + flt(nz(d), 80, 700) * np.exp(-t * 18)
def birdies(d=1.0):
    o = np.zeros(int(d * SR))
    for k in range(5): q = tt(.1); put(o, np.sin(2 * np.pi * np.cumsum(2400 + 900 * np.sin(np.pi * q / .1)) / SR) * np.sin(np.pi * q / .1) * .22, k * .19)
    return o
def sparkle(d=1.1):
    o = np.zeros(int(d * SR))
    for k, n in enumerate((0, 4, 7, 12, 16)): q = tt(.6); put(o, np.sin(2 * np.pi * 1046.5 * 2 ** (n / 12) * q) * np.exp(-q * 7) * .22, k * .06)
    return o
def coin(d=.5): t = tt(d); return np.where(t < .08, np.sin(2 * np.pi * 988 * t), np.sin(2 * np.pi * 740 * t)) * np.exp(-t * 7) * .35
def whoosh(d=.45): t = tt(d); return flt(nz(d), 400, 4500) * np.sin(np.pi * t / d) ** 2 * .7
def stamp(d=.3): t = tt(d); return sw(210, 60, d) * np.exp(-t * 15) + flt(nz(d), 800, 5000) * np.exp(-t * 50) * .6
def popp(d=.12): t = tt(d); return sw(380, 950, d) * np.exp(-t * 22) * .6
def splat(d=.35): t = tt(d); return flt(nz(d), 200, 1600) * np.exp(-t * 14) * (.6 + .4 * np.sin(t * 190))
def siren(d=2.6): t = tt(d); x = np.sin(2 * np.pi * np.cumsum(820 + 330 * np.sin(2 * np.pi * 1.6 * t)) / SR); return flt(np.tanh(x * 2), 400, 3200) * np.minimum(1, t / .6) * np.minimum(1, (d - t) / .8) * .24
def scratch(d=.5): t = tt(d); return flt(nz(d), 500, 4000) * (.5 + .5 * np.sin(2 * np.pi * np.cumsum(26 - 34 * t) / SR)) * np.exp(-t * 4) * 1.1
def sneeze(d=.5): t = tt(d); return flt(nz(d), 700, 6000) * np.exp(-((t - .12) / .07) ** 2) * 1.6 + sw(520, 180, d) * np.exp(-((t - .1) / .06) ** 2) * .7
def cuffs(d=.4):
    o = np.zeros(int(d * SR))
    for k in range(5): q = tt(.05); put(o, (np.sin(2 * np.pi * 3100 * q) + np.sin(2 * np.pi * 4700 * q)) * np.exp(-q * 90) * .35, k * .06)
    return o
def dial(d=1.0): t = tt(d); return np.sin(2 * np.pi * 425 * t) * np.minimum(1, t / .02) * np.minimum(1, (d - t) / .02) * .25
def choir(d=3): t = tt(d); return sum(np.sin(2 * np.pi * f * t + 3 * np.sin(t * 5 + i)) for i, f in enumerate((261.6, 329.6, 392, 523.3, 659.3))) * np.minimum(1, t / .5) * np.minimum(1, (d - t) / .9) * .07
def riser(d=.7): t = tt(d); return (flt(nz(d), 900, 9000) * .5 + sw(220, 1500, d) * .25) * (t / d) ** 2
def impact(d=.9): t = tt(d); return sw(120, 32, d) * np.exp(-t * 5) * 1.3 + flt(nz(d), 300, 8000) * np.exp(-t * 9) * .5 + sum(np.sin(2 * np.pi * f * t) for f in (1046, 1318, 1568)) * np.exp(-t * 6) * .07
FX = dict(riser=riser, impact=impact, dial=dial, choir=choir, scratch=scratch, sneeze=sneeze, cuffs=cuffs, engine_far=lambda d=1.9: engine(d, True), engine=engine, siren=siren, screech=screech, crash=crash, boing=boing, thud=thud, birdies=birdies, sparkle=sparkle, coin=coin, whoosh=whoosh, stamp=stamp, pop=popp, splat=splat)
sfx = np.zeros(N)
for c in J['cues']:
    fn = FX[c['k']]; g = {'engine': .4, 'engine_far': .6, 'crash': .75}.get(c['k'], .7) * c.get('g', 1); put(sfx, fn(c['d']) if 'd' in c else fn(), c['t'], g)
# music: a funky 116 bpm loop (drums, bass, plucks); it drops out at the crash and thins under the final question
m2f = lambda m: 440 * 2 ** ((m - 69) / 12)
def kick(): t = tt(.28); return sw(140, 45, .28) * np.exp(-t * 13)
def snare(): t = tt(.2); return flt(nz(.2), 900, 7000) * np.exp(-t * 20) * .8 + np.sin(2 * np.pi * 190 * t) * np.exp(-t * 28) * .4
def hat(): t = tt(.05); return flt(nz(.05), 7000) * np.exp(-t * 90) * .4
def bass(m, d): t = tt(d); p = m2f(m) * t; return flt((p % 1 - .5) + .5 * np.sin(2 * np.pi * p), None, 520) * np.exp(-t * 4) * np.minimum(1, (d - t) / .02) * .9
def pluck(m, d=.35): t = tt(d); return flt(np.sign(np.sin(2 * np.pi * m2f(m) * t)) * .3, None, 2600) * np.exp(-t * 11)
mus = np.zeros(N); st = 60 / 116 / 4; M = J['music']; hit = M['hit']; mute = M['mute'] if not M['mute'] or isinstance(M['mute'][0], list) else [M['mute']]; tense = M.get('tense', []); long = 'tense' in M; stop = M.get('stop', DUR - 6)
ROOT = [33, 33, 29, 31]; CH = [[57, 60, 64], [57, 60, 64], [53, 57, 60], [55, 59, 62]]
ROOT2 = [29, 31, 33, 28]; CH2 = [[53, 57, 60], [55, 59, 62], [57, 60, 64], [52, 56, 59]]  # second half of every 16 bars in the long episodes
LEAD = [76, None, 74, 72, None, 69, 72, None, 74, None, 76, 79, None, 76, 74, None]
start = M['start']
for k in range(int((DUR - start) / st)):
    t, s, bar = start + k * st, k % 16, k // 16; quiet = t > stop
    if any(a < t < b for a, b in mute): continue  # the music stops for a joke or a frozen frame
    if any(a < t < b for a, b in tense):  # suspense: heartbeat, low drone, ticking
        if s in (0, 3): put(mus, kick(), t, .8)
        if s == 0: put(mus, bass(28 + (bar % 2), st * 15), t, .6)
        if s % 4 == 2: put(mus, pluck([64, 65, 64, 68][bar % 4] + 12, .5), t, .2)
        if s % 2 == 0: put(mus, hat(), t, .3)
        continue
    B2 = long and bar % 16 >= 8; ROOT_, CH_ = (ROOT2, CH2) if B2 else (ROOT, CH)
    if long and bar % 8 in (4, 5, 6) and s % 2 == 0 and LEAD[(s // 2 + 8 * (bar % 2)) % 16] and not quiet: put(mus, pluck(LEAD[(s // 2 + 8 * (bar % 2)) % 16], .4), t, .22)
    if long and bar % 8 == 7 and s >= 12 and not quiet: put(mus, snare(), t, .3 + .07 * (s - 12))
    if s in (0, 6, 10): put(mus, kick(), t, .9 if not quiet else .5)
    if s in (4, 12) and not quiet: put(mus, snare(), t, .55)
    if s % 2 == 0: put(mus, hat(), t, .5)
    if s in (0, 3, 6, 10, 13): put(mus, bass(ROOT_[bar % 4] + (12 if s == 13 else 0), st * 2.2), t, .55)
    if s in (2, 5, 8, 11, 14) and not quiet:
        for n in CH_[bar % 4]: put(mus, pluck(n + 12), t, .16)
for k in range(8 if hit else 0): put(mus, hat(), .1 + k * (hit - .2) / 8, .6)
import subprocess
voice = np.zeros(N); L = json.loads(re.search(r'LINES = (\[.*?\]);', open(f'{EP}/lines.js', encoding='utf-8').read(), re.S)[1])
for i, l in enumerate(L, 1):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', f'{EP}/voice/t{i}.wav', '-af', 'highpass=f=80,equalizer=f=3200:t=q:w=1.2:g=3,acompressor=threshold=-18dB:ratio=3:attack=5:release=80:makeup=2', '-ar', str(SR), '-ac', '1', '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    v = np.frombuffer(raw, np.float32).astype(float); put(voice, v / abs(v).max() * .85, l['a'])
e = np.clip(np.convolve(abs(voice), np.ones(6000) / 6000, 'same') * 8, 0, 1)
mix = np.tanh(voice * 1.1 + sfx * (1 - .5 * e) * .75 + mus * (1 - .55 * e) * .42); f = int(.25 * SR); mix[-f:] *= np.linspace(1, 0, f)
with wave.open(f'{EP}/out/audio.wav', 'w') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(mix, -1, 1) * 32000).astype(np.int16).tobytes())
print('ok', DUR)
