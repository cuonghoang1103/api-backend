"""Xử lý một đợt câu tiếng Anh từ sinh.py rồi cho máy chép lời lại (chỉ câu mới). python lam-dot.py <lam|nghe> <danh-sach.json>. Bước lam cần librosa, bước nghe cần faster-whisper."""
import json, os, re, sys, difflib, warnings; warnings.filterwarnings('ignore'); sys.path.insert(0, '.')
cau = {c['ten']: c['chu'] for c in json.load(open(sys.argv[2]))}; os.makedirs('ra-dot', exist_ok=True)
if sys.argv[1] == 'lam':
    import robot
    for t in cau:
        w, r = f'en/{t}.wav', f'ra-dot/{t}.mp3'
        if os.path.exists(w) and (not os.path.exists(r) or os.path.getmtime(w) > os.path.getmtime(r)): robot.lam('en', w, r)
    print(len(os.listdir('ra-dot')))
else:
    from faster_whisper import WhisperModel
    m = WhisperModel('small.en', device='cpu', compute_type='int8', cpu_threads=2); c = lambda s: re.sub(r"[^a-z' ]", '', s.lower().replace('’', "'")).split(); xong = json.load(open('da-nghe.json')) if os.path.exists('da-nghe.json') else {}
    for t, chu in cau.items():
        f = f'ra-dot/{t}.mp3'
        if not os.path.exists(f) or xong.get(t) == os.path.getmtime(f): continue
        s, i = m.transcribe(f, beam_size=5); n = ' '.join(x.text.strip() for x in s); k = difflib.SequenceMatcher(None, c(chu), c(n)).ratio(); print('OK ' if k > .99 else 'XEM', t, round(i.duration, 2), '' if k > .99 else f'{chu} | {n}', flush=True); xong[t] = os.path.getmtime(f)
    json.dump(xong, open('da-nghe.json', 'w'))
