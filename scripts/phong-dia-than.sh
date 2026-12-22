#!/usr/bin/env bash
# Cắt phông cho giao diện "bàn đĩa than" của khoá IELTS (ielts/dia/phong/): chỉ giữ Latin + tiếng Việt + vài dấu.
# Archivo và Patrick Hand đều OFL 1.1, không khai Reserved Font Name; giấy phép để cạnh tệp.
# Cần pyftsubset (fonttools + brotli). Dùng: bash scripts/phong-dia-than.sh <thư mục chứa archivo/ và patrickhand/>
set -euo pipefail
cd "$(dirname "$0")/.."
F="${1:?Thiếu thư mục phông gốc}"
RA='frontend/src/app/language/[code]/ielts/dia/phong'
U='U+0020-007E,U+00A0-00FF,U+0102-0103,U+0110-0111,U+0128-0129,U+0168-0169,U+01A0-01A1,U+01AF-01B0,U+0300-0303,U+0309,U+0323,U+1EA0-1EF9,U+2013-2014,U+2018-201D,U+2022,U+2026,U+2190-2193,U+2212,U+2260,U+2264-2265'
pyftsubset "$F/archivo/Archivo[wdth,wght].ttf" --unicodes="$U" --flavor=woff2 --layout-features='kern,mark,mkmk,ccmp,locl,tnum' --no-hinting --output-file="$RA/archivo.woff2"
pyftsubset "$F/patrickhand/PatrickHand-Regular.ttf" --unicodes="$U" --flavor=woff2 --layout-features='kern,mark,mkmk,ccmp,locl' --no-hinting --output-file="$RA/patrick-hand.woff2"
cp "$F/archivo/OFL.txt" "$RA/ARCHIVO-OFL.txt"; cp "$F/patrickhand/OFL.txt" "$RA/PATRICK-HAND-OFL.txt"
ls -l "$RA"
