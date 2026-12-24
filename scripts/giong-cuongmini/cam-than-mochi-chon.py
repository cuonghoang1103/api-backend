"""Làm chất robot cho mọi lần thu của Mochi, cho máy chép lời, xếp hạng từng câu. python chon.py lam | nghe"""
import glob, json, os, re, sys, warnings, difflib; warnings.filterwarnings('ignore'); sys.path.insert(0, '..')
viec = {v['ten']: v['chu'] for v in json.load(open('mochi.json'))}
if sys.argv[1] == 'lam':
    import robot, librosa, numpy as np; os.makedirs('mochi-thu', exist_ok=True); so = json.load(open('mochi-do.json')) if os.path.exists('mochi-do.json') else {}
    for t in viec:
        w, r = f'mochi-goc/{t}.wav', f'mochi-thu/{t}.mp3'
        if not os.path.exists(w) or os.path.exists(r): continue
        try: robot.lam('en', w, r, tit=False)
        except Exception as e: print('HỎNG', t, e); continue
        x, s = librosa.load(r, sr=24000); y, _ = librosa.effects.trim(x, top_db=32); g = librosa.pyin(y, fmin=120, fmax=1000, sr=s)[0]; g = g[~np.isnan(g)]
        so[t] = [round(len(y) / s, 2), round(float(12 * np.log2(np.percentile(g, 95) / np.percentile(g, 5))), 1) if len(g) > 4 else 0, int(np.median(g)) if len(g) else 0]
    json.dump(so, open('mochi-do.json', 'w'))
else:
    from faster_whisper import WhisperModel; m = WhisperModel('small.en', device='cpu', compute_type='int8', cpu_threads=4); so = json.load(open('mochi-do.json')); ng = json.load(open('mochi-nghe.json')) if os.path.exists('mochi-nghe.json') else {}; c = lambda s: re.sub(r"[^a-z' ]", ' ', s.lower()).split()
    for t in viec:
        if t not in so or t in ng: continue
        s, _ = m.transcribe(f'mochi-thu/{t}.mp3', beam_size=5); n = ' '.join(x.text.strip() for x in s); print(t.ljust(16), *so[t], '|', viec[t], '|', n, '|', round(difflib.SequenceMatcher(None, c(viec[t]), c(n)).ratio(), 2), flush=True); ng[t] = n; json.dump(ng, open('mochi-nghe.json', 'w'))
