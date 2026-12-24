#!/bin/bash
# Đóng dữ liệu Chương 10 (luật thứ hai) thành tệp tải về. Chạy lại ra đúng cùng nội dung.
#   bash content/courses/rag-vector-search/_du-lieu/bao-hiem/dong-goi.sh <python 3.14 có đủ gói của khoá> <thư mục dự án dựng sẵn, có data/ và các tệp .py>
set -e
D="$(cd "$(dirname "$0")" && pwd)"; P="$1"; A="$(cd "${2:?cần python và thư mục dự án}" && pwd)"; RA="$D/../../../../../frontend/public/tai-lieu/rag-chuong-10-v1.zip"
"$P" "$D/tao.py" "$A"; T="$(mktemp -d)"; mkdir -p "$T/data"; cp -R "$A/data/insurance" "$T/data/insurance"; cp "$A/data/sure_until.csv" "$T/data/"
find "$T" -exec touch -t 202612240900 {} +
cd "$T"; find data -type f | LC_ALL=C sort | zip -X -q ra.zip -@; cp ra.zip "$RA"; ls -la "$RA"
