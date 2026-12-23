"""Biến giọng đọc thường thành giọng CuongMini. python robot.py <kiểu bit|mochi|pixel> <vào.wav> <ra.mp3>"""
import sys, subprocess, tempfile, os, numpy as np, librosa, soundfile as sf
from scipy.ndimage import gaussian_filter1d
from scipy.signal import butter, sosfiltfilt
SR = 24000
KIEU = {  # f0: cao độ giữa muốn có (Hz) · than: thu nhỏ "thân" bao nhiêu nửa cung (dời formant; nhỏ người thì cao) · toc: tốc độ · voc: phần giọng máy (0..1) · vong: ring-mod · luoc: chút vang kim loại · buoc: làm tròn cao độ theo mấy nửa cung
    'bit':   dict(f0=335, than=4.0, toc=1.03, voc=.30, vong=.10, hz=58, luoc=.18, buoc=1.0, keu=(988, 1319)),
    'mochi': dict(f0=290, than=3.0, toc=.96, voc=.18, vong=.0, hz=0, luoc=.08, buoc=1.0, keu=(784, 1047)),
    'pixel': dict(f0=410, than=5.0, toc=1.06, voc=.60, vong=.08, hz=74, luoc=.12, buoc=2.0, keu=(1175, 1568)),
}
def rb(x, nua, toc, than):
    with tempfile.TemporaryDirectory() as d:
        sf.write(f'{d}/a.wav', x, SR); subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f'{d}/a.wav', '-af', f'rubberband=pitch={2**(nua/12):.5f}:tempo={toc}:formant={than}:transients=smooth:pitchq=quality', '-ar', str(SR), f'{d}/b.wav'], check=True); return sf.read(f'{d}/b.wav')[0].astype(np.float32)
def nang(x, k):
    """Nâng tới đúng cao độ muốn có: một phần dời cả thân giọng (nhỏ người), phần còn lại chỉ đổi cao độ, giữ nguyên hình chữ."""
    f0, _, _ = librosa.pyin(x, fmin=70, fmax=500, sr=SR); tong = min(15.0, max(k['than'], 12 * np.log2(k['f0'] / float(np.nanmedian(f0)))))
    y = rb(x, tong - k['than'], 1.0, 'preserved') if tong - k['than'] > .3 else x; return rb(y, k['than'], k['toc'], 'shifted')
def vocoder(x, buoc):
    """Giữ hình phổ (chữ) của x, thay nguồn rung bằng sóng răng cưa có cao độ làm tròn theo nốt; chỗ gió (s, t, f) thì giữ tiếng gốc."""
    n, h = 1024, 256; f0, co, _ = librosa.pyin(x, fmin=110, fmax=750, sr=SR, frame_length=2048, hop_length=h); g = np.nan_to_num(f0, nan=0.0); m = np.nanmedian(f0) if np.isfinite(f0).any() else 300
    not_ = np.where(g > 0, 440 * 2 ** (np.round(12 * np.log2(np.maximum(g, 1) / 440) / buoc) * buoc / 12), m); not_ = gaussian_filter1d(not_, .8)
    t = np.interp(np.arange(len(x)), np.arange(len(not_)) * h, not_); pha = np.cumsum(t / SR); song = sum(np.sin(2 * np.pi * k * pha) / k ** .6 for k in range(1, 22) if k * m < 10500)
    X = librosa.stft(x, n_fft=n, hop_length=h); C = librosa.stft(song.astype(np.float32), n_fft=n, hop_length=h); bao = lambda S: gaussian_filter1d(np.abs(S), 5, axis=0) + 1e-6
    Y = C / bao(C) * bao(X); kl = min(X.shape[1], len(co)); huu = gaussian_filter1d(co[:kl].astype(float), 1.2); Y = Y[:, :kl] * huu + X[:, :kl] * (1 - huu); return librosa.istft(Y, hop_length=h, length=len(x))
def loc(x, a, b): return sosfiltfilt(butter(3, [a, b], 'band', fs=SR, output='sos'), x)
def keu(nots, to=.10):
    """Hai tiếng tít nhỏ mở đầu."""
    r = []
    for i, f in enumerate(nots): n = int(SR * (.055 if i == 0 else .085)); t = np.arange(n) / SR; r += [np.sin(2 * np.pi * (f * t + 60 * t * t)) * np.sin(np.pi * np.arange(n) / n) ** .7 * to, np.zeros(int(SR * .012))]
    return np.concatenate(r + [np.zeros(int(SR * .05))])
def lam(kieu, vao, ra, tit=True):
    k = KIEU[kieu]; x, sr = sf.read(vao); x = x if x.ndim == 1 else x.mean(1); x = librosa.resample(x, orig_sr=sr, target_sr=SR) if sr != SR else x
    x, _ = librosa.effects.trim(x, top_db=34); x = np.concatenate([np.zeros(600), x, np.zeros(2400)]).astype(np.float32); y = nang(x, k)
    if k['voc']: v = vocoder(y, k['buoc']); v *= np.sqrt((y ** 2).mean() / ((v ** 2).mean() + 1e-9)); y = (1 - k['voc']) * y + k['voc'] * v
    if k['vong']: y = (1 - k['vong']) * y + k['vong'] * 1.6 * y * np.sin(2 * np.pi * k['hz'] * np.arange(len(y)) / SR)
    d = int(.0062 * SR); e = np.concatenate([np.zeros(d), y[:-d]]); y = loc(y + k['luoc'] * e, 170, 9800); y = y / np.abs(y).max() * .8; y = np.concatenate([keu(k['keu']), y]) if tit else y
    with tempfile.TemporaryDirectory() as t: sf.write(f'{t}/a.wav', y, SR); subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f'{t}/a.wav', '-af', 'loudnorm=I=-17:TP=-1.5:LRA=7', '-ar', '44100', '-ac', '1', '-b:a', '64k', ra], check=True)
if __name__ == '__main__': lam(*sys.argv[1:4])
