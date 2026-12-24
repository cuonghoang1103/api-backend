"""Tiếng cửa ba tiệm: chuông đồng, cổng soát vé, rèm vải. Tự tổng hợp, không dùng mẫu của ai."""
import numpy as np, soundfile as sf, subprocess, os
from scipy.signal import butter, sosfiltfilt
S = 44100; r = np.random.default_rng(7); os.makedirs('ra', exist_ok=True); t = lambda d: np.arange(int(S * d)) / S
def chuong(f, d, a): x = t(d); return a * sum(k * np.sin(2 * np.pi * f * m * x) * np.exp(-x * g) for m, k, g in ((1, 1, 6), (2.76, .5, 9), (5.4, .28, 15), (8.9, .12, 24)))
def dat(o, x, luc): i = int(luc * S); o[i:i + len(x)] += x[:max(0, len(o) - i)]
def ghi(ten, o): o = o / np.abs(o).max() * .5; o[-800:] *= np.linspace(1, 0, 800); sf.write('t.wav', o, S); subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', 't.wav', '-ac', '1', '-b:a', '64k', f'ra/cua-{ten}.mp3'], check=True)
o = np.zeros(int(S * 1.2)); [dat(o, chuong(f, .7, a), l) for f, a, l in ((2093, 1, .16), (2637, .8, .24), (2093, .55, .36), (3136, .4, .47))]; ghi('en', o)
o = np.zeros(int(S * .7)); [dat(o, np.sin(2 * np.pi * f * t(.075)) * np.sin(np.pi * np.linspace(0, 1, len(t(.075)))) ** .5, l) for f, l in ((1760, .16), (2349, .26))]; n = sosfiltfilt(butter(2, [300, 1400], 'band', fs=S, output='sos'), r.normal(size=int(S * .16))); dat(o, n * np.hanning(len(n)) * 1.1, .30); ghi('ja', o)
o = np.zeros(int(S * .8)); n = sosfiltfilt(butter(2, [900, 5200], 'band', fs=S, output='sos'), r.normal(size=int(S * .42))); dat(o, n * np.hanning(len(n)) ** 1.4, .14); [dat(o, chuong(1318, .5, .16), l) for l in (.2, .31)]; ghi('zh', o)
