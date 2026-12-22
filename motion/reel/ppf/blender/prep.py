"""Leva os quadros do Blender para ppf/plates/0000..0599.jpg em 1080x1920, com a correção de luz.
Quadro que falta repete o anterior. O fim da cena F fica parado (film.js aproxima por cima).
uso: python3 prep.py PASTA_DOS_QUADROS PASTA_SAIDA [CENAS]"""
import os, shutil, subprocess, sys, tempfile
from pathlib import Path

src, out = Path(sys.argv[1]).resolve(), Path(sys.argv[2])
only = sys.argv[3] if len(sys.argv) > 3 else 'ABCDEF'
CUT = {'A': (0, 113), 'B': (113, 188), 'C': (188, 319), 'D': (319, 432), 'E': (432, 507), 'F': (507, 600)}
GRADE = 'eq=gamma=1.16:contrast=1.03:saturation=1.10,scale=1080:1920:flags=lanczos,unsharp=5:5:0.35:3:3:0'
out.mkdir(parents=True, exist_ok=True)
for cena in only:
    a, b = CUT[cena]
    tmp, last, reais = Path(tempfile.mkdtemp()), None, 0
    for f in range(a, b):
        q = src / f'{f:04d}.jpg'
        if q.exists(): last, reais = q, reais + 1
        if last is None: sys.exit(f'cena {cena}: falta o primeiro quadro ({q})')
        os.symlink(last, tmp / f'{f - a:04d}.jpg')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-framerate', '30', '-i', f'{tmp}/%04d.jpg', '-vf', GRADE,
                    '-start_number', str(a), '-q:v', '2', f'{out}/%04d.jpg'], check=True)
    shutil.rmtree(tmp)
    print(cena, reais, 'quadros reais de', b - a)
