"""So đường cao độ trước và sau xử lý, và cho máy chép lời lại. python so-cao-do.py <ja|zh> <vào.wav> <ra.mp3> [cặp nữa…]
In: độ lệch lớn nhất giữa hai đường (nửa cung, sau khi trừ phần dời đều) và hệ số tương quan. Lệch dưới 1 nửa cung là thanh điệu, trọng âm còn nguyên."""
import sys, warnings; warnings.filterwarnings('ignore'); import numpy as np, librosa
def duong(f): x, s = librosa.load(f, sr=24000); x, _ = librosa.effects.trim(x, top_db=30); g, _, _ = librosa.pyin(x, fmin=80, fmax=1000, sr=s, hop_length=240); return 12 * np.log2(g)
a = sys.argv[2:]
for v, r in zip(a[::2], a[1::2]):
    A, B = duong(v), duong(r); tot = None
    for d in range(-10, 60): # tệp ra có hai tiếng tít ở đầu: dò chỗ khớp
        n = min(len(A), len(B) - max(d, 0)); 
        if d < 0 or n < 40: continue
        x, y = A[:n], B[d:d + n]; k = ~np.isnan(x) & ~np.isnan(y)
        if k.sum() < 30: continue
        e = (y - x)[k]; e = e - np.median(e); c = np.corrcoef(x[k], y[k])[0, 1]
        if tot is None or c > tot[0]: tot = (c, np.percentile(np.abs(e), 95), np.median((y - x)[k]), d)
    print(r.split('/')[-1], 'tương quan %.3f · lệch (95%%) %.2f nửa cung · dời %.1f' % tot[:3] if tot else 'không khớp được')
