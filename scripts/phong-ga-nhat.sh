#!/usr/bin/env bash
# Cắt phông cho trang tổng quan tiếng Nhật (/language/ja/dekiru): chỉ giữ chữ mà trang đó dùng.
# Phông gốc ~3,5 MB mỗi tệp; bản cắt vài chục KB, commit trong ga/phong/ và nạp bằng next/font/local (layout.tsx).
# Chạy lại khi đổi tên bài trong dekiru/tenBai.ts, ga/tenGa.ts hoặc câu chạy trên bảng LED (ga/chu.ts).
# Cần: curl, pyftsubset (fonttools + brotli). Dùng: bash scripts/phong-ga-nhat.sh [thư mục chứa sẵn phông .ttf]
set -euo pipefail
cd "$(dirname "$0")/.."
GA='frontend/src/app/language/[code]/dekiru/ga'
TAM="${1:-$(mktemp -d)}"
GOC=https://raw.githubusercontent.com/google/fonts/main/ofl
tai() { [ -s "$TAM/$2" ] || curl -fsSL -o "$TAM/$2" "$GOC/$1/$2"; }
tai mplusrounded1c MPLUSRounded1c-Bold.ttf
tai mplusrounded1c MPLUSRounded1c-Black.ttf
tai dotgothic16 DotGothic16-Regular.ttf

# Chữ Nhật có trong tên ga + câu LED, cộng trọn bộ kana (furigana). Tệp này cũng là chỗ test đối chiếu.
python3 - "$GA" <<'PY'
import re, sys, pathlib
ga = pathlib.Path(sys.argv[1])
nguon = ''.join((ga / t).read_text('utf-8') for t in ('tenGa.ts', 'chu.ts')) + (ga.parent / 'tenBai.ts').read_text('utf-8')
nhat = set(re.findall(r'[\u3000-\u30ff\u4e00-\u9fff\uff01-\uff5e]', nguon)) | {chr(c) for c in [*range(0x3041, 0x3097), *range(0x30A1, 0x30FD)]}
(ga / 'phong' / 'chu-nhat.txt').write_text(''.join(sorted(nhat)) + '\n', 'utf-8')
PY

cat_phong() { # tệp gốc, tệp ra, dải chữ thêm
  pyftsubset "$TAM/$1" --text-file="$GA/phong/chu-nhat.txt" --unicodes="$3" --flavor=woff2 --layout-features='kern,palt,mark,mkmk,ccmp,locl' --no-hinting --output-file="$GA/phong/$2"
}
# Latin + tiếng Việt đủ dấu, dấu câu hay dùng, ‹ › – — … ’ “ ”
LATIN='U+0020-007E,U+00A0-00FF,U+0102-0103,U+0110-0111,U+0128-0129,U+0168-0169,U+01A0-01A1,U+01AF-01B0,U+0300-0303,U+0309,U+0323,U+1EA0-1EF9,U+2013-2014,U+2018-201D,U+2026,U+2039-203A'
cat_phong MPLUSRounded1c-Bold.ttf mplus-tron-700.woff2 "$LATIN"
cat_phong MPLUSRounded1c-Black.ttf mplus-tron-900.woff2 "$LATIN"
cat_phong DotGothic16-Regular.ttf dotgothic16.woff2 'U+0020-007E'
ls -l "$GA/phong"
