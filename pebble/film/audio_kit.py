"""Code-made sound for Pebble films: instruments, sound effects and ambience beds.

Everything is synthesized with numpy/scipy (48 kHz stereo float arrays), so no sample
library or paid service is needed. Each effect returns an array of shape (n, 2).
"""
import numpy as np
from scipy.signal import butter, sosfilt

SR = 48000
rng = np.random.default_rng(7)


# ---------------- basics ----------------
def t_(dur):
    return np.arange(int(dur * SR)) / SR


def st(x, pan=0.0):
    """Mono to stereo with equal-power pan (-1 left … 1 right)."""
    a = (pan + 1) * np.pi / 4
    return np.stack([x * np.cos(a), x * np.sin(a)], axis=1)


def filt(x, kind, f, order=2):
    if kind == 'band':
        sos = butter(order, [max(20, f[0]), min(SR / 2 - 100, f[1])], 'bandpass', fs=SR, output='sos')
    else:
        sos = butter(order, min(SR / 2 - 100, f), kind, fs=SR, output='sos')
    return sosfilt(sos, x, axis=0)


def noise(dur):
    return rng.standard_normal(int(dur * SR))


def pink(dur):
    n = int(dur * SR)
    w = np.fft.rfft(rng.standard_normal(n))
    f = np.fft.rfftfreq(n, 1 / SR)
    f[0] = 1
    return np.fft.irfft(w / np.sqrt(f), n) * 30


def env(n, a=0.005, r=None, curve=4.0):
    """Attack then exponential decay over n samples."""
    x = np.arange(n) / SR
    e = np.minimum(1, x / max(a, 1e-4))
    dur = n / SR
    return e * np.exp(-curve * x / max(dur, 1e-3))


def fade(x, fi=0.05, fo=0.1):
    n = len(x)
    a, b = int(fi * SR), int(fo * SR)
    g = np.ones(n)
    if a:
        g[:a] = np.linspace(0, 1, a)
    if b:
        g[-b:] *= np.linspace(1, 0, b)
    return x * (g[:, None] if x.ndim == 2 else g)


def sweep(f0, f1, dur, shape='exp'):
    t = t_(dur)
    k = t / dur
    f = f0 * (f1 / f0) ** k if shape == 'exp' else f0 + (f1 - f0) * k
    return np.sin(2 * np.pi * np.cumsum(f) / SR)


def norm(x, peak=0.9):
    m = np.max(np.abs(x)) or 1
    return x * peak / m


def mtof(m):
    return 440 * 2 ** ((m - 69) / 12)


NOTE = {'C': 0, 'C#': 1, 'Db': 1, 'D': 2, 'D#': 3, 'Eb': 3, 'E': 4, 'F': 5, 'F#': 6, 'Gb': 6, 'G': 7, 'G#': 8, 'Ab': 8, 'A': 9, 'A#': 10, 'Bb': 10, 'B': 11}


def chord(name, octave=4):
    """'Am', 'F', 'E', 'Bb', 'Em', 'Dsus' → midi notes (root position triad)."""
    root = name[:2] if len(name) > 1 and name[1] in '#b' else name[:1]
    q = name[len(root):]
    r = 12 * (octave + 1) + NOTE[root]
    if q.startswith('m'):
        return [r, r + 3, r + 7]
    if q.startswith('sus'):
        return [r, r + 5, r + 7]
    return [r, r + 4, r + 7]


# ---------------- instruments (mono) ----------------
def pad(freqs, dur, bright=6):
    t = t_(dur)
    out = np.zeros_like(t)
    for f in freqs:
        for det in (-0.12, 0.0, 0.11):
            ff = f * 2 ** (det / 12)
            ph = rng.uniform(0, 6.28)
            for k in range(1, bright + 1):
                out += np.sin(2 * np.pi * ff * k * t + ph * k) / (k ** 1.3)
    n = len(t)
    a, r = min(n // 3, int(0.4 * SR)), min(n // 3, int(0.6 * SR))
    e = np.ones(n)
    e[:a] = np.linspace(0, 1, a)
    e[-r:] = np.linspace(1, 0, r)
    return out * e / (len(freqs) * 3)


def pluck(f, dur=0.6, bright=8, decay=6.0):
    t = t_(dur)
    out = np.zeros_like(t)
    for k in range(1, bright + 1):
        out += np.sin(2 * np.pi * f * k * t) / k * np.exp(-t * (decay + k * 2.2))
    return out * np.minimum(1, t / 0.002)


def bass(f, dur=0.4):
    t = t_(dur)
    x = np.sin(2 * np.pi * f * t) + 0.35 * np.sin(4 * np.pi * f * t) + 0.12 * np.sin(6 * np.pi * f * t)
    return x * np.exp(-t * 5) * np.minimum(1, t / 0.004)


def bell(f, dur=1.6):
    t = t_(dur)
    x = sum(a * np.sin(2 * np.pi * f * r * t) * np.exp(-t * d) for r, a, d in [(1, 1, 2.5), (2.76, 0.5, 4), (5.4, 0.25, 7), (8.9, 0.12, 11)])
    return x * np.minimum(1, t / 0.002)


def kick(dur=0.35):
    t = t_(dur)
    f = 45 + 90 * np.exp(-t * 30)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 9)


def hat(dur=0.05, open_=False):
    x = filt(noise(dur if not open_ else 0.25), 'highpass', 7000)
    return x * env(len(x), 0.001, curve=6 if not open_ else 9) * 0.5


def snare(dur=0.25):
    t = t_(dur)
    return (filt(noise(dur), 'band', (1500, 7000)) * 0.6 + np.sin(2 * np.pi * 190 * t) * 0.6) * np.exp(-t * 18)


# ---------------- sound effects (stereo) ----------------
def whoosh(dur=0.4, lo=300, hi=4000, pan=0.0, up=False):
    """Filtered-noise swoosh: band slides across the spectrum, swell in the middle."""
    n = int(dur * SR)
    x = noise(dur)
    blocks = 32
    out = np.zeros(n)
    edges = np.linspace(0, n, blocks + 1).astype(int)
    for i in range(blocks):
        k = i / (blocks - 1)
        c = lo * (hi / lo) ** (k if up else 1 - k)
        seg = filt(x[max(0, edges[i] - 2000):edges[i + 1]], 'band', (c * 0.6, c * 1.6))
        out[edges[i]:edges[i + 1]] = seg[-(edges[i + 1] - edges[i]):]
    e = np.sin(np.pi * np.linspace(0, 1, n)) ** 2
    pans = np.linspace(-0.6, 0.6, n) + pan
    return np.stack([out * e * np.cos((pans + 1) * np.pi / 4), out * e * np.sin((pans + 1) * np.pi / 4)], 1) * 0.5


def pop(pitch=1.0, pan=0.0):
    t = t_(0.09)
    f = (900 * np.exp(-t * 40) + 260) * pitch
    return st(np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 45), pan)


def thud(f=70, dur=0.35, pan=0.0, crack=0.5):
    t = t_(dur)
    body = np.sin(2 * np.pi * np.cumsum(f * (1 + np.exp(-t * 25))) / SR) * np.exp(-t * 12)
    c = filt(noise(dur), 'lowpass', 1800) * np.exp(-t * 40) * crack
    return st(body + c, pan)


def splash(size=1.0, pan=0.0):
    dur = 0.4 + 0.6 * size
    t = t_(dur)
    x = filt(noise(dur), 'band', (400, 7000)) * (np.minimum(1, t / 0.008) * np.exp(-t * (6 / size)))
    x += filt(noise(dur), 'lowpass', 300) * np.exp(-t * 14) * 1.5 * size
    for _ in range(int(14 * size)):
        s = int(rng.uniform(0.05, dur * 0.8) * SR)
        d = droplet(rng.uniform(900, 2600))
        e = min(len(x), s + len(d))
        x[s:e] += d[:e - s] * 0.5
    return st(x * 0.6, pan)


def droplet(f=1500):
    t = t_(0.06)
    return np.sin(2 * np.pi * np.cumsum(f * (1 + 1.2 * t / 0.06)) / SR) * np.exp(-t * 70)


def drip(pan=0.0):
    return st(droplet(1300) * 0.9, pan)


def bubbles(dur=1.5, rate=10, pan=0.0):
    n = int(dur * SR)
    x = np.zeros(n)
    for _ in range(int(dur * rate)):
        s = int(rng.uniform(0, max(0.01, dur - 0.08)) * SR)
        b = droplet(rng.uniform(300, 900))
        e = min(n, s + len(b))
        x[s:e] += b[:e - s] * rng.uniform(0.3, 0.8)
    return st(x, pan)


def tick(pitch=1.0, pan=0.0):
    t = t_(0.025)
    return st(np.sin(2 * np.pi * 3200 * pitch * t) * np.exp(-t * 260) + filt(noise(0.025), 'highpass', 4000) * np.exp(-t * 400) * 0.3, pan)


def beep(f=1760, dur=0.12, pan=0.0):
    t = t_(dur)
    sq = np.sign(np.sin(2 * np.pi * f * t)) * 0.25 + np.sin(2 * np.pi * f * t) * 0.5
    return st(sq * fade(np.ones_like(t), 0.003, 0.02), pan)


def heartbeat(pan=0.0):
    a = thud(52, 0.22, pan, 0.05)[:, 0]
    b = thud(48, 0.25, pan, 0.05)[:, 0] * 0.7
    x = np.zeros(int(0.5 * SR))
    x[:len(a)] += a
    s = int(0.2 * SR)
    x[s:s + len(b)] += b
    return st(filt(x, 'lowpass', 200) * 1.6, pan)


def sparkle(n=5, base=1568, pan=0.0):
    out = np.zeros(int(1.4 * SR))
    scale = [0, 4, 7, 12, 16, 19, 24]
    for i in range(n):
        b = bell(base * 2 ** (scale[i % len(scale)] / 12), 1.0) * 0.4
        s = int(i * 0.06 * SR)
        out[s:s + len(b)] += b[:len(out) - s]
    return st(out, pan)


def chime(notes=(76, 83), gap=0.16, pan=0.0):
    out = np.zeros(int((len(notes) * gap + 1.6) * SR))
    for i, m in enumerate(notes):
        b = bell(mtof(m), 1.5) * 0.6
        s = int(i * gap * SR)
        out[s:s + len(b)] += b
    return st(out, pan)


def boing(pan=0.0):
    t = t_(0.35)
    f = 220 + 160 * np.sin(2 * np.pi * 14 * t) * np.exp(-t * 6) + 200 * t
    return st(np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 8) * 0.8, pan)


def buzz(dur=0.35):
    t = t_(dur)
    x = np.sign(np.sin(2 * np.pi * 140 * t)) * 0.4 + np.sign(np.sin(2 * np.pi * 147 * t)) * 0.4
    return st(filt(x, 'lowpass', 2500) * fade(np.ones_like(t), 0.005, 0.05) * 0.6)


def boom(dur=2.2, f=46):
    t = t_(dur)
    x = np.sin(2 * np.pi * np.cumsum(f * (1 + 0.6 * np.exp(-t * 8))) / SR) * np.exp(-t * 2.2)
    x += filt(noise(dur), 'lowpass', 400) * np.exp(-t * 5) * 0.8
    x += filt(noise(dur), 'band', (2000, 8000)) * np.exp(-t * 3) * 0.08  # air tail
    return st(x * 0.9)


def sting(dur=1.2, notes=(57, 60, 63, 66)):
    """Short dissonant orchestral-ish hit: diminished stack with a fast bloom."""
    t = t_(dur)
    x = pad([mtof(m) for m in notes], dur, bright=9) * 2
    x *= np.exp(-t * 2.5)
    return st(x) + boom(dur, 55) * 0.5


def riser(dur=1.0, lo=200, hi=2400):
    x = sweep(lo, hi, dur) * 0.25 + filt(noise(dur), 'highpass', 1500) * 0.15
    x *= np.linspace(0, 1, len(x)) ** 2
    return st(x) + whoosh(dur, 400, 6000, up=True) * 0.6


def downer(dur=1.2, hi=600, lo=60):
    x = sweep(hi, lo, dur) * 0.5 + 0.2 * np.sign(sweep(hi / 2, lo / 2, dur))
    return st(filt(x, 'lowpass', 2000) * np.linspace(1, 0, len(x)) ** 0.7)


def scratch():
    dur = 0.45
    t = t_(dur)
    f = 900 + 700 * np.sin(2 * np.pi * 6 * t) - 900 * t / dur
    x = filt(noise(dur), 'band', (600, 3500)) * (0.6 + 0.4 * np.sin(2 * np.pi * np.cumsum(np.abs(f)) / SR / 40))
    x += np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.4
    return st(x * fade(np.ones_like(t), 0.005, 0.08) * 0.8)


def gasp(dur=0.45):
    x = filt(noise(dur), 'band', (900, 3200)) * np.linspace(0.1, 1, int(dur * SR)) ** 2
    return st(fade(x, 0.02, 0.05) * 0.5)


def breath_in(dur=0.9):
    x = filt(noise(dur), 'band', (500, 2500)) * np.sin(np.pi * np.linspace(0, 1, int(dur * SR))) * 0.35
    return st(x)


def footstep(pan=0.0, hard=False):
    return thud(90 if hard else 120, 0.12, pan, 0.8) * 0.6


def siren(dur=1.3):
    t = t_(dur)
    f = 760 + 180 * np.sign(np.sin(2 * np.pi * 1.6 * t))
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) + 0.3 * np.sin(4 * np.pi * np.cumsum(f) / SR)
    return st(filt(x, 'band', (400, 3000)) * fade(np.ones_like(t), 0.1, 0.3) * 0.4)


def honk(pan=0.0):
    t = t_(0.28)
    x = np.sign(np.sin(2 * np.pi * 400 * t)) + np.sign(np.sin(2 * np.pi * 500 * t))
    return st(filt(x, 'lowpass', 2500) * fade(np.ones_like(t), 0.01, 0.05) * 0.18, pan)


def chatter(dur=1.0):
    n = int(dur * SR)
    x = np.zeros(n)
    for i in range(int(dur * 16)):
        c = tick(0.5 + rng.uniform(0, 0.3))[:, 0]
        s = int(i / 16 * SR)
        x[s:s + len(c)] += c[:n - s] * 0.5
    return st(x)


def squeak(dur=0.4):
    t = t_(dur)
    f = 1200 + 500 * np.sin(2 * np.pi * 3 * t)
    return st(np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t / dur) * 0.2 * (0.6 + 0.4 * np.sin(2 * np.pi * 40 * t)))


def scribble(dur=0.8):
    t = t_(dur)
    x = filt(noise(dur), 'band', (2500, 7000)) * (0.5 + 0.5 * np.abs(np.sin(2 * np.pi * 7 * t)))
    return st(fade(x * 0.25, 0.02, 0.05))


def chirp_bird(pan=0.0):
    out = np.zeros(int(0.5 * SR))
    for i in range(3):
        c = sweep(2600, 4200, 0.07) * np.exp(-t_(0.07) * 20) * 0.25
        s = int(i * 0.11 * SR)
        out[s:s + len(c)] += c
    return st(out, pan)


def crickets(dur=2.0):
    t = t_(dur)
    x = np.sin(2 * np.pi * 4500 * t) * (np.sin(2 * np.pi * 30 * t) > 0.6) * (np.sin(2 * np.pi * 1.4 * t) > 0)
    return st(x * 0.05)


def blips(dur=1.0, rate=14):
    n = int(dur * SR)
    out = np.zeros((n, 2))
    for i in range(int(dur * rate)):
        b = beep(rng.choice([1320, 1760, 2093]), 0.04, rng.uniform(-0.5, 0.5)) * 0.4
        s = int(i / rate * SR)
        e = min(n, s + len(b))
        out[s:e] += b[:e - s]
    return out


# ---------------- beds (stereo, loop-free, any length) ----------------
def bed(kind, dur):
    t = t_(dur)
    if kind == 'stream':
        x = np.stack([filt(pink(dur), 'band', (300, 5000)), filt(pink(dur), 'band', (300, 5000))], 1) * 0.12
        for _ in range(int(dur * 6)):
            s = int(rng.uniform(0, dur - 0.1) * SR)
            d = droplet(rng.uniform(700, 2000)) * 0.12
            x[s:s + len(d), rng.integers(0, 2)] += d
        return x
    if kind == 'underwater':
        x = filt(pink(dur), 'lowpass', 350) * 0.5
        return st(x) + bubbles(dur, 4) * 0.4
    if kind == 'shower':
        return np.stack([filt(noise(dur), 'band', (1500, 9000)), filt(noise(dur), 'band', (1500, 9000))], 1) * 0.12
    if kind == 'wind':
        lfo = 0.6 + 0.4 * np.sin(2 * np.pi * 0.3 * t)
        return np.stack([filt(pink(dur), 'band', (150, 900)) * lfo, filt(pink(dur), 'band', (180, 1000)) * lfo[::-1]], 1) * 0.35
    if kind == 'city':
        x = filt(pink(dur), 'lowpass', 700) * 0.4
        return st(x)
    if kind == 'room':
        return st(filt(pink(dur), 'lowpass', 300) * 0.15 + np.sin(2 * np.pi * 60 * t) * 0.01)
    if kind == 'hum':
        return st(np.sin(2 * np.pi * 120 * t) * 0.02 + filt(pink(dur), 'lowpass', 500) * 0.12)
    if kind == 'waterfall':
        return np.stack([filt(pink(dur), 'band', (80, 6000)), filt(pink(dur), 'band', (80, 6000))], 1) * 0.3
    if kind == 'space':
        return st(np.sin(2 * np.pi * 55 * t) * 0.05 + np.sin(2 * np.pi * 82.4 * t) * 0.03 + filt(pink(dur), 'band', (2000, 6000)) * 0.03)
    if kind == 'brushes':
        return st(filt(noise(dur), 'band', (500, 4000)) * (0.5 + 0.5 * np.sin(2 * np.pi * 7 * t)) * 0.15) + bed('shower', dur) * 0.6
    raise ValueError(kind)
