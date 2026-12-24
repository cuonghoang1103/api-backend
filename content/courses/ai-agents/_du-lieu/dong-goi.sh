#!/bin/bash
# Đóng dự án Ca Đêm thành tệp tải về của khoá AI Agents. Chạy lại ra đúng cùng nội dung.
#   bash content/courses/ai-agents/_du-lieu/dong-goi.sh <python 3.14> <thư mục tạm TRỐNG>
set -e
D="$(cd "$(dirname "$0")" && pwd)"; P="$1"; T="${2:?cần python và một thư mục tạm}"; RA="$D/../../../../frontend/public/tai-lieu/agents-ca-dem-v1.zip"
[ -e "$T" ] && { echo "$T đã có, hãy đưa một đường dẫn chưa có"; exit 1; }
mkdir -p "$T/ca-dem/data" "$(dirname "$RA")"; T="$(cd "$T" && pwd)"; B="$T/ca-dem"
"$P" "$D/tao_the_gioi.py" "$B/data"; "$P" "$D/tao_viec.py" "$B/data" "$T/loi-giai.json"
cp "$D/scripts.json" "$D/do-that/"*.jsonl "$B/data/"; "$P" "$D/do-that/viec_cham.py" "$B/data" "$T"; "$P" "$D/tao_viec_dai.py" "$B/data"   # do-that/*.jsonl: lượt chạy THẬT đã ghi, không dùng để phát lại
cp "$D/DOC-TRUOC.md" "$B/README.md"; cp "$D/pyproject.toml" "$D/uv.lock" "$B/"; echo 3.14 > "$B/.python-version"
# sáu tệp đi sẵn trong gói; chú thích giữ tiếng Anh
for f in world tools tasks playback mcp_night claim recorded literal bad_tools check_tools check_gate tracing check_desk recipes; do "$P" -c "import re,sys; s=open(sys.argv[1],encoding='utf-8').read(); open(sys.argv[2],'w',encoding='utf-8',newline='\n').write(re.sub(r'⟦([\s\S]*?)\|\|\|([\s\S]*?)⟧', r'\1', s))" "$D/../_ma/$f.py" "$B/$f.py"; done
printf '.venv/\n__pycache__/\n.env\n*.db\nloot.json\napproved.json\nasked.jsonl\nrun.json\nfake.env\nSTOP\n' > "$B/.gitignore"
find "$B" -exec touch -t 202612240900 {} +
cd "$T"; find ca-dem -type f | LC_ALL=C sort | zip -X -q rag.zip -@; cp rag.zip "$RA"; ls -la "$RA"; unzip -l "$RA" | tail -26
