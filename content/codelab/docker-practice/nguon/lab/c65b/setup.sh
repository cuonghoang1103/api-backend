#!/usr/bin/env bash
set -eu
# 1. Ảnh bài này cần, và tên chưa ai dùng / The image this lab needs, and free names
anh=alpine:3.20
docker image inspect "$anh" >/dev/null 2>&1 || {
  echo "Chưa dựng được: máy bạn thiếu ảnh $anh, hoặc Docker chưa bật. Hãy chạy: docker pull $anh"
  echo "Cannot start: the image $anh is missing, or Docker is not running. Run: docker pull $anh"
  exit 1
}
if [ -n "$(docker ps -aq --filter name=dkp-c65b)$(docker images -q --filter 'reference=dkp-c65b:*')" ]; then
  echo "Đã có thứ mang tên dkp-c65b từ lần trước. Hãy chạy: bash cleanup.sh --yes"
  echo "Something named dkp-c65b is left from an earlier try. Run: bash cleanup.sh --yes"
  exit 1
fi
# Thư mục scan của lần trước được đổi tên, không bị xoá / An older scan folder is renamed, not deleted
[ ! -e scan ] || mv scan "scan-cu-$(date +%H%M%S)"
# 2. Kết quả quét rút gọn, tự đặt để tập / Shortened scan results, made up for practice
mkdir -p scan
printf 'HIGH open libssl\nLOW fixed zip\n' > scan/monday.txt
printf 'HIGH open libssl\nCRITICAL fixed left\nMEDIUM fixed tar\n' > scan/friday.txt
cat > scan/gate.sh <<'TXT'
#!/bin/sh
# Đọc kết quả quét ở đầu vào chuẩn: mức độ, fixed hoặc open, tên gói
# Reads scan results from standard input: severity, fixed or open, package
grep -E 'HIGH|CRITICAL' && exit 1
exit 0
TXT
cat > scan/Dockerfile <<'DOCKER'
FROM alpine:3.20
COPY gate.sh /gate.sh
CMD ["sh", "/gate.sh"]
DOCKER
docker build --label dkp.lab=c65b -q -t dkp-c65b:old scan
