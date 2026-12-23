# Finds single-frame flashes: a block that differs from BOTH neighbours while the neighbours agree with each other.
# usage: python3 flashcheck.py <frames dir>
import sys, glob, numpy as np
from PIL import Image
from concurrent.futures import ProcessPoolExecutor
fs = sorted(glob.glob(sys.argv[1] + '/element-*.jpeg'))
def load(p):
    im = Image.open(p); im.draft('RGB', (270, 480)); return np.asarray(im.convert('RGB').resize((54, 96), Image.BOX), dtype=np.int16)
if __name__ == '__main__':
    with ProcessPoolExecutor(3) as ex: A = np.stack(list(ex.map(load, fs, chunksize=32)))
    d = lambda a, b: np.abs(a - b).max(-1)
    out = []
    for i in range(1, len(A) - 1):
        bad = (d(A[i], A[i-1]) > 22) & (d(A[i], A[i+1]) > 22) & (d(A[i-1], A[i+1]) < 10)
        if bad.sum() >= 12: out.append((i, int(bad.sum())))
    print(sys.argv[1], len(A), 'frames; flashes:', out)
