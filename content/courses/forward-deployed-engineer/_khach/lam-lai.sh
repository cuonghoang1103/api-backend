#!/bin/bash
# Làm lại tất cả từ bộ sinh dữ liệu: zip, mã + kết quả (_ma.mjs), con số (_so.mjs).   bash lam-lai.sh <thư mục tạm>
set -e
D="$(cd "$(dirname "$0")" && pwd)"; T="${1:?cần một thư mục tạm}"; mkdir -p "$T"; T="$(cd "$T" && pwd)"
bash "$D/dong-goi.sh" "$T"; python3 "$D/sinh_ma.py" "$T/khach-co-trang"; python3 "$D/so_lieu.py" "$T/khach-co-trang"
node "$D/lam_cau.mjs"; node "$D/../../../../scripts/fde-dau-van-tay.mjs"
