"""python3 audio.py ep1: music + effects + voice -> ep1/out/audio.wav. All music and effects are synthesized here (no samples)."""
import sys, json, wave
import numpy as np
from scipy.signal import butter, sosfilt, fftconvolve
EP = sys.argv[1]; SR = 44100; J = json.load(open(f'{EP}/out/warp.json')); DUR = J['dur']; N = int(SR * DUR); L = J['lines']; R = np.random.default_rng(5)
tt = lambda d: np.arange(int(d * SR)) / SR
nz = lambda d: R.uniform(-1, 1, int(d * SR))
flt = lambda x, f, k: sosfilt(butter(2, f, k, fs=SR, output='sos'), x)
lp, hp, bp = (lambda x, f: flt(x, f, 'low')), (lambda x, f: flt(x, f, 'high')), (lambda x, a, b: flt(x, [a, b], 'band'))
swp = lambda f: np.sin(2 * np.pi * np.cumsum(f) / SR)
def put(b, s, t, g=1.0):
    i = int(t * SR)
    if i < 0 or i >= len(b): return
    j = min(len(b), i + len(s)); b[i:j] += s[:j - i] * g
m2f = lambda m: 440 * 2 ** ((m - 69) / 12)
def bell(f, d=0.7, k=6): t = tt(d); return (np.sin(2*np.pi*f*t) + .5*np.sin(2*np.pi*f*2.76*t)*np.exp(-t*8) + .25*np.sin(2*np.pi*f*5.4*t)*np.exp(-t*14)) * np.exp(-t*k) * np.minimum(1, t/.002) * .4
def step(): t = tt(.14); return bp(nz(.14), 150, 1500) * np.exp(-t*38) * 1.3 + swp(np.linspace(130, 60, len(t))) * np.exp(-t*34) * .5
def chain():
    o = np.zeros(int(1.6*SR))
    for i in range(20): put(o, bp(nz(.02), 2500, 7000) * np.exp(-tt(.02)*220), i*.078, .5 + .2*(i % 2))
    return o
def bbell(): o = np.zeros(int(1.1*SR)); [put(o, bell(2350, .8, 5), x, .55) for x in (0, .13)]; return o
def swish(): t = tt(.32); return bp(nz(.32), 700, 5000) * np.sin(np.pi*t/.32)**3 * 1.3
def whoosh(): t = tt(.45); return bp(nz(.45), 200, 2200) * np.sin(np.pi*t/.45)**3 * 2
def pop(): t = tt(.12); return swp(380 + 700*(t/.12)) * np.exp(-t*26) * .8
def tap(): t = tt(.07); return swp(np.linspace(1500, 700, len(t))) * np.exp(-t*70) * .8 + hp(nz(.07), 3000) * np.exp(-t*160) * .3
def key(): t = tt(.04); return bp(nz(.04), 1200, 6000) * np.exp(-t*130) * .9
def ding(): o = np.zeros(int(1.4*SR)); [put(o, bell(m2f(n), 1.2, 4), i*.09, .7) for i, n in enumerate((76, 83, 88))]; return o
def cash(): o = np.zeros(int(1*SR)); put(o, bp(nz(.05), 1000, 8000)*np.exp(-tt(.05)*60), 0); [put(o, bell(m2f(n), .8, 6), .07 + i*.05, .6) for i, n in enumerate((93, 98))]; return o
def fail(): o = np.zeros(int(1*SR)); [put(o, lp(np.sign(np.sin(2*np.pi*m2f(n)*tt(.24)))*np.exp(-tt(.24)*5), 1500), i*.17, .4) for i, n in enumerate((58, 55, 51))]; return o
def rewind(): t = tt(.55); return (bp(nz(.55), 600, 6000) * (.5 + .5*np.sign(np.sin(2*np.pi*34*t))) * .6 + swp(300 + 1700*(t/.55)**2)*.18) * np.sin(np.pi*t/.55)
def spawn(): t = tt(.7); return (swp(300 + 900*t/.7)*.3 + swp(450 + 1350*t/.7)*.2) * np.exp(-t*3.5) * np.minimum(1, t/.02)
def thud(): t = tt(.35); return swp(60 + 110*np.exp(-t*25)) * np.exp(-t*12) * 1.1 + lp(nz(.35), 900) * np.exp(-t*30) * .6
def bonk(): t = tt(.35); return (np.sin(2*np.pi*620*t) + .6*np.sin(2*np.pi*985*t)) * np.exp(-t*24) * .7 + bp(nz(.35), 500, 3000)*np.exp(-t*60)*.6
def skid(): t = tt(.65); return (bp(nz(.65), 900, 2600)*.9 + swp(1050 + 160*np.sin(t*60) - 350*t)*.16) * np.minimum(1, t/.03) * np.exp(-t*3.5)
def riser(): t = tt(1.3); k = t/1.3; return (bp(nz(1.3), 400, 7000)*k**2.5*.8 + swp(200 + 1300*k**2)*k**2*.25)
def impact(): t = tt(2.2); return swp(38 + 120*np.exp(-t*16)) * np.exp(-t*2.4) * 1.3 + lp(nz(2.2), 3500) * np.exp(-t*7) * .6
def shimmer(): o = np.zeros(int(2.4*SR)); [put(o, bell(m2f(n), 1.6, 3), i*.07, .28) for i, n in enumerate((74, 78, 81, 86, 90, 93, 98))]; return o
def crickets():
    d = 4.5; o = np.zeros(int(d*SR))
    for i in range(12): put(o, np.sin(2*np.pi*4300*tt(.18))*(.5+.5*np.sin(2*np.pi*46*tt(.18)))*np.sin(np.pi*tt(.18)/.18), i*.37, .16)
    return o
def scratch(): t = tt(.38); return bp(nz(.38), 500, 4500)*np.abs(np.sin(2*np.pi*4.5*t))*np.exp(-t*3)*1.4 + swp(500 + 900*np.sin(2*np.pi*4.5*t))*np.exp(-t*6)*.2
def paper(): t = tt(.4); return hp(nz(.4), 2500)*np.abs(np.sin(2*np.pi*7*t))*np.exp(-t*6)*.8
def sting(): t = tt(2.6); return sum(np.sin(2*np.pi*m2f(n)*t*(1+.0015*np.sin(t*30))) for n in (38, 44, 50, 51, 56))*np.exp(-t*1.7)*np.minimum(1, t/.01)*.24 + impact()[:len(t)].sum()*0 + np.pad(impact(), (0, len(t)-len(impact())))*.6
def engine(): d = 2.4; t = tt(d); f = 46 + 26*np.sin(np.pi*t/d); ph = np.cumsum(f)/SR; return lp((2*(ph % 1)-1)*.6 + (2*((ph*1.5) % 1)-1)*.4 + nz(d)*.2, 520)*np.sin(np.pi*t/d)**1.2*1.1
def horn(): t = tt(.7); return lp(np.sign(np.sin(2*np.pi*415*t)) + np.sign(np.sin(2*np.pi*523*t)), 2200)*.25*np.minimum(1, t/.02)*np.minimum(1, (.7-t)/.08)
FX = {k: v for k, v in dict(step=step, chain=chain, bell=bbell, swish=swish, whoosh=whoosh, pop=pop, tap=tap, key=key, ding=ding, cash=cash, fail=fail, rewind=rewind, spawn=spawn, thud=thud, bonk=bonk, skid=skid, riser=riser, impact=impact, shimmer=shimmer, crickets=crickets, scratch=scratch, paper=paper, sting=sting, engine=engine, horn=horn).items()}

# ---------- music: 92 bpm, the grid is anchored to the reveal so the beat opens on it ----------
wd = lambda i, k: L[i]['w'][k][1]
OGO, DEAD, NOTE, END = wd(8, 6), L[4]['s'], L[13]['s'] - .1, L[14]['s'] - .1; B = 60 / 92
def kick(): t = tt(.4); return swp(44 + 120*np.exp(-t*30))*np.exp(-t*8)*1.1
def snare(): t = tt(.25); return bp(nz(.25), 900, 7000)*np.exp(-t*18)*.8 + np.sin(2*np.pi*190*t)*np.exp(-t*26)*.5
def hat(o=0): d = .22 if o else .06; t = tt(d); return hp(nz(d), 7500)*np.exp(-t*(16 if o else 65))*.4
def b808(m, d): t = tt(d); return np.tanh(swp(m2f(m)*(1+.5*np.exp(-t*40)))*1.7)*np.minimum(1, (d-t)/.05)*np.exp(-t*1.1)*.6
def keys(ms, d): t = tt(d); return sum((np.sin(2*np.pi*m2f(m)*t) + .35*np.sin(4*np.pi*m2f(m)*t)*np.exp(-t*3) + .12*np.sin(2*np.pi*m2f(m)*7*t)*np.exp(-t*20)) for m in ms)*np.exp(-t*1.1)*np.minimum(1, t/.008)*np.minimum(1, (d-t)/.05)*(1+.12*np.sin(2*np.pi*4.5*t))*.13
def cow(m): t = tt(.28); f = m2f(m); return lp(np.sign(np.sin(2*np.pi*f*t)) + np.sign(np.sin(2*np.pi*f*1.48*t)), 3200)*np.exp(-t*13)*.16
drums, tone = np.zeros(N + SR*4), np.zeros(N + SR*4)
CH = [(50, [62, 65, 69, 72]), (46, [58, 62, 65, 69]), (41, [57, 60, 65, 67]), (48, [58, 60, 64, 67])]   # Dm7 Bbmaj7 F9 C7
MEL = [74, None, 77, 74, None, 72, 69, None, 74, 77, None, 81, 79, None, 77, 72]
n0 = -int(OGO / (4*B)) - 1
for bar in range(n0, int((DUR - OGO)/(4*B)) + 1):
    t0 = OGO + bar*4*B; root, ch = CH[bar % 4]
    for s in range(16):
        t = t0 + s*B/4 + (.018 if s % 2 else 0)
        if t < -.01 or t > END + 0: continue
        chase, talk, full, dark = t < DEAD, DEAD <= t < OGO - .02, OGO - .02 <= t < NOTE, t >= NOTE
        if chase:
            if s in (0, 3, 6, 10, 13): put(drums, kick(), t, .75)
            if s in (4, 12): put(drums, snare(), t, .6)
            if s % 2 == 0 or s in (11, 15): put(drums, hat(s == 14), t, .5)
            if s in (0, 6, 10): put(tone, b808(root - 12, B*.9), t, .8)
            put(tone, cow([74, 74, 77, 74, 81, 79, 77, 72][s // 2]), t, .8) if s % 2 == 0 else None
        elif talk:
            if s in (0, 10): put(drums, kick(), t, .5)
            if s in (4, 12): put(drums, snare(), t, .22)
            if s % 4 == 2: put(drums, hat(), t, .35)
            if s == 0: put(tone, keys(ch, 4*B), t, .55); put(tone, b808(root - 12, B*1.5), t, .5)
        elif full:
            if s in (0, 6, 10): put(drums, kick(), t, .9)
            if s in (4, 12): put(drums, snare(), t, .7)
            put(drums, hat(s == 14), t, .3 + .2*(s % 2 == 0))
            if s in (0, 10): put(tone, b808(root - 12, B*1.4), t, .95)
            if s in (0, 7): put(tone, keys([x + 12*(s > 0) for x in ch], 2.2*B), t, 1.0)
            if MEL[s] and bar % 2 == 0: put(tone, bell(m2f(MEL[s]), 1.2, 4), t, .22)
t = tt(DUR - NOTE + 1); dr = lp(sum(2*((m2f(m)*t*(1 + .001*i)) % 1) - 1 for i, m in enumerate((26, 38, 38.1, 45))), 260)*np.minimum(1, t/1.2)*.32; put(tone, dr, NOTE)
hb = NOTE + 1.0
while hb < DUR - .4: put(drums, kick(), hb, .7); put(drums, kick(), hb + .22, .45); hb += 1.0
mus = (drums*.8 + tone)[:N]
i, a, b = np.arange(N)/SR, 0, 0
muf = lp(mus, 1100); k = np.clip((i - OGO + .02)/.02, 0, 1)*1.0; c = np.where(i < DEAD, .55, 0); mus = mus*np.maximum(k, c) + muf*(1 - np.maximum(k, c))   # muffled before the redux, open after
ir = nz(1.6)*np.exp(-tt(1.6)*4.2); ir = hp(lp(ir, 5000), 300); wet = lambda x, g: x + fftconvolve(x, ir)[:len(x)]*g
mus[(i > OGO - .22) & (i < OGO - .01)] *= .05
sfx = np.zeros(N)
for q in json.load(open(f'{EP}/out/sfx.json')): put(sfx, FX[q['type']](), q['t'], q['v'])
v = np.zeros(N)
for n, l in enumerate(L):
    with wave.open(f'{EP}/voice/l{n}.wav') as f: x = np.frombuffer(f.readframes(f.getnframes()), np.int16)/32768
    a = np.abs(x) > .02; put(v, x*(.16/np.sqrt((x[a]**2).mean())), l['s'])
v = np.tanh(v*1.15); v = wet(v, .0035)
e = np.convolve(np.abs(v), np.ones(6615)/6615, 'same'); d = np.clip(e*14, 0, 1)
mix = wet(mus, .006)*(1 - .62*d)*.42 + wet(sfx, .004)*(1 - .4*d)*.36 + v*1.15
mix[:400] *= np.linspace(0, 1, 400); mix[-int(.35*SR):] *= np.linspace(1, 0, int(.35*SR)); mix = np.tanh(mix*1.05)*.95
with wave.open(f'{EP}/out/audio.wav', 'w') as f: f.setnchannels(1); f.setsampwidth(2); f.setframerate(SR); f.writeframes((mix*32767).astype(np.int16).tobytes())
rms = lambda x: 20*np.log10(np.sqrt((x**2).mean()) + 1e-9); q = d > .5
print('peak %.2f; during speech: voice %.1f dB, music %.1f dB, sfx %.1f dB' % (np.abs(mix).max(), rms(v[q]*1.15), rms((mus*(1-.62*d)*.34)[q]), rms((sfx*(1-.4*d)*.36)[q])))
