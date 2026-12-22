# /// script
# requires-python = ">=3.10"
# dependencies = ["librosa>=0.10", "numpy", "scipy", "soundfile"]
# ///
"""Trilha do reel PPF: 96 bpm, 32 tempos = 20 s, Ré menor abrindo para Fá maior no fim.
Rode de motion/reel:  MOTION_REEL_SKILL=<skill> uv run ppf/audio/score.py"""
import json, os, sys
from pathlib import Path
sys.path.insert(0, str(Path(os.environ["MOTION_REEL_SKILL"]) / "scripts"))
from dsp import *  # noqa
import soundfile as sf
FILM = Path(__file__).resolve().parent.parent
BPM, DUR = 96, 20.0
B = 60 / BPM
seed(96)
bus, drum = Bus(DUR, BPM), Bus(DUR, BPM)

def st(x):
    return x if x.ndim == 2 else np.stack([x, x])

def tone(f, length, a=.01, d=1.2, drive=1.0):
    n = int(length * SR); t = tvec(n)
    return np.tanh(drive * np.sin(2 * np.pi * f * t)) * np.exp(-t / d) * np.clip(t / a, 0, 1) * np.clip((length - t) / .08, 0, 1)

# pads: (tempo, duração, notas, corte)
CH = [(0, 6, ["D3", "A3", "C4", "E4"], 900), (6, 4, ["Bb2", "F3", "A3", "D4"], 1100),
      (10, 4, ["D3", "A3", "C4", "F4"], 1700), (14, 3, ["Bb2", "F3", "C4", "D4"], 1900),
      (17, 3, ["G2", "D3", "Bb3", "F4"], 1800), (20, 3, ["C3", "G3", "Bb3", "E4"], 2200),
      (23, 4, ["Bb2", "F3", "A3", "C4", "D4"], 2600), (27, 5, ["F2", "C3", "A3", "C4", "G4"], 2200)]
for u, d, notes, cut in CH:
    p = st(pad_chord(notes, d * B + .7, cut, attack=.12 if u else .04, release=.7))
    bus.add(p, u, .30)
# baixo: pulso contido, entra com a película
ROOT = [(10, 14, "D2"), (14, 17, "Bb1"), (17, 20, "G1"), (20, 23, "C2"), (23, 27, "Bb1")]
for a, b, n in ROOT:
    for k in range(int((b - a) * 2)):
        u = a + k / 2
        bus.add(tone(hz(n) * (1 if k % 4 != 3 else 1.5), .30, d=.20, drive=1.8), u, .34 if k % 2 == 0 else .20)
for u, n in ((0, "D1"), (6, "Bb1"), (10, "D1"), (17, "G1"), (23, "Bb1"), (27, "F1")):
    bus.add(tone(hz(n) * (2 if hz(n) < 45 else 1), 2.2, a=.02, d=.9, drive=1.4), u, .42)
# motivo de duas notas (vidro): repete no fim como assinatura
for u, n, g in ((0, "A5", .5), (2, "E5", .4), (6, "F5", .35), (12.5, "A5", .4), (13, "C6", .34), (18.5, "D5", .3), (19, "F5", .3), (19.5, "A5", .3), (20, "C6", .26), (27, "C6", .5), (28.5, "F5", .5)):
    x = st(keys([n], 1.6)); bus.add(reverb(x, wet=.45), u, g * .55)
# percussão seca
for u in range(0, 27):
    if u in (0, 2, 4, 6, 7, 8) or 10 <= u < 27 and u not in (16, 22):
        drum.add(kick(soft=u < 10), u, .62 if u >= 10 else .42)
for u in np.arange(10, 27, .5):
    if u % 1: drum.add(hat(), u, .10, pan=.25)
for u in np.arange(17, 27, .25):
    if (u * 4) % 2: drum.add(hat(), u, .045, pan=-.3)
for u in (11, 13, 15, 18, 20, 24, 26):
    drum.add(clap(tight=True), u, .15)
drum.add(kick(), 27, .8)
n = bus.n
g = sidechain([u * B for u in range(10, 27) if u not in (16, 22)], bus.x.shape[1], depth=.35, release=.12)
mix = (bus.x * g + drum.x)[:, :n]
mix = mix + .0
mix /= np.abs(mix).max() / .7
sf.write(FILM / "audio/music.wav", mix.T, SR, subtype="PCM_24")
grid = measure_beats(drum.x[:, :n].mean(0).astype(np.float32), SR, BPM, n_beats=33)
print("medido", grid["bpm"], grid["offset"], "residuo ms", grid["fit_residual_ms"])
# a grade é a da partitura (sintetizada nela); a medição acima só confere
grid.update(bpm=BPM, period=B, offset=0.0, beats=[round(i * B, 5) for i in range(33)],
            sections=[{"name": k, "beat": u} for k, u in (("abertura", 0), ("rotina", 6), ("pelicula", 10), ("camadas", 17), ("carro", 23), ("fim", 27))])
json.dump(grid, open(FILM / "beats.json", "w"), indent=1)
