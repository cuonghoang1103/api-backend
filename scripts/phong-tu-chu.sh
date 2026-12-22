#!/usr/bin/env bash
# Cắt phông cho giao diện "tủ trăm chữ" của khoá tiếng Trung (ch/tu/phong/).
#  - ma-shan.woff2   Ma Shan Zheng (OFL 1.1): đúng các chữ viết trên biển, bìa sách, nút luyện.
#  - tong-han.woff2  Noto Serif CJK SC đậm 700 (OFL 1.1): chữ Hán đang có trong bài + mục lục cả khoá. Chữ mới soạn mà chưa có
#                    trong tệp thì trình duyệt tự lấy phông của máy; chạy lại script này để cắt lại.
# Cần pyftsubset (fonttools + brotli). Dùng: bash scripts/phong-tu-chu.sh <thư mục có MaShanZheng-Regular.ttf, NotoSerifCJK-VF.ttc và hai tệp OFL>
set -euo pipefail
cd "$(dirname "$0")/.."
F="${1:?Thiếu thư mục phông gốc}"
CH='frontend/src/app/language/[code]/ch'
RA="$CH/tu/phong"
PY="$(head -1 "$(command -v pyftsubset)" | cut -c3-)"
T="$(mktemp -d)"; trap 'rm -rf "$T"' EXIT
python3 - "$CH" "$T" <<'P'
import glob,re,sys
ch,t=sys.argv[1:]
doc=lambda fs:set(re.findall(r'[\u3400-\u9fff\U00020000-\U0002ffff，。！？、：；“”（）《》…]',''.join(open(f,encoding='utf8').read() for f in fs)))
tat=doc(glob.glob(ch.replace('[','[[]')+'/bai/bai*.ts')+[ch+'/data.ts',ch+'/tu/chuTu.ts'])
bien=doc([ch+'/tu/chuTu.ts'])|set('第一二三四五六七八九十零课百字柜写听')
open(t+'/tat','w').write(''.join(sorted(tat|bien))); open(t+'/bien','w').write(''.join(sorted(bien)))
print(len(tat),'chữ trong bài,',len(bien),'chữ trên biển')
P
"$PY" - "$F/NotoSerifCJK-VF.ttc" "$T" <<'P'
import sys
from fontTools.ttLib import TTCollection, TTFont
from fontTools.varLib import instancer
from fontTools import subset
goc,t=sys.argv[1:]
f=next(f for f in TTCollection(goc).fonts if 'SC' in f['name'].getDebugName(1).split())
o=subset.Options(); o.layout_features=['kern','locl']; o.hinting=False; o.name_IDs=[0,1,2,13,14]
s=subset.Subsetter(o); s.populate(text=open(t+'/tat').read()); s.subset(f)
f.save(t+'/tam.otf'); f=TTFont(t+'/tam.otf') # nạp lại: instancer cần bảng CFF2 đã ghi xong
f=instancer.instantiateVariableFont(f,{'wght':700}); f.flavor='woff2'; f.save(t+'/tong-han.woff2')
P
pyftsubset "$F/MaShanZheng-Regular.ttf" --text-file="$T/bien" --flavor=woff2 --layout-features='' --no-hinting --output-file="$RA/ma-shan.woff2"
mv "$T/tong-han.woff2" "$RA/tong-han.woff2"
cp "$F/MASHAN-OFL.txt" "$RA/MA-SHAN-ZHENG-OFL.txt"; cp "$F/NOTO-SERIF-CJK-OFL.txt" "$RA/"
ls -l "$RA"
