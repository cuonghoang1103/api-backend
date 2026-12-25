"""Bốn chất giọng. Mọi phép dời cao độ đều ĐỀU cả câu nên hình dấu thanh giữ nguyên; riêng C nhấc nhẹ 1,2 nửa cung ở cuối câu. python chat.py <a|b|c|d> <vào> <ra> (venv chatterbox)"""
import sys, warnings; warnings.filterwarnings('ignore'); import os; sys.path.insert(0, os.path.expanduser('~/giong-cuongmini')); import numpy as np, librosa, soundfile as sf, subprocess, tempfile, robot
SR = 24000
def loc(x, af):
    with tempfile.TemporaryDirectory() as d: sf.write(f'{d}/a.wav', x, SR); subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f'{d}/a.wav', '-af', af, '-ar', str(SR), f'{d}/b.wav'], check=True); return sf.read(f'{d}/b.wav')[0].astype(np.float32)
giua = lambda x: float(np.nanmedian(librosa.pyin(x, fmin=70, fmax=800, sr=SR)[0]))
def nang(x, than, f0, toc=1.):
    """than: nâng cả hình tiếng (nửa cung); f0: cao độ giữa muốn có, phần còn thiếu nâng mà giữ hình tiếng, tối đa 6 nửa cung."""
    k = 2 ** (than / 12); r = 2 ** (float(np.clip(12 * np.log2(f0 / giua(x)) - than, 0, 6)) / 12); af = f'asetrate={int(SR * k)},aresample={SR},atempo={toc / k:.5f}'
    if r > 1.01: af = f'rubberband=pitch={r:.5f}:formant=preserved:transients=crisp:window=short:pitchq=quality,' + af
    return loc(x, af)
def nhac_cuoi(x, nua=1.2, dai=.28):
    """Đọc nhanh dần rất nhẹ ở cuối câu cho giọng vống lên: hình dấu thanh vẫn còn vì chỉ cộng một đường thoải."""
    n = len(x); d = min(int(dai * SR), n // 2); buoc = np.ones(n); buoc[n - d:] = 2 ** (nua * np.sin(np.linspace(0, np.pi / 2, d)) / 12); vi = np.cumsum(buoc) - 1; vi = vi[vi < n - 1]; return np.interp(vi, np.arange(n), x).astype(np.float32)
KIEU = {'a': dict(than=5, f0=300, vang=.10), 'b': dict(than=1.5, f0=350, vang=.04), 'c': dict(than=1, f0=330, toc=1.06, vang=.06, cuoi=True, sang=True), 'd': dict(than=0, f0=245, vang=0)}
def lam(kieu, vao, ra):
    k = KIEU[kieu]; x, sr = sf.read(vao); x = librosa.resample(x.astype(np.float32), orig_sr=sr, target_sr=SR) if sr != SR else x.astype(np.float32); y = nang(x, k['than'], k['f0'], k.get('toc', 1.))
    if k.get('cuoi'): y = nhac_cuoi(y)
    if k['vang']: d = int(.0062 * SR); y = y + k['vang'] * np.concatenate([np.zeros(d), y[:-d]])
    y = robot.loc(y, 140 if kieu == 'd' else 170, 10500); y = y / np.abs(y).max() * .8; eq = 'treble=g=3:f=4500,' if k.get('sang') else 'treble=g=1.5:f=5000,'
    with tempfile.TemporaryDirectory() as t: sf.write(f'{t}/a.wav', y, SR); subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f'{t}/a.wav', '-af', eq + 'apad=pad_dur=0.1,loudnorm=I=-17:TP=-1.5:LRA=7', '-ar', '44100', '-ac', '1', '-b:a', '80k', ra], check=True)
if __name__ == '__main__': lam(*sys.argv[1:4])
