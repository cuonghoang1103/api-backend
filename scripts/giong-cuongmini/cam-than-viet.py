"""Sinh 28 tiếng cảm thán giọng Việt (kiểu A) cho CuongMini bằng cuong8. Chạy qua flock .khoa-gpu. Cùng luật VRAM và nhịp như doc.py của hàng video."""
import json, os, subprocess, sys, time; import numpy as np, soundfile as sf
V = os.path.expanduser('~/video-bai-giang'); sys.path.insert(0, V); import nhip
t = int(subprocess.check_output(['nvidia-smi', '--query-gpu=memory.free', '--format=csv,noheader,nounits']).split()[0])
if t < 3000: print(f'VRAM trống {t} MiB, dừng'); sys.exit(3)
from f5_tts.api import F5TTS; import f5_tts.infer.utils_infer as U
F = os.path.expanduser('~/f5-train'); m = open(os.path.expanduser('~/vbg-dp/giong/MO_HINH')).read().strip(); assert m.startswith('cuong8'), m
tts = F5TTS(model='F5TTS_Base', ckpt_file=f'{F}/{m}', vocab_file=f'{F}/.venv/lib64/python3.14/data/cuong_char/vocab.txt'); U.chunk_text = lambda text, max_chars=135: [text]
RT = 'định nghĩa CreateBooking gồm lab và seats, và BookingFormProps có onSubmit nhận một CreateBooking.'; os.makedirs('goc', exist_ok=True)
DAU, CUOI = 'hôm nay mình học rất là vui. ', ' mình cùng học tiếp với nhau nhé.'
viec = [(r, toc, s) for r, toc, ss in (('r0', 1., (42, 7, 21, 99)),) for s in ss]
for r, toc, s in viec:
    R = sf.info(f'{r}.wav').duration
    for i, _, d, dem in json.load(open('cau.json')):
        o = f'goc/{i}@{r}_{toc:.2f}_{s}.wav'
        if os.path.exists(o): continue
        g = (DAU + d + CUOI) if dem else d; dai = nhip.do_dai(g) / toc
        w, sr, _ = tts.infer(ref_file=f'{r}.wav', ref_text=RT, gen_text=g, nfe_step=64, seed=s, speed=toc, fix_duration=R + dai, show_info=lambda *a, **k: None)
        sf.write(o, np.clip(np.asarray(w, dtype=np.float32), -1, 1), sr, subtype='PCM_16')
    print(r, toc, s, time.strftime('%T'), flush=True)
print('XONG')
