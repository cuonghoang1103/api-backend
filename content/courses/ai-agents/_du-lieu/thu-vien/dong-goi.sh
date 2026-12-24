#!/bin/bash
# Đóng dự án thư viện phường (Chương 10) thành tệp tải về. Chạy lại ra đúng cùng nội dung.
#   bash content/courses/ai-agents/_du-lieu/thu-vien/dong-goi.sh <thư mục tạm TRỐNG>
set -e
D="$(cd "$(dirname "$0")" && pwd)"; T="${1:?cần một thư mục tạm}"; RA="$D/../../../../../frontend/public/tai-lieu/agents-thu-vien-v1.zip"
[ -e "$T" ] && { echo "$T đã có, hãy đưa một đường dẫn chưa có"; exit 1; }
mkdir -p "$T/thu-vien/data"; T="$(cd "$T" && pwd)"; B="$T/thu-vien"
cp "$D"/goi/*.* "$D"/khung/* "$B/"; cp "$D"/goi/data/* "$B/data/"; cp "$D/gitignore" "$B/.gitignore"; echo 3.14 > "$B/.python-version"
find "$B" -exec touch -t 202612240900 {} +
cd "$T"; find thu-vien -type f | LC_ALL=C sort | zip -X -q t.zip -@; cp t.zip "$RA"; ls -la "$RA"; unzip -l "$RA" | tail -30
