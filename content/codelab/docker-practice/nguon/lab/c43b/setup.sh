#!/usr/bin/env bash
set -eu
# 1. Ảnh bài này cần, và tên chưa ai dùng / The image this lab needs, and free names
anh=alpine:3.20
docker image inspect "$anh" >/dev/null 2>&1 || {
  echo "Chưa dựng được: máy bạn thiếu ảnh $anh, hoặc Docker chưa bật. Hãy chạy: docker pull $anh"
  echo "Cannot start: the image $anh is missing, or Docker is not running. Run: docker pull $anh"
  exit 1
}
if [ -n "$(docker ps -aq --filter name=dkp-c43b)$(docker images -q --filter 'reference=dkp-c43b:*')" ]; then
  echo "Đã có thứ mang tên dkp-c43b từ lần trước. Hãy chạy: bash cleanup.sh --yes"
  echo "Something named dkp-c43b is left from an earlier try. Run: bash cleanup.sh --yes"
  exit 1
fi
# Thư mục worker của lần trước được đổi tên, không bị xoá / An older worker folder is renamed, not deleted
[ ! -e worker ] || mv worker "worker-cu-$(date +%H%M%S)"
# 2. Script khởi động chuyển lệnh đi chưa đúng / The start script passes the command on badly
mkdir -p worker
echo "printer=desk-1" > worker/job.conf
cat > worker/start.sh <<'TXT'
#!/bin/sh
echo "starting"
$@
TXT
cat > worker/Dockerfile <<'DOCKER'
FROM alpine:3.20
COPY job.conf /etc/job.conf
COPY --chmod=755 start.sh /start.sh
ENTRYPOINT ["/start.sh"]
CMD ["echo", "default job"]
DOCKER
docker build --label dkp.lab=c43b -q -t dkp-c43b:old worker
docker run --rm dkp-c43b:old printf '<%s>' "two pages"; echo
