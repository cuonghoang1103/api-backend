import sys, json, time, torch, soundfile as sf, os
torch.set_num_threads(6)
from chatterbox.tts import ChatterboxTTS
m = ChatterboxTTS.from_pretrained(device='cpu'); print('nạp xong', flush=True)
viec = json.load(open(sys.argv[1])); os.makedirs(sys.argv[2], exist_ok=True)
for v in viec:
    r = f"{sys.argv[2]}/{v['ten']}.wav"
    if os.path.exists(r): continue
    t = time.time(); torch.manual_seed(v.get('hat', 7)); w = m.generate(v['chu'], exaggeration=v.get('bc', .5), cfg_weight=v.get('cfg', .5), temperature=v.get('nhiet', .7))
    sf.write(r, w.squeeze().numpy(), m.sr); print(v['ten'], round(w.shape[-1]/m.sr, 2), 's trong', round(time.time()-t), 's', flush=True)
