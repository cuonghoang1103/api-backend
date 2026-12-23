#!/bin/bash
# Đóng bộ dữ liệu khách Cò Trắng thành tệp tải về của khoá FDE. Chạy lại ra đúng cùng nội dung.
#   bash content/courses/forward-deployed-engineer/_khach/dong-goi.sh <thư mục tạm>
set -e
D="$(cd "$(dirname "$0")" && pwd)"; T="${1:?cần một thư mục tạm}"; RA="$D/../../../../frontend/public/tai-lieu/fde-co-trang-v1.zip"
mkdir -p "$T"; T="$(cd "$T" && pwd)"; python3 -c "import shutil, sys; shutil.rmtree(sys.argv[1], ignore_errors=True)" "$T/khach-co-trang"      # lượt trước chết giữa chừng thì còn sót tệp lời giải
python3 "$D/tao_du_lieu.py" "$T/khach-co-trang"
cp -R "$D/phat/." "$T/khach-co-trang/"; find "$T/khach-co-trang" -exec touch -t 202611281800 {} +
cd "$T"; find khach-co-trang -type f | LC_ALL=C sort | zip -X -q -FS co-trang.zip -@; cp co-trang.zip "$RA"; ls -la "$RA"
