#!/usr/bin/env bash
set -eu
# 1. Ảnh bài này cần, và tên chưa ai dùng / The image this lab needs, and free names
anh=alpine:3.20
docker image inspect "$anh" >/dev/null 2>&1 || {
  echo "Chưa dựng được: máy bạn thiếu ảnh $anh, hoặc Docker chưa bật. Hãy chạy: docker pull $anh"
  echo "Cannot start: the image $anh is missing, or Docker is not running. Run: docker pull $anh"
  exit 1
}
if [ -n "$(docker ps -aq --filter name=dkp-c52b)$(docker images -q --filter 'reference=dkp-c52b:*')" ]; then
  echo "Đã có thứ mang tên dkp-c52b từ lần trước. Hãy chạy: bash cleanup.sh --yes"
  echo "Something named dkp-c52b is left from an earlier try. Run: bash cleanup.sh --yes"
  exit 1
fi
# Thư mục count của lần trước được đổi tên, không bị xoá / An older count folder is renamed, not deleted
[ ! -e count ] || mv count "count-cu-$(date +%H%M%S)"
# 2. Tệp nguồn lớn chỉ dùng một lần lúc dựng / A big source that only the build needs
mkdir -p count
seq 1 400000 > count/visits.txt
cat > count/Dockerfile <<'DOCKER'
FROM alpine:3.20
COPY visits.txt /raw/visits.txt
RUN grep -c 7 /raw/visits.txt > /summary.txt
CMD ["cat", "/summary.txt"]
DOCKER
docker build --label dkp.lab=c52b -q -t dkp-c52b:old count
