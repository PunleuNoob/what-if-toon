"""Re-time a rough transcript against the real audio.

Speech time (audio minus silences) is shared out across transcript segments in proportion to
their length in characters; each boundary then snaps to the nearest detected pause.
Writes JSON: [{"t0": rough start, "t1": rough end, "a0": aligned start, "a1": aligned end, "text": ...}]
Usage: python3 align.py narration.mp3 transcript.txt out.json
"""
import json, re, subprocess, sys

audio, tx, out = sys.argv[1:4]
log = subprocess.run(["ffmpeg", "-i", audio, "-af", "silencedetect=noise=-35dB:d=0.2", "-f", "null", "-"],
                     capture_output=True, text=True).stderr
dur = float(re.search(r"Duration: (\d+):(\d+):([\d.]+)", log).groups()[2]) + 60 * int(re.search(r"Duration: (\d+):(\d+)", log).group(2))
starts = [float(x) for x in re.findall(r"silence_start: ([\d.]+)", log)]
ends = [float(x) for x in re.findall(r"silence_end: ([\d.]+)", log)]
sil = list(zip(starts, ends + [dur] * (len(starts) - len(ends))))
segs = []
for line in open(tx):
    m = re.match(r"\[(\d+):([\d.]+)-(\d+):([\d.]+)\]\s*(.*)", line.strip())
    if m:
        segs.append({"t0": int(m[1]) * 60 + float(m[2]), "t1": int(m[3]) * 60 + float(m[4]), "text": m[5]})

# speech intervals
speech, cur = [], 0.0
for s0, s1 in sil:
    if s0 > cur: speech.append((cur, s0))
    cur = s1
if cur < dur: speech.append((cur, dur))
total = sum(b - a for a, b in speech)

def at_speech(x):  # speech-time -> absolute time
    for a, b in speech:
        if x <= b - a: return a + x
        x -= b - a
    return speech[-1][1]

chars = [max(1, len(re.sub(r"\W", "", s["text"]))) for s in segs]
cum, acc = [0.0], 0
for c in chars:
    acc += c; cum.append(acc / sum(chars))
bounds = [at_speech(f * total) for f in cum]
# snap interior boundaries to a nearby pause midpoint
mids = [(a + b) / 2 for a, b in sil]
for i in range(1, len(bounds) - 1):
    near = min(mids, key=lambda m: abs(m - bounds[i]))
    if abs(near - bounds[i]) < 0.7 and bounds[i - 1] < near: bounds[i] = near
bounds[0] = speech[0][0]
for i, s in enumerate(segs):
    s["a0"], s["a1"] = round(bounds[i], 3), round(max(bounds[i + 1], bounds[i] + 0.2), 3)
json.dump({"duration": dur, "segments": segs}, open(out, "w"), indent=1)
print(f"{len(segs)} segments, audio {dur:.2f}s, speech {total:.2f}s")
for s in segs[:6] + segs[-3:]: print(f"{s['t0']:7.2f} -> {s['a0']:7.2f}  {s['text']}")
