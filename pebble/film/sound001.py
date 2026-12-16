"""Music + sound effects for Film 001, synthesized and mixed under the narration.

Usage (from the repo root):
  python3 pebble/film/sound001.py narration.mp3 video_in.mp4 video_out.mp4 [--stems dir]

Reads the shot list from film001.mjs (via node), builds an SFX track from the cue sheet
below and a music score in six sections, ducks the music under the voice, and muxes
the result onto the rendered picture (video stream copied, not re-encoded).
"""
import json
import os
import subprocess
import sys
import tempfile

import numpy as np
from scipy.io import wavfile

sys.path.insert(0, os.path.dirname(__file__))
from audio_kit import *  # noqa: E402,F403
import audio_kit as A  # noqa: E402

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '../..'))


def shot_list():
    js = "import('./pebble/film/film001.mjs').then(m=>console.log(JSON.stringify(m.SHOT_LIST.map(s=>[s.n,s.start,s.end]))))"
    out = subprocess.run(['node', '-e', js], cwd=ROOT, capture_output=True, text=True, check=True).stdout
    return {n: (s, e) for n, s, e in json.loads(out)}


SH = shot_list()
TOTAL = max(e for _, e in SH.values())
N = int(TOTAL * SR) + SR


def at(n, dt=0.0):
    return SH[n][0] + dt


def dur(n):
    return SH[n][1] - SH[n][0]


# ---------------- SFX ----------------
sfx = np.zeros((N, 2))


def put(time, x, gain=1.0):
    s = int(time * SR)
    if s >= N:
        return
    e = min(N, s + len(x))
    sfx[s:e] += x[:e - s] * gain


def bed_on(n, kind, gain=1.0, until=None, fi=0.08, fo=0.15):
    a = at(n)
    b = SH[until][1] if until else SH[n][1]
    put(a, fade(bed(kind, b - a + 0.1), fi, fo), gain)


def every(n, step, f, gain=1.0, start=0.0, end=None):
    t = start
    end = dur(n) if end is None else end
    while t < end:
        put(at(n, t), f(), gain)
        t += step


# soft whoosh on cuts, except where a shot opens with its own hit
LOUD_OPEN = {3, 12, 17, 21, 26, 27, 30, 36, 45, 47, 54, 56, 63, 77, 78, 84}
for n in SH:
    if n > 1 and n not in LOUD_OPEN:
        put(at(n, -0.12), whoosh(0.3, 500, 5000, pan=(n % 3 - 1) * 0.4), 0.22)

C = {}
C[1] = lambda: (bed_on(1, 'room', 0.6), every(1, 0.5, lambda: tick(0.7), 0.25))
C[2] = lambda: (bed_on(2, 'space', 1.0), put(at(2), whoosh(1.4, 200, 3000), 0.7), put(at(2, 1.3), sting(1.6, (45, 52, 57, 60)), 0.35))
C[3] = lambda: (put(at(3), gasp(0.35), 1.0), put(at(3, 0.18), sting(0.9, (57, 60, 63)), 0.45), put(at(3, 0.2), pop(0.8), 0.6))
C[4] = lambda: put(at(4), breath_in(1.0), 0.9)
C[5] = lambda: (put(at(5), whoosh(1.4, 300, 6000, up=True), 0.8), put(at(5, 0.2), breath_in(1.2), 0.6))
C[6] = lambda: every(6, 0.5, heartbeat, 1.0)
C[7] = lambda: (put(at(7, 0.25), thud(110, 0.25, crack=0.2), 0.8), put(at(7, 0.45), pop(1.3), 0.5))
C[8] = lambda: (put(at(8), scribble(0.9), 1.0), put(at(8, 0.6), pop(1.1), 0.6))
C[9] = lambda: (put(at(9), riser(0.7, 300, 1500), 0.5), put(at(9, 1.1), chime((88,), 0.1), 0.35), put(at(9, 0.6), pop(1.2), 0.5))
C[10] = lambda: (put(at(10), bubbles(dur(10), 12), 0.8), put(at(10, 0.2), pop(1.0), 0.5))
C[11] = lambda: ([put(at(11, 0.25 + i * 0.25), boing(pan=0.4), 0.35) for i in range(3)], put(at(11, 0.6), buzz(), 0.6))
C[12] = lambda: (put(at(12, 0.05), beep(1760, 0.1), 0.6), put(at(12, 0.2), beep(2349, 0.18), 0.6), put(at(12), boom(1.5, 60), 0.5))
C[13] = lambda: every(13, 0.33, lambda: footstep(hard=True), 0.8)
C[14] = lambda: (every(14, 1.0, lambda: beep(1568, 0.06), 0.5), every(14, 0.5, heartbeat, 0.8))
C[15] = lambda: (put(at(15), boom(dur(15) + 0.5, 40), 0.5), every(15, 0.75, heartbeat, 1.0))
C[16] = lambda: (every(16, 0.15, lambda: footstep(), 0.8), put(at(16), whoosh(0.8, 300, 4000), 0.5))
C[17] = lambda: (put(at(17, 0.15), thud(80, 0.4), 0.9), put(at(17, 0.9), sting(0.9, (60, 63, 66)), 0.35), put(at(17, 1.0), pop(0.7), 0.5))
C[18] = lambda: (bed_on(18, 'city', 0.8), [put(at(18, 0.2 + i * 0.15), thud(130, 0.15, (i % 3 - 1) * 0.6, 0.6), 0.5) for i in range(6)])
C[19] = lambda: (put(at(19), scribble(1.2), 0.6), [put(at(19, 0.2 + i * 0.15), pop(0.9 + i * 0.1, (i % 3 - 1) * 0.5), 0.5) for i in range(5)])
C[20] = lambda: (bed_on(20, 'city', 0.6), put(at(20, 0.15), whoosh(0.3, 800, 6000), 0.5), put(at(20, 0.3), pop(1.0), 0.6))
C[21] = lambda: (put(at(21), boom(2.0), 0.9), every(21, 0.25, lambda: tick(1.0), 0.35))
C[22] = lambda: every(22, 0.45, heartbeat, 1.0)
C[23] = lambda: (bed_on(23, 'city', 0.6), [put(at(23, 0.5 + i * 0.25), pop(0.7, (i - 2) * 0.4), 0.3) for i in range(5)])
C[24] = lambda: (put(at(24, 0.2), riser(1.0, 300, 1800), 0.5), put(at(24), pop(1.0), 0.5))
C[25] = lambda: [put(at(25, rng.uniform(0, dur(25))), footstep(rng.uniform(-0.8, 0.8)), 0.5) for _ in range(28)]
C[26] = lambda: [put(at(26, 0.33 + i * 0.4), thud(75, 0.45, (i - 1) * 0.7, 1.0), 1.1) for i in range(3)]
C[27] = lambda: (put(at(27), whoosh(0.7, 300, 3000), 0.6), put(at(27, 0.7), splash(1.2), 1.2))
C[28] = lambda: (bed_on(28, 'underwater', 1.0, until=29), put(at(28), bubbles(1.0, 25), 0.8))
C[30] = lambda: (put(at(30, 0.3), boom(1.6), 0.8), put(at(30, 0.9), boom(1.8, 40), 0.9), put(at(30, 0.9), sting(1.4, (50, 53, 56, 59)), 0.35))
C[31] = lambda: (put(at(31), splash(0.4), 0.3), put(at(31, 0.3), pop(1.0), 0.6))
C[32] = lambda: put(at(32), riser(0.8, 200, 900), 0.5)
C[33] = lambda: (put(at(33, 0.3), pop(0.9), 0.6), put(at(33), bubbles(1.0, 4), 0.5))
C[34] = lambda: bed_on(34, 'underwater', 0.9)
C[35] = lambda: (every(35, 0.1, lambda: tick(1.2), 0.2), every(35, 1.0, lambda: beep(1318, 0.08), 0.4))
C[36] = lambda: (put(at(36), splash(1.0), 1.0), put(at(36, 0.05), gasp(0.5), 1.2))
C[37] = lambda: bed_on(37, 'stream', 1.2)
C[38] = lambda: (bed_on(38, 'shower', 1.0), put(at(38, 0.3), crickets(0.8), 1.0))
C[39] = lambda: bed_on(39, 'shower', 0.8)
C[40] = lambda: (bed_on(40, 'stream', 1.2), [put(at(40, i * 0.3), splash(0.3, i % 2 - 0.5), 0.3) for i in range(3)])
C[41] = lambda: (bed_on(41, 'city', 0.7), [put(at(41, 0.2 + i * 0.4), honk((i - 1) * 0.6), 1.0) for i in range(3)])
C[42] = lambda: (bed_on(42, 'stream', 0.8), [put(at(42, i * 0.35 + 0.75), splash(0.8, (i - 1.5) * 0.4), 0.8) for i in range(4)])
C[43] = lambda: (bed_on(43, 'hum', 1.0), put(at(43, 0.2), pop(0.9), 0.6))
C[44] = lambda: (bed_on(44, 'hum', 0.8), put(at(44), sting(1.6, (48, 51, 54)), 0.3))
C[45] = lambda: (put(at(45), downer(1.8, 900, 80), 0.5), bed_on(45, 'wind', 1.2))
C[46] = lambda: (bed_on(46, 'city', 0.6), put(at(46), siren(dur(46) + 0.4), 1.0))
C[47] = lambda: (put(at(47), blips(dur(47), 14), 0.8), every(47, 0.35, lambda: beep(988, 0.15), 0.45))
C[48] = lambda: (bed_on(48, 'hum', 0.8), put(at(48, 0.2), squeak(0.5), 0.6))
C[49] = lambda: (put(at(49, 0.2), downer(dur(49), 400, 40), 0.7), bed_on(49, 'hum', 0.6))
C[50] = lambda: (put(at(50), fade(bed('shower', dur(50)) * np.linspace(1, 0, int(dur(50) * SR))[:, None], 0.05, 0.1)), [put(at(50, 0.6 + i * 0.35), drip(), 0.6) for i in range(3)])
C[51] = lambda: (put(at(51), drip(0.2), 0.7), put(at(51, 0.1), sting(1.2, (55, 58, 61)), 0.4), put(at(51, 0.25), pop(0.8), 0.5))
C[52] = lambda: (bed_on(52, 'wind', 0.6, until=53), put(at(52), boom(2.5, 38), 0.5))
C[53] = lambda: put(at(53, 0.3), pop(0.9), 0.5)
C[54] = lambda: (put(at(54, 0.3), boom(1.6), 0.8), put(at(54, 0.3), sting(1.3, (47, 50, 53, 56)), 0.4))
C[55] = lambda: (put(at(55, 0.15), sparkle(5, 1568), 0.6), put(at(55), whoosh(0.5, 2000, 8000, up=True), 0.3))
C[56] = lambda: (bed_on(56, 'city', 0.5), put(at(56, 0.1), squeak(0.5), 0.8), put(at(56, 0.6), fade(bed('shower', dur(56) - 0.6), 0.3, 0.1), 1.2))
C[57] = lambda: (bed_on(57, 'stream', 1.0), put(at(57, 0.1), splash(0.3), 0.4))
C[58] = lambda: bed_on(58, 'brushes', 1.2)
C[59] = lambda: (bed_on(59, 'underwater', 0.6), put(at(59), bubbles(0.8, 20), 0.6))
C[60] = lambda: (bed_on(60, 'stream', 0.7), put(at(60, 0.3), chirp_bird(0.5), 0.6))
C[61] = lambda: (put(at(61, 0.3), riser(0.8, 400, 2400), 0.4), put(at(61, 0.6), sparkle(6, 1760), 0.5))
C[62] = lambda: bed_on(62, 'stream', 0.9)
C[63] = lambda: (put(at(63), scratch(), 1.0), put(at(63, 0.05), pop(0.6), 0.6))
C[64] = lambda: (put(at(64, 0.1), sparkle(6, 1318), 0.6), put(at(64, 0.8), sparkle(4, 2093, 0.4), 0.3))
C[65] = lambda: (put(at(65, 0.1), chime((96, 100), 0.09), 0.25), put(at(65), bubbles(1.5, 14), 0.5), put(at(65, 0.15), pop(1.1), 0.5))
C[66] = lambda: (put(at(66, 0.1), pop(0.9), 0.5), put(at(66), bubbles(1.0, 3), 0.4))
C[67] = lambda: (bed_on(67, 'wind', 1.0), put(at(67, 0.3), pop(1.0), 0.6))
C[68] = lambda: (put(at(68, 0.2), riser(1.0, 250, 1500), 0.5), put(at(68, 1.1), pop(1.2), 0.6), put(at(68, 1.15), chime((84, 88), 0.08), 0.3))
C[69] = lambda: (bed_on(69, 'stream', 0.7), [put(at(69, 0.3 + i * 0.6), chirp_bird((i % 2) - 0.5), 0.5) for i in range(4)], put(at(69, 0.3), pop(0.9), 0.5))
C[70] = lambda: (bed_on(70, 'space', 1.0), put(at(70), whoosh(1.0, 300, 3000), 0.5))
C[71] = lambda: (bed_on(71, 'wind', 0.8), put(at(71, 0.2), pop(1.1), 0.7))
C[72] = lambda: (bed_on(72, 'stream', 0.6), put(at(72, 0.2), pop(0.9), 0.7), put(at(72, 0.6), chirp_bird(0.6), 0.5))
C[73] = lambda: (bed_on(73, 'wind', 1.0), put(at(73, dur(73) * 0.45), chatter(dur(73) * 0.55 + 0.2), 1.0), put(at(73, dur(73) * 0.45), boing(), 0.25))
C[74] = lambda: (put(at(74), downer(dur(74), 1200, 150), 0.4), bed_on(74, 'hum', 0.6))
C[75] = lambda: (put(at(75, 0.2), riser(0.6, 300, 1500), 0.4), put(at(75, 0.5), pop(1.0), 0.6))
C[76] = lambda: (bed_on(76, 'wind', 1.0), put(at(76, 0.2), chatter(dur(76)), 0.9))
C[77] = lambda: (bed_on(77, 'wind', 0.6), put(at(77, 0.3), whoosh(0.5, 400, 3000), 0.6), put(at(77, 0.8), chime((72, 76, 79), 0.12), 0.25))
C[78] = lambda: (put(at(78, 0.05), bell(mtof(45), 3.0)[:, None].repeat(2, 1) * 0.5, 1.0), put(at(78), crickets(dur(78) + 0.3), 1.0))
C[79] = lambda: bed_on(79, 'waterfall', 1.0)
C[80] = lambda: bed_on(80, 'stream', 1.2, until=83, fo=0.6)
C[81] = lambda: put(at(81), pop(1.1), 0.5)
C[82] = lambda: put(at(82), sparkle(5, 2093), 0.4)
C[83] = lambda: put(at(83, 0.2), whoosh(1.2, 2000, 200), 0.4)
C[84] = lambda: (put(at(84, 0.3), chime((83, 88), 0.13), 0.7), put(at(84, 0.3), pop(1.2), 0.4))
for n in sorted(C):
    C[n]()


# ---------------- music ----------------
mus = np.zeros((N, 2))


def m_put(time, x, gain=1.0, pan=0.0):
    s = int(time * SR)
    if s >= N:
        return
    if x.ndim == 1:
        x = st(x, pan)
    e = min(N, s + len(x))
    mus[s:e] += x[:e - s] * gain


def section(t0, t1, prog, bpm, style, level=1.0, octave=3):
    beat = 60 / bpm
    bar = beat * 4
    t, i = t0, 0
    while t < t1 - 0.05:
        ch = chord(prog[i % len(prog)], octave)
        length = min(bar, t1 - t)
        m_put(t, pad([mtof(m + 12) for m in ch], length + 0.4, bright=5), 0.16 * level)
        root = mtof(ch[0] - 12)
        for b in range(8):
            bt = t + b * beat / 2
            if bt >= t1:
                break
            k = (bt - t0) / max(1e-3, t1 - t0)
            if style in ('tense', 'dark', 'cold'):
                if style != 'cold' or b % 4 == 0:
                    m_put(bt, bass(root, beat * 0.45), (0.35 + 0.25 * k) * level)
                if style == 'tense':
                    m_put(bt, hat(), (0.12 + 0.2 * k) * level, 0.3)
                    if b % 4 == 0 and k > 0.25:
                        m_put(bt, kick(), 0.5 * level)
                if style == 'dark' and b % 4 == 0:
                    m_put(bt, kick(), 0.45 * level)
                if style == 'dark' and b % 8 == 4 and k > 0.4:
                    m_put(bt, snare(), 0.18 * level, -0.2)
            if style in ('clever', 'warm'):
                if b % 2 == 0:
                    m_put(bt, bass(root, beat * 0.8), 0.4 * level)
                arp = [ch[0] + 12, ch[1] + 12, ch[2] + 12, ch[1] + 24]
                m_put(bt, pluck(mtof(arp[b % 4]), 0.5), 0.22 * level, (b % 2 - 0.5) * 0.6)
                if style == 'clever':
                    if b % 4 == 0:
                        m_put(bt, kick(), 0.5 * level)
                    if b % 4 == 2:
                        m_put(bt, snare(), 0.22 * level)
                    m_put(bt, hat(), 0.15 * level, 0.3)
            if style == 'curious':
                if b % 2 == 0:
                    m_put(bt, pluck(mtof([ch[0] + 12, ch[2] + 12, ch[1] + 24, ch[2] + 12][(b // 2) % 4]), 0.3, decay=14), 0.3 * level)
                if b in (0, 5):
                    m_put(bt, bell(mtof(ch[2] + 24), 1.0), 0.06 * level, 0.4)
            if style == 'cold' and b % 4 == 2:
                m_put(bt, bell(mtof(ch[1] + 24), 1.2), 0.05 * level, -0.4)
        t += bar
        i += 1


s = lambda n: SH[n][0]
section(0.0, s(12), ['Am', 'F', 'Dm', 'E'], 96, 'tense', 0.7)          # quiet unease
section(s(12), s(28), ['Am', 'F', 'Dm', 'E'], 112, 'tense', 1.0)       # countdown, panic
section(s(28), s(30), ['Am'], 60, 'cold', 0.6)                          # relief, underwater
section(s(30), s(46), ['Dm', 'Bb', 'Gm', 'A'], 100, 'dark', 0.85)      # still water runs out
section(s(46), s(55), ['Dm', 'Bb', 'Gm', 'A'], 118, 'dark', 1.0)       # the city fails
section(s(55), s(63), ['C', 'G', 'Am', 'F'], 116, 'clever', 0.9)       # people are clever
section(s(63) + 0.35, s(73), ['Em', 'C', 'G', 'D'], 104, 'curious', 0.9)  # it gets stranger
section(s(73), s(78), ['Em', 'C', 'Am', 'B'], 80, 'cold', 0.8)         # the catch
section(s(78), TOTAL - 0.4, ['F', 'C', 'G', 'C'], 92, 'warm', 0.8)      # survivors
m_put(TOTAL - 2.3, pad([mtof(m) for m in (60, 64, 67, 72)], 2.6), 0.25)  # final C under the button
# make the scratch stop the music dead
a, b = int(s(63) * SR), int((s(63) + 0.35) * SR)
mus[a:b] *= np.linspace(1, 0, b - a)[:, None] ** 4
mus[b - int(0.02 * SR):b] = 0
mus[int(TOTAL * SR):] = 0
mus = fade(mus, 0.5, 1.0)


# ---------------- mix ----------------
def main():
    narration, vin, vout = sys.argv[1:4]
    stems = sys.argv[sys.argv.index('--stems') + 1] if '--stems' in sys.argv else tempfile.mkdtemp()
    os.makedirs(stems, exist_ok=True)
    m_path, s_path = os.path.join(stems, 'music.wav'), os.path.join(stems, 'sfx.wav')
    wavfile.write(m_path, SR, (norm(mus, 0.89) * 32767).astype(np.int16))
    wavfile.write(s_path, SR, (np.clip(sfx * 0.8, -1, 1) * 32767).astype(np.int16))
    fc = (
        '[1:a]aresample=48000,aformat=channel_layouts=stereo,apad,asplit=2[v][sc];'
        '[2:a]volume=0.30[m];'
        '[m][sc]sidechaincompress=threshold=0.02:ratio=8:attack=15:release=350:makeup=1[md];'
        '[3:a]volume=0.19[fx];'
        '[v][md][fx]amix=inputs=3:normalize=0:duration=shortest,loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000,alimiter=limit=0.89:level=0,'
        f'atrim=0:{TOTAL:.3f}[out]'
    )
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', vin, '-i', narration, '-i', m_path, '-i', s_path,
                    '-filter_complex', fc, '-map', '0:v', '-map', '[out]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k',
                    '-movflags', '+faststart', '-t', f'{TOTAL:.3f}', vout], check=True)
    print(f'{vout}: music + {len(C)} SFX cues, {TOTAL:.2f} s')


if __name__ == '__main__':
    main()
