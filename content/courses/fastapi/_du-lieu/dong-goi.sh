#!/bin/bash
# Đóng dự án Tra Đơn thành tệp tải về. Chạy lại ra đúng cùng nội dung.   bash dong-goi.sh <python 3.14> <thư mục tạm TRỐNG>
set -e
D="$(cd "$(dirname "$0")" && pwd)"; P="$1"; T="${2:?cần python và một thư mục tạm}"; RA="$D/../../../../frontend/public/tai-lieu/fastapi-tra-don-v1.zip"
[ -e "$T" ] && { echo "$T đã có, hãy đưa một đường dẫn chưa có"; exit 1; }
mkdir -p "$T/tra-don/data" "$(dirname "$RA")"; T="$(cd "$T" && pwd)"; B="$T/tra-don"
"$P" "$D/tao_the_gioi.py" "$B/data"; cp "$D/DOC-TRUOC.md" "$B/README.md"; cp "$D/pyproject.toml" "$D/uv.lock" "$B/"; echo 3.14 > "$B/.python-version"
for f in fresh world ask many label check_lab1 check_lab2 check_lab3 desk pg stock check_lab4 login check_lab5 check_lab6 listen model check_lab7 shelf check_lab8 breaker tour check_lab9 serve gate check_lab11 house check_lab12 load gauges slow partner check_lab13; do "$P" -c "import re,sys; s=open(sys.argv[1],encoding='utf-8').read(); open(sys.argv[2],'w',encoding='utf-8',newline='\n').write(re.sub(r'⟦([\s\S]*?)\|\|\|([\s\S]*?)⟧', r'\1', s))" "$D/../_ma/$f.py" "$B/$f.py"; done
printf '.venv/\n__pycache__/\n.env\n*.db\npg/\nuploads/\n' > "$B/.gitignore"
find "$B" -exec touch -t 202612240900 {} +
cd "$T"; find tra-don -type f | LC_ALL=C sort | zip -X -q t.zip -@; cp t.zip "$RA"; ls -la "$RA"; unzip -l "$RA" | tail -22
