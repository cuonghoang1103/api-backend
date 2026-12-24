"""Cắt câu ngắn ra khỏi câu dài và cho máy chép lại từng bản, so cả dấu thanh. python cat.py (venv long-tieng)"""
import glob, json, os, re, sys, unicodedata, warnings, difflib; warnings.filterwarnings('ignore'); import numpy as np, soundfile as sf, librosa
T = json.load(open('goc.json')); from collections import namedtuple; Tu = namedtuple('Tu', 'word start end p'); C = {c[0]: c for c in json.load(open('cau.json'))}; os.makedirs('cau', exist_ok=True)
chuan = lambda s: re.sub(r'\s+', ' ', re.sub(r'[^\w ]', ' ', unicodedata.normalize('NFC', s.lower()))).strip()
dich = lambda f: [Tu(*w) for w in T[f]]
for f in sorted(glob.glob('goc/*.wav')):
    t = os.path.basename(f)[:-4]; i = t.split('@')[0]
    x, sr = sf.read(f); c = C[i]; muon = chuan(c[2])
    if c[3]:
        W = dich(f); n = len(muon.split()); ds = [chuan(w.word) for w in W]; tot = max(range(max(1, len(ds) - n + 1)), key=lambda k: difflib.SequenceMatcher(None, ds[k:k + n], muon.split()).ratio() - abs(k - 7) * .01) if len(ds) >= n else 0
        a, b = W[tot].start, W[min(len(W) - 1, tot + n - 1)].end
        # dời hai mép về chỗ im nhất ngay cạnh, để không xén phụ âm
        r = librosa.feature.rms(y=x.astype(np.float32), frame_length=480, hop_length=120)[0]; k = lambda s: int(s * sr / 120)
        lo, hi = max(0, k(a - .28)), k(a + .06); A = lo + int(np.argmin(r[lo:hi + 1])); lo, hi = k(b - .08), min(len(r) - 1, k(b + .32)); B = lo + int(np.argmin(r[lo:hi + 1])); x = x[A * 120:B * 120 + 480]
    _, (u, w_) = librosa.effects.trim(x.astype(np.float32), top_db=30, frame_length=480, hop_length=120); y = x[max(0, u - int(.045 * sr)):w_ + int(.05 * sr)].astype(np.float32); v = np.concatenate([np.zeros(int(.02 * sr)), y, np.zeros(int(.06 * sr))]); n = int(.012 * sr); v[int(.02 * sr):int(.02 * sr) + n] *= np.linspace(0, 1, n); sf.write(f'cau/{t}.wav', v, sr)
    print(t.ljust(26), round(len(y) / sr, 2), flush=True)
