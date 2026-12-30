#!/usr/bin/env bash
set -eu
# 1. Ảnh bài này cần, và tên chưa ai dùng / The image this lab needs, and free names
anh=alpine:3.20
docker image inspect "$anh" >/dev/null 2>&1 || {
  echo "Chưa dựng được: máy bạn thiếu ảnh $anh, hoặc Docker chưa bật. Hãy chạy: docker pull $anh"
  echo "Cannot start: the image $anh is missing, or Docker is not running. Run: docker pull $anh"
  exit 1
}
if [ -n "$(docker ps -aq --filter name=dkp-c41a)$(docker images -q --filter 'reference=dkp-c41a:*')" ]; then
  echo "Đã có thứ mang tên dkp-c41a từ lần trước. Hãy chạy: bash cleanup.sh --yes"
  echo "Something named dkp-c41a is left from an earlier try. Run: bash cleanup.sh --yes"
  exit 1
fi
# Thư mục work của lần trước được đổi tên, không bị xoá / An older work folder is renamed, not deleted
[ ! -e work ] || mv work "work-cu-$(date +%H%M%S)"
# 2. Dockerfile nằm trong work/api, tệp thuế nằm ở work/shared / The recipe and the tax file live apart
mkdir -p work/api work/shared
echo 8 > work/shared/tax.txt
echo 'echo "tax $(cat tax.txt)%"' > work/api/report.sh
cat > work/api/Dockerfile <<'DOCKER'
FROM alpine:3.20
WORKDIR /app
COPY report.sh ./
COPY ../shared/tax.txt ./
CMD ["sh", "report.sh"]
DOCKER
