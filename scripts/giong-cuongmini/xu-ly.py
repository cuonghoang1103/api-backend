"""Xử lý câu tiếng Anh thành giọng Mochi rồi cho máy chép lời lại, in câu nào lệch."""
import json, os, re, sys; sys.path.insert(0, '.'); import subprocess, warnings; warnings.filterwarnings('ignore')
import robot
cau = {c['ten']: c['chu'] for f in ('en.json', 'en2.json') for c in json.load(open(f)) if not re.match(r'(ja|zh)-', c['ten'])}; os.makedirs('ra-en', exist_ok=True)
for t in cau:
    w = f'en/{t}.wav'
    if os.path.exists(w) and (not os.path.exists(f'ra-en/{t}.mp3') or os.path.getmtime(w) > os.path.getmtime(f'ra-en/{t}.mp3')): robot.lam('en', w, f'ra-en/{t}.mp3', tit=not t.startswith('vao'))
print(len(os.listdir('ra-en')), 'tệp /', len(cau)); json.dump(cau, open('cau-en.json', 'w'))
