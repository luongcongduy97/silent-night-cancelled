#!/usr/bin/env python3
"""The music of the trailer: "Silent Night, Cancelled", written for this cut and synthesised from nothing (numpy only, no samples, no recordings).
A music box plays a lullaby, a window flies open, and a 180 BPM klezmer-polka band falls through it. Every act has its own gag, on the frame where the picture has it.
Tunes quoted, all in the public domain: Silent Night (Gruber, 1818), Jingle Bells (Pierpont, 1857), Deck the Halls (trad.), O Tannenbaum (trad.), Joy to the World (Mason, 1839), Shchedryk (Leontovych, 1916).
Usage: python3 music.py [--seed 1224] [--out music.wav]"""
import sys, wave
from functools import lru_cache
import numpy as np
arg = lambda k, d: sys.argv[sys.argv.index(k) + 1] if k in sys.argv else d
SR, SEED, OUT = 48000, int(arg('--seed', 1224)), arg('--out', 'music.wav')
R = np.random.default_rng(SEED); BEAT = 1 / 3; BAR = 4 * BEAT; TOTAL = 76.0; N = int((TOTAL + 0.02) * SR); TAU = 2 * np.pi
dry, wet, duck = np.zeros((N + 6 * SR, 2)), np.zeros((N + 6 * SR, 2)), np.ones(N + 6 * SR)
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
T = lambda d: np.arange(int(d * SR)) / SR
def fade(x, a=0.003, r=0.02):
    x = x.copy(); i, j = min(len(x), int(a * SR)), min(len(x), int(r * SR)); x[:i] *= np.linspace(0, 1, i); x[len(x) - j:] *= np.linspace(1, 0, j); return x
def band(x, lo, hi):
    F = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); F *= 1 / (1 + (lo / np.maximum(f, 1)) ** 6) / (1 + (f / hi) ** 6); return np.fft.irfft(F, len(x))
def put(t, x, g=1.0, pan=0.0, send=0.15):
    i = int(round(t * SR)); x = x[:max(0, len(dry) - i)]; a = (pan + 1) * np.pi / 4; s = np.stack([x * np.cos(a), x * np.sin(a)], 1) * g; dry[i:i + len(x)] += s; wet[i:i + len(x)] += s * send
def harm(f, t, amps, det=0.0, vib=0.0, bend=None):   # additive, so nothing aliases
    v = 1 + vib * np.sin(TAU * 5.6 * t + R.random() * 6) * np.minimum(1, t / 0.18); fr = f * (1 + det) * v * (bend if bend is not None else 1); ph = TAU * np.cumsum(fr) / SR; y = np.zeros(len(t))
    for k, a in enumerate(amps, 1):
        if k * f > 15000: break
        y += (a if np.ndim(a) else a) * np.sin(k * ph + k * 0.7)
    return y

# ---- the band ----
@lru_cache(None)
def box(m, d=2.2):      # music box
    t = T(d); f = hz(m); return fade(sum(a * np.sin(TAU * f * r * t) * np.exp(-t * q) for r, a, q in [(1, 1, 2.2), (2.0, .22, 3.4), (3.01, .3, 5), (5.42, .16, 11), (8.9, .07, 24)] if f * r < 16000) + 0.05 * band(R.standard_normal(len(t)), 3000, 9000) * np.exp(-t * 160), 0.001, 0.2) * .5
@lru_cache(None)
def glock(m, d=1.0):
    t = T(d); f = hz(m); return fade(sum(a * np.sin(TAU * f * r * t) * np.exp(-t * q) for r, a, q in [(1, 1, 5), (2.76, .5, 9), (5.4, .25, 18)] if f * r < 17000), 0.001, 0.1) * .5
@lru_cache(None)
def xylo(m, d=.35):
    t = T(d); f = hz(m); return fade(sum(a * np.sin(TAU * f * r * t) * np.exp(-t * q) for r, a, q in [(1, 1, 16), (3.0, .5, 30), (6.2, .2, 50)] if f * r < 17000), 0.001, 0.05) * .6
@lru_cache(None)
def honky(m, d):        # a piano nobody has tuned since 1999
    t = T(d + .25); f = hz(m); y = 0
    for c in (-9, 7): y = y + sum(np.sin(TAU * f * 2 ** (c / 1200) * k * np.sqrt(1 + .0004 * k * k) * t) * np.exp(-t * (2.5 + 1.1 * k)) / k ** 1.15 for k in range(1, 14) if f * k < 14000)
    return fade(y, 0.002, .12) * .3
@lru_cache(None)
def clar(m, d, scoop=0):  # klezmer clarinet: odd harmonics and a slide into the note
    t = T(d); b = 2 ** (-(scoop / 12) * np.exp(-t * 26)); y = harm(hz(m), t, [1, .06, .62, .08, .34, .07, .2, .04, .12, .03, .07], vib=.006, bend=b); return fade(np.tanh(y * 1.3), 0.012, .035) * .42
@lru_cache(None)
def reed(m, d):         # accordion, three reeds that disagree
    t = T(d); A = [1 / k ** .9 for k in range(1, 18)]; return fade(sum(harm(hz(m), t, A, det=c / 1731) for c in (-13, 0, 14)), 0.014, .04) * .16
@lru_cache(None)
def brass(m, d, k=1.0):
    t = T(d); e = np.minimum(1, t / .035) * (.72 + .28 * np.exp(-t * 7)); y = 0
    for c in (-6, 0, 5): y = y + harm(hz(m), t, [e ** (1 + .35 * j) / (1 + .42 * j * (1.3 - .5 * k)) for j in range(16)], det=c / 1731, vib=.004, bend=2 ** (-.5 / 12 * np.exp(-t * 34)))
    return fade(np.tanh(y * .42), .006, .05) * .5
@lru_cache(None)
def tuba(m, d):
    t = T(d); e = np.minimum(1, t / .02) * np.exp(-t * 1.8); return fade(np.tanh(harm(hz(m), t, [1, .8, .55, .35, .2, .12, .07]) * e * 1.1), .005, .05) * .62
@lru_cache(None)
def pizz(m, d=.4):
    t = T(d); f = hz(m); return fade(sum(np.sin(TAU * f * k * t) * np.exp(-t * (9 + 5 * k)) / k for k in range(1, 9)), .001, .06) * .55
@lru_cache(None)
def fiddle(m, d, trem=0):
    t = T(d); y = harm(hz(m), t, [1 / k ** .75 for k in range(1, 22)], vib=.007, bend=2 ** (-.7 / 12 * np.exp(-t * 30))) ; y = band(y, 260, 7000); return fade(y * (1 - .6 * trem * (np.sin(TAU * 14 * t) > 0)), .012, .04) * .2
@lru_cache(None)
def choir(m, d, vowel='a'):
    t = T(d); src = sum(harm(hz(m), t, [1 / k ** .8 for k in range(1, 40)], det=c / 1731, vib=.009) for c in (-17, -7, 4, 15)); F = {'a': [(750, 1), (1150, .7), (2600, .32), (3300, .2)], 'o': [(450, 1), (800, .55), (2500, .1)]}[vowel]
    return fade(sum(g * band(src, f * .82, f * 1.2) for f, g in F), .035, .12) * .3
# ---- the kitchen ----
nz = lambda d: R.standard_normal(int(d * SR))
def kick(): t = T(.28); return fade(np.sin(TAU * (48 * t + 9.5 * (1 - np.exp(-t * 28)) / 2)) * np.exp(-t * 13), .001) * 1.1
def snare(): t = T(.2); return fade(band(nz(.2), 900, 9000) * np.exp(-t * 24) * .8 + np.sin(TAU * 196 * t) * np.exp(-t * 30) * .6, .001) * .75
def hat(d=.05): t = T(d); return fade(band(nz(d), 7000, 16000) * np.exp(-t * 60), .001, .01) * .6
def crash(d=1.8): t = T(d); return fade(band(nz(d), 3000, 15000) * np.exp(-t * 2.6), .001, .2) * .42
def sleigh(): t = T(.16); return fade(sum(np.sin(TAU * f * t + p) for f, p in zip([5210, 6130, 7380, 8420, 9660, 11200], R.random(6) * 6)) * np.exp(-t * 26) * (.6 + .4 * np.sin(TAU * 47 * t)), .002, .03) * .1
def block(f): t = T(.09); return fade((np.sin(TAU * f * t) + .4 * np.sin(TAU * f * 2.6 * t)) * np.exp(-t * 58), .001, .01) * .6
def timp(m, d=.9): t = T(d); f = hz(m); return fade((np.sin(TAU * f * t) + .5 * np.sin(TAU * f * 1.5 * t) + .3 * np.sin(TAU * f * 2 * t)) * np.exp(-t * 5) + .12 * band(nz(d), 80, 900) * np.exp(-t * 40), .001) * .9
def swoop(a, b, d, k=1.0): t = T(d); u = t / d; f = hz(a + (b - a) * u ** k) * (1 + .012 * np.sin(TAU * 7 * t)); p = TAU * np.cumsum(f) / SR; return fade(np.sin(p) + .15 * np.sin(2 * p), .02, .05) * .4       # slide whistle
def riser(d): t = T(d); u = t / d; return fade(band(nz(d), 900, 12000) * u ** 2.6, .01, .012) * .4
def scratch(): t = T(.3); return fade(band(nz(.3), 500, 5000) * (.4 + .6 * np.abs(np.sin(TAU * 7 * t ** .6))) + .3 * np.sin(TAU * np.cumsum(300 + 900 * np.sin(TAU * 5 * t)) / SR), .002, .05) * .6
@lru_cache(None)
def slam(k=1): return fade(timp(36, 1.2) + np.pad(snare(), (0, int(1.2 * SR) - int(.2 * SR))) * .9 + np.pad(kick(), (0, int(1.2 * SR) - int(.28 * SR))), .001) * k

# ---- how they play ----
SW = {'box': (box, .35), 'glock': (glock, .3), 'xylo': (xylo, .15), 'honky': (honky, .12), 'clar': (clar, .16), 'reed': (reed, .1), 'brass': (brass, .2), 'tuba': (tuba, .05), 'pizz': (pizz, .18), 'fiddle': (fiddle, .18), 'choir': (choir, .4)}
def play(inst, t0, notes, g=1.0, pan=0.0, up=0, beat=BEAT, late=.004, leg=.92, **kw):   # notes: (midi or None or chord, beats)
    f, s = SW[inst]; t = t0
    for m, b in notes:
        for q in (m if isinstance(m, (tuple, list)) else [m]):
            if q is not None: put(max(0, t + R.normal(0, late)), f(q + up, *(() if inst in ('box', 'glock', 'xylo', 'pizz') else (round(b * beat * leg, 4),)), **kw), g * R.uniform(.92, 1.06), pan, s)
        t += b * beat
    return t
def drums(t0, bars, k=1.0, busy=1, bells=2, crash_in=True):
    if crash_in: put(t0, crash(), .55 * k, .25, .2)
    for b in range(int(bars * 4)):
        t = t0 + b * BEAT; i = int(t * SR); L = int(.13 * SR); duck[i:i + L] = np.minimum(duck[i:i + L], np.linspace(.72, 1, L)) if b % 2 == 0 else duck[i:i + L]
        if b % 2 == 0: put(t, kick(), .8 * k, 0, .02)
        else: put(t, snare(), .6 * k, .05, .12)
        if busy > 1: put(t + BEAT / 2, kick(), .5 * k, 0, .02); put(t + BEAT * .75, snare(), .22 * k, -.1, .1)
        for j in range(2): put(t + j * BEAT / 2, hat(), (.28 if j else .18) * k, .35, .05)
        for j in range(bells): put(t + j * BEAT / bells, sleigh(), (1.0 if j == 0 else .6) * k, -.45 + .9 * (b % 2), .25)
CH = {'C': (48, (64, 67, 72)), 'F': (41, (65, 69, 72)), 'G': (43, (62, 67, 71)), 'G7': (43, (65, 67, 71)), 'D7': (50, (66, 69, 72)), 'Am': (45, (64, 69, 72)), 'E7': (40, (62, 68, 71)), 'Dm': (50, (65, 69, 74)), 'Fm': (41, (65, 68, 72)), 'Ab': (44, (63, 68, 72)), 'B7': (47, (63, 69, 71))}
def oompah(t0, seq, k=1.0, up=0):      # one chord a bar: root, chord, fifth, chord
    for n, c in enumerate(seq):
        r, ch = CH[c]; t = t0 + n * BAR
        for b in range(4):
            if b % 2 == 0: play('tuba', t + b * BEAT, [(r - 12 * (r > 47) + (7 if b else 0) + up, .8)], .8 * k, -.08)
            else: play('reed', t + b * BEAT, [(ch, .5)], .75 * k, -.32, up); play('honky', t + b * BEAT, [(ch, .4)], .5 * k, .34, up)
def hit(t, notes=(36, 48, 55, 60, 64, 67, 72), k=1.0, d=.45): play('brass', t, [(notes, d / BEAT)], .5 * k, 0, late=0); put(t, slam(), .9 * k, 0, .3); put(t, crash(), .7 * k, -.2, .3)
def lullaby(t0, notes, g=.9, up=12, sour=0, beat=2 * BEAT):
    t = t0
    for m, b in notes:
        if m is not None: x = box(m + up); x = x if not sour else np.interp(np.arange(len(x)) * (1 + sour * np.sin(TAU * 1.3 * np.arange(len(x)) / SR)), np.arange(len(x)), x); put(t + R.normal(0, .006), x, g, R.uniform(-.2, .2), .55); put(t + .03, box(m + up + 12), g * .16, .4, .6)
        t += b * beat
JB1 = [(64, 1), (64, 1), (64, 2)]; JB2 = [(64, 1), (67, 1), (60, 1.5), (62, .5)]; SN = [(67, 1.5), (69, .5), (67, 1), (64, 3)]

# 0.00  thumbnail: the end of the world, then somebody pulls the plug
drums(0, 2, 1, 2, 4); oompah(0, ['C', 'C']); hit(0); play('brass', 0, JB1 * 2, .62, .15, 12); play('clar', 0, [(76, .5), (79, .5), (76, .5), (79, .5), (84, 1), (83, .5), (81, .5)] + [(79, .5), (81, .5), (83, .5), (84, .5), (86, .5), (88, .5), (91, 1)], .6, -.4, scoop=1); play('glock', 0, JB1 * 2, .5, .5, 24); play('choir', 0, [((60, 64, 67, 72), 4), ((60, 65, 69, 72), 4)], .4)
i0, i1 = int(2.0 * SR), int(8 * BEAT * SR)           # tape stop on everything that has been written so far
for bus in (dry, wet):
    seg = bus[i0:i1 + SR].copy(); n = i1 - i0; u = np.arange(n) / n; pos = np.cumsum((1 - u) ** 1.4); bus[i0:] = 0
    for c in (0, 1): bus[i0:i1, c] = np.interp(pos, np.arange(len(seg)), seg[:, c]) * (1 - u ** 6)
# 2.67  silent night: a music box in a snowed-in room
t = 8 * BEAT; w = band(nz(9), 200, 900) * (.6 + .4 * np.sin(TAU * .21 * T(9))); put(t - .3, fade(w, 1.2, .5), .035, -.3, .5); put(t - .3, fade(band(nz(9), 300, 1400), 1.2, .5), .02, .5, .5)
lullaby(t, SN + SN); 
for b, c in enumerate([(48, 55, 64), (48, 55, 60), (48, 55, 64), (47, 55, 62)]):
    for j, m in enumerate(c): put(t + b * 2 + j * 2 / 3, box(m + 12), .3, -.25 + .25 * j, .5)
play('choir', t + 4, [((48, 55, 60), 5.9)], .13, 0); play('fiddle', t + 6, [((71, 72, 77), 5.9)], .22, .2, trem=1, leg=.99); put(t + 6.6, riser(1.4), .55, 0, .3)
for j in range(10): put(t + 7.3 + .7 * (j / 10) ** .8, timp(43, .3), .12 + .03 * j, 0, .2)
# 10.67  the window: the same tune, by a hundred idiots
t = 8 * BEAT + 8; hit(t, k=1.15); play('choir', t, [((67, 72, 76, 79), 1.5), ((69, 72, 77, 81), .5), ((67, 72, 76, 79), 1), ((64, 67, 72, 76), 1)], 1.05); play('brass', t, [(67, 1.5), (69, .5), (67, 1), (64, 1)], .55, .1, 0); play('brass', t, [(79, 1.5), (81, .5), (79, 1), (76, 1)], .35, -.3)
drums(t, 1, .9, 1, 4, False); oompah(t, ['C'])
for s in (0, 1, 2): hit(t + BAR + s * BEAT, [(41, 53, 60, 65, 68, 72), (43, 55, 59, 65, 71, 74), (36, 48, 60, 64, 67, 72)][s], .8, .25)
put(t + BAR + 3 * BEAT, snare(), .8, 0, .2); drums(t + 2 * BAR, 1, .9, 2, 4); oompah(t + 2 * BAR, ['G7']); play('clar', t + 2 * BAR, [(m, .25) for m in (67, 68, 69, 70, 71, 72, 73, 74, 75, 76, 77, 78, 79, 80, 81, 82)], .6, -.35)
# 14.67  carolers: deck the halls, until the window comes down on it
t += 3 * BAR; DECK = [(79, 1.5), (77, .5), (76, 1), (74, 1)]; drums(t, 2, .85); oompah(t, ['C', 'G7'], .9); play('clar', t, DECK, .62, -.3, scoop=1); play('fiddle', t, DECK, .8, .35); play('choir', t, [(m - 12, b) for m, b in DECK], .55)
hit(t + BAR, (31, 43, 55, 59, 62, 67), .85, .2); play('xylo', t + BAR, [(None, 1), (72, .5), (74, .5), (76, .5), (72, .5), (67, .5), (71, .5)], .75, .3); put(t + BAR + 2.4 * BEAT, swoop(84, 60, .5), .3, .3, .3)
# 17.33  Santa. Santas. So many Santas: tiptoe, THUD, THUD, THUD
t += 2 * BAR
for b in range(4): put(t + b * BEAT, pizz([45, 47, 48, 51][b]), .9, -.2, .3); put(t + (b + .5) * BEAT, pizz([57, 59, 60, 63][b]), .5, .2, .3); put(t + b * BEAT, block(900), .2, .4, .2)
put(t + .25, swoop(91, 55, 1.05, .8), .28, 0, .4)
for n in range(1, 4):
    u = t + n * BAR; hit(u, (33, 45, 57, 60, 64, 69), .7 + .15 * n, .3); drums(u, 1, .55 + .15 * n, n, 1 + n, False); m = [(None, .5)] + [(45, .5), (45, .5), (45, .5), (None, .5), (48, .5), (41, .5), (43, .5)]; play('tuba', u, m, .95, -.15); play('brass', u, m, .42 + .1 * n, .15, 12 if n < 3 else 24)
    for v in range(n * 2): play('choir', u + BEAT * (1 + v * .5), [(57 + [0, 3, 7, 12, 15, 19][v], .4)], .5, -.6 + .24 * v, vowel='o')         # ho. ho. ho.
# 22.67  hot: fa la la la la, as fast as it can be run
t += 4 * BAR; FA = [(74, .5), (76, .5), (77, .5), (74, .5), (76, 1), (77, .5), (79, .5)]; drums(t, 2, .9, 2, 4); oompah(t, ['G7', 'C'], .9, 0); play('xylo', t, FA, .9, .3, 12); play('fiddle', t, FA, .85, -.3); play('clar', t, FA, .45, 0, 12)
hit(t + BAR, k=.75, d=.2); run = [84, 83, 82, 81, 80, 79, 78, 77, 76, 75, 74, 73, 72, 71, 70, 69]; play('fiddle', t + BAR, [(m, .25) for m in run], .9, -.3); play('xylo', t + BAR, [(m + 12, .25) for m in run], .6, .4); put(t + BAR, swoop(60, 96, .55), .35, .2, .3)
# 25.33  presents: one bell, then two, then four, then eight, a tone higher every second
t += 2 * BAR; put(t, crash(), .3, 0, .3)
for n in range(4):
    u = t + n; k = 2 ** n
    if n: put(u, kick(), .9, 0, .05); put(u, crash(.8), .18 * n, .3, .2); put(u, snare(), .3 * n, 0, .2)
    for v in range(k): play(['glock', 'xylo', 'pizz', 'honky'][v % 4], u + (v // 4) * BEAT / 4 + (v % 4) * BEAT / 8 * (n > 1), [(64, .5), (64, .5), (64, 1), (67, .5), (60, .5)] if v % 2 == 0 else [(72, .5), (76, .5), (79, 1), (76, .5), (72, .5)], .62 / k ** .32, -.8 + 1.6 * (v + .5) / k, 12 * (1 + (v % 3 == 0)) - 12 * (v % 4 > 1) + 2 * n)
    for b in range(3):
        put(u + b * BEAT, pizz([48, 55, 52][b] + 2 * n - 12), .9, 0, .15)
        for j in range(k // 2): put(u + (b + j / max(1, k // 2)) * BEAT, sleigh(), .5 + .12 * n, R.uniform(-.7, .7), .2)
        if n > 1: put(u + (b + .5) * BEAT, snare(), .3 * (n - 1), 0, .1); put(u + b * BEAT, kick(), .5, 0, .02)
# 29.33  yeet: oh what fun
t += 3 * BAR; OH = [(77, 1), (77, 1), (77, 1.5), (77, .5)]; OH2 = [(77, 1), (76, 1), (76, 1), (76, .5), (76, .5)]; drums(t, 2, .95, 1, 4); oompah(t, ['F', 'C']); play('brass', t, OH + OH2, .6, .1); play('clar', t, OH + OH2, .4, -.35, 12, scoop=2); play('glock', t, OH + OH2, .35, .5, 12)
put(t + 1.13, swoop(62, 93, .5, .6), .5, .3, .3)
for j in range(3): put(t + 1.6 + j * BEAT / 2, timp(43 - 2 * j, .4), .6, .5, .3)
# 32.00  o tannenbaum, and it keeps going up
t += 2 * BAR; put(t, crash(), .4, 0, .3); TAN = [(67, .5), (72, .75), (72, .25), (72, 1), (74, .5), (76, .75), (76, .25), (76, 1.5)]
play('brass', t, [(m, b) for m, b in TAN][:4], .55, .1); play('brass', t + 2.5 * BEAT, TAN[4:], .6, .1, 3); drums(t, 2, .6, 1, 2, False); put(t + .1, swoop(48, 96, 2.3, 1.2), .33, .2, .4); put(t + .4, riser(2.1), .6, 0, .3)
for j in range(16): play('fiddle', t + j * BEAT / 2, [((55 + j, 62 + j), .5)], .5, -.3, trem=0)
for j, u in enumerate((2 * BAR, 2.5 * BAR)): hit(t + u, [(43, 55, 62, 67, 71), (36, 48, 60, 64, 67)][j], .6, .15); put(t + u, block(2600), .8, .4, .2); put(t + u + .09, block(3300), .7, .4, .2); play('xylo', t + u + BEAT, [(84 - 5 * j, .25), (79 - 5 * j, .25), (76 - 5 * j, .5)], .7, .3)
# 36.00  tap dance on the roof: stride piano and hooves
t += 3 * BAR; DASH = [(67, 1), (76, 1), (74, 1), (72, 1), (67, 3), (67, .5), (67, .5), (67, 1), (76, 1), (74, 1), (72, 1), (69, 4)]
for n, c in enumerate(['C', 'C', 'F', 'G7']):
    r, ch = CH[c]
    for b in range(4): play('honky', t + n * BAR + b * BEAT, [((r, r - 12) if b % 2 == 0 else ch, .6)], .85, -.2)
play('honky', t, DASH, 1.0, .25, 12); play('clar', t + 2 * BAR, DASH[7:], .35, -.4, 12, scoop=2); drums(t, 1, .4, 1, 2)
TAP = [1, 0, 1, 1, 0, 1, 1, 0, 1, 1, 1, 1, 1, 0, 1, 0]
for n in (1, 2, 3):
    put(t + n * BAR, kick(), .9, 0, .1); put(t + n * BAR, timp(36, .5), .5, 0, .2)
    for j in range(16):
        if TAP[(j * (1 if n < 3 else 3)) % 16] and not (n == 3 and j > 8): put(t + n * BAR + j * BEAT / 4 + R.normal(0, .004), block([760, 980, 1240, 640][j % 4]), .75 if j % 4 == 0 else .5, [-.7, -.2, .3, .7][j % 4], .25)
put(t + 3 * BAR, swoop(88, 64, .8), .32, .5, .3); play('tuba', t, [(36, 1), (43, 1)] * 2 + [(36, 1), (43, 1)] * 2 + [(41, 1), (36, 1)] * 2 + [(43, 1), (38, 1), (43, .5), (41, .5), (38, .5), (35, .5)], .6)
# 41.33  he sleeps through it: the lullaby again, on tiptoe
t += 4 * BAR; lullaby(t, [(72, 1), (67, 1), (64, 1), (67, 1.5), (65, .5), (62, 1)], .95)
for j, m in enumerate([36, 48, 43, 48, 40, 48, 38, 47, 43, 47, 43, 46]): put(t + j * BEAT, pizz(m, .35), .75, -.15, .25)
for j in range(6): put(t + (2 * j + 1) * BEAT, sleigh(), .5, .4, .5); put(t + 2 * j * BEAT, block(420), .3, -.4, .4)
play('choir', t, [((48, 55, 60, 64), 6), ((43, 53, 59, 62), 6)], .2, vowel='o'); put(t + 2.6, riser(1.4), .8, 0, .3)
for j in range(8): put(t + 11 * BEAT + j * BEAT / 8, snare(), .2 + .06 * j, 0, .15)
# 45.33  5:00 AM: jingle bells on top of shchedryk on top of deck the halls
t += 3 * BAR; hit(t, k=1.1); drums(t, 4, 1.0, 2, 4); oompah(t, ['Am', 'C', 'F', 'G7']); SH = [(72, .5), (71, .25), (72, .25), (69, .5)]
for j in range(11): play('glock', t + j * 1.5 * BEAT, SH, .42, .5, 12, late=.002); play('fiddle', t + j * 1.5 * BEAT, SH, .6, -.5, 12)
play('brass', t, JB1 + JB1 + JB2 + [(64, 4)], .62, .1, 12); play('clar', t + 2 * BAR, DECK + FA, .55, -.3, 0, scoop=1); play('choir', t, [((57, 64, 69), 4), ((60, 64, 67), 4), ((57, 60, 65), 4), ((59, 62, 67), 4)], .5)
# 50.67  four faces, a semitone worse every bar; then hush
t += 4 * BAR
for n in range(3):
    u = t + n * BAR; hit(u, tuple(m + n for m in (36, 48, 55, 60, 64, 67, 72)), 1, .2); drums(u, 1, 1.0, 2, 4, False); oompah(u, [['C'], ['Am'], ['F']][n], 1, n); play('brass', u, [(m, .5) for m in ([64, 64, 64, 67, 60, 62, 64, 67], [69, 69, 69, 72, 64, 67, 69, 72], [72, 71, 72, 69, 72, 71, 72, 76])[n]], .6, .1, 12 + n)
    play('fiddle', u, [(m, .25) for m in ([72, 71, 72, 69] * 4)], .75, -.4, 12 + n); play('choir', u, [((60 + n, 64 + n, 67 + n, 72 + n), 4)], .75); play('xylo', u, [(R.integers(72, 96), .25) for _ in range(16)], .4, .5)
    if n == 0:
        for j in range(3): play('choir', u + BEAT * (1 + j), [((48, 55), .6)], .9, 0, vowel='o')
u = t + 3 * BAR; put(u, kick(), .7, 0, .3)
for j in range(8): put(u + j * BEAT / 2, block(1500 if j % 2 else 1900), .3 + .03 * j, 0, .3)
play('fiddle', u, [((83, 84, 89), 4)], .16, 0, trem=1, leg=.985); put(u, swoop(60, 79, BAR - .03, 1.5), .16, 0, .3)
# 56.00  wide awake
t += 4 * BAR; hit(t, (35, 47, 54, 60, 65, 66, 71, 77), 1.2, .5); play('choir', t, [((60, 61, 66, 71), 2.4)], .8)
play('box', t + 1.55, [(79, 1)], .5, .3, 12); play('brass', t + 2.0, [(58, 1.1), (57, 1.1), (56, 1.1)], .5, .1, 0, leg=.85); play('brass', t + 2.0 + 3.3 * BEAT, [(55, 2.4)], .55, .1, 0); play('tuba', t + 2.0 + 3.3 * BEAT, [(31, 2)], .7)
# 60.00  joy to the world, for two and a third seconds
t += 3 * BAR; put(t, crash(), .7, 0, .3); put(t, timp(48), .7, 0, .3); JOY = [(84, 1), (83, .75), (81, .25), (79, 1.5), (77, .5), (76, 1), (74, 1), (72, 1.2)]
play('brass', t, JOY, .6, .1, 0, leg=.96); play('brass', t, [(m - 9 if m > 76 else m - 8, b) for m, b in JOY], .35, -.3); play('glock', t, JOY, .5, .4, 12); play('choir', t, [((60, 64, 67, 72), 2), ((60, 65, 69), 2), ((59, 62, 67), 2), ((60, 64, 67), 1)], .55); drums(t, 1.5, .5, 1, 4, False); play('tuba', t, [(48, 2), (41, 2), (43, 2), (36, 1)], .7)
i = int((t + 2.35) * SR); dry[i:] = 0; wet[i:] = 0; put(t + 2.33, scratch(), 1.0, 0, .2); play('tuba', t + 3.1, [(39, 1), (38, 1), (32, 3)], .8, 0, leg=.95); lullaby(t + 3.1, [(63, 1), (62, 1), (56, 2)], .5, 24, .0004, BEAT)
# 65.33  the mantelpiece: the lullaby in the wrong key, and something ticking
t += 4 * BAR; lullaby(t, [(67, 1.5), (68, .5), (67, 1), (63, 3)], .95, 12, .0006); play('choir', t, [((48, 55, 60, 63), 6), ((44, 51, 56, 60), 6)], .26, vowel='o')
for j in range(12): put(t + j * BEAT, block(1700 if j % 2 else 2100), .16, .3, .5)
for j in range(4): put(t + j * 3 * BEAT, timp(36, .7), .35, 0, .3)
put(t + 1.6, riser(2.4), .9, 0, .3); play('fiddle', t + 2 * BAR, [((67, 71, 74), 2), ((68, 72, 75), 1), ((71, 74, 77), 1)], .3, 0, 12, trem=1)
for j in range(16): put(t + 2.667 + 1.333 * (j / 16) ** .85, snare(), .08 + .035 * j, 0, .15)
# 69.33  everybody, for the last time
t += 3 * BAR; hit(t, k=1.15); drums(t, 3, 1.0, 2, 4); oompah(t, ['C', 'F', 'G7']); play('brass', t, JB1 + [(65, 1), (65, 1), (65, 1.5), (65, .5)] + [(67, .5), (67, .5), (65, .5), (62, .5), (67, 1), (71, 1)], .62, .1, 12); play('clar', t, [(m, .5) for m in (84, 88, 86, 84, 79, 84, 88, 91, 89, 88, 86, 84, 81, 84, 89, 93, 91, 89, 88, 86, 83, 86, 89, 95)], .5, -.35, scoop=1)
play('glock', t, JB1 + [(65, 1), (65, 1), (65, 2)] + [(67, 1), (67, 1), (71, 1), (74, 1)], .45, .5, 24); play('choir', t, [((60, 64, 67, 72), 4), ((60, 65, 69, 72), 4), ((59, 62, 67, 74), 4)], .7)
for j in range(12): play('fiddle', t + j * BEAT, [(m, .25) for m in (72, 71, 72, 69)], .5, -.5, 12)
u = t + 3 * BAR; hit(u, k=1.2, d=.5); play('choir', u, [((60, 64, 67, 72, 76), 1.6)], .7); put(u + BEAT * 1.5, slam(), .5, 0, .2); hit(u + 2 * BEAT, (36, 43, 55, 60, 64, 67, 72, 76), 1.1, .3)
lullaby(u + 3.4 * BEAT, [(67, .75), (69, .25), (67, .5), (64, 2)], .8, 12)      # and one that never noticed

# ---- the room, and the desk ----
t = T(1.9); ir = np.stack([band(R.standard_normal(len(t)), 180, 7500) * np.exp(-t * 4.2) for _ in (0, 1)], 1); ir[:int(.012 * SR)] = 0; ir /= np.sqrt((ir ** 2).sum(0)); L = len(dry) + len(ir)
rev = np.stack([np.fft.irfft(np.fft.rfft(wet[:, c], L) * np.fft.rfft(ir[:, c], L), L)[:len(dry)] for c in (0, 1)], 1); mix = dry * duck[:, None] + rev * 1.05
mix = mix[:N]; tt = np.arange(len(mix)) / SR; ride = np.interp(tt, [2.6, 2.7, 9.2, 10.6, 10.65, 41.2, 41.4, 44.6, 45.3, 65.2, 65.4, 67.6, 69.3], [1, .5, .5, .8, 1.06, 1, .72, .72, 1, 1, .62, .62, 1]); mix *= ride[:, None]; mix = np.stack([band(mix[:, c], 28, 17500) for c in (0, 1)], 1); e = np.sqrt(np.maximum(1e-9, np.convolve((mix ** 2).mean(1), np.ones(9600) / 9600, 'same'))); ref = np.sqrt((mix[int(45.4 * SR):int(50.6 * SR)] ** 2).mean()); g = np.minimum(1, (ref * .55 / e) ** .55); g = np.convolve(g, np.ones(2400) / 2400, 'same'); mix *= g[:, None]          # the loud parts lean on each other a little, the lullaby stays small
mix *= .15 / np.sqrt((mix[int(45.4 * SR):int(50.6 * SR)] ** 2).mean()); mix = np.where(np.abs(mix) < .5, mix, np.sign(mix) * (.5 + .42 * np.tanh((np.abs(mix) - .5) / .42))); k = int(.35 * SR); mix[-k:] *= np.linspace(1, 0, k)[:, None] ** 1.5
with wave.open(OUT, 'wb') as f: f.setnchannels(2); f.setsampwidth(2); f.setframerate(SR); f.writeframes((np.clip(mix, -1, 1) * 32767).astype('<i2').tobytes())
print(OUT, f'{len(mix) / SR:.2f} s, peak {np.abs(mix).max():.2f}')
if '--levels' in sys.argv:
    C = [0, 2.667, 6.667, 10.667, 14.667, 17.333, 22.667, 25.333, 29.333, 32, 36, 41.333, 45.333, 50.667, 54.667, 56, 60, 65.333, 69.333, 76]; print(' '.join(f'{a:.1f}s:{20 * np.log10(np.sqrt((mix[int(a * SR):int(b * SR)] ** 2).mean()) + 1e-9):.1f}dB' for a, b in zip(C, C[1:])))
