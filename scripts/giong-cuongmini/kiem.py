"""Cho máy chép lời lại từng câu đã xử lý (faster-whisper small.en), in câu nào lệch chữ. Chạy sau xu-ly.py."""
import json, os, re, difflib; from faster_whisper import WhisperModel
cau = json.load(open('cau-en.json')); m = WhisperModel('small.en', device='cpu', compute_type='int8', cpu_threads=4); c = lambda s: re.sub(r"[^a-z' ]", '', s.lower().replace('’', "'")).split()
for t, chu in cau.items():
    f = f'ra-en/{t}.mp3'
    if not os.path.exists(f): print('THIẾU', t); continue
    s, i = m.transcribe(f, beam_size=5); n = ' '.join(x.text.strip() for x in s); k = difflib.SequenceMatcher(None, c(chu), c(n)).ratio(); print('OK ' if k > .99 else 'XEM', t, round(i.duration, 2), '' if k > .99 else f'{chu} | {n}')
