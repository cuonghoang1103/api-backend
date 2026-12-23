#!/bin/bash
# Đóng bộ dữ liệu Hỏi Sao Mai thành tệp tải về của khoá RAG. Chạy lại ra đúng cùng nội dung.
#   bash content/courses/rag-vector-search/_du-lieu/dong-goi.sh <python 3.14 có pypdf> <thư mục tạm>
set -e
D="$(cd "$(dirname "$0")" && pwd)"; P="$1"; T="${2:?cần python và một thư mục tạm}"; RA="$D/../../../../frontend/public/tai-lieu/rag-hoi-sao-mai-v1.zip"
mkdir -p "$T"; T="$(cd "$T" && pwd)"; B="$T/hoi-sao-mai"; mkdir -p "$B/data"
"$P" "$D/tao_kho.py" "$B/data"; "$P" "$D/tao_cau_hoi.py" "$B/data"; cp -R "$D/noi-quy" "$B/data/handbook"; cp -R "$D/luat" "$B/data/law"; cp "$D/answers.json" "$B/data/"
cp "$D/DOC-TRUOC.md" "$B/README.md"; node --input-type=module -e "import('$D/../_ma.mjs').then((m) => process.stdout.write(m.PROJECT.trimStart()))" > "$B/pyproject.toml"; cp "$D/uv.lock" "$B/"; printf '.venv/\nmodel/\nindex/\n__pycache__/\n' > "$B/.gitignore"
find "$B" -exec touch -t 202612230900 {} +
cd "$T"; find hoi-sao-mai -type f | LC_ALL=C sort | zip -X -q -FS rag.zip -@; cp rag.zip "$RA"; ls -la "$RA"
