"""Câu tiếng Nhật từ voicevox.py thành tệp lên web: chỉ thêm tiếng tít và chút vang, không đổi cao độ. python xu-ly-nhat.py <thư mục wav> <thư mục ra>"""
import glob, os, sys, warnings; warnings.filterwarnings('ignore'); import robot
os.makedirs(sys.argv[2], exist_ok=True)
for f in sorted(glob.glob(f'{sys.argv[1]}/*.wav')): t = os.path.basename(f)[:-4]; robot.lam('nhe', f, f'{sys.argv[2]}/{t}.mp3', tit=not t.startswith('ja-vao'))
print(len(os.listdir(sys.argv[2])), 'tệp')
