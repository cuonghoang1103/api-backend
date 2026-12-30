#!/usr/bin/env bash
set -eu
# 1. Ảnh bài này cần, và tên chưa ai dùng / The image this lab needs, and free names
anh=alpine:3.20
docker image inspect "$anh" >/dev/null 2>&1 || {
  echo "Chưa dựng được: máy bạn thiếu ảnh $anh, hoặc Docker chưa bật. Hãy chạy: docker pull $anh"
  echo "Cannot start: the image $anh is missing, or Docker is not running. Run: docker pull $anh"
  exit 1
}
if [ -n "$(docker ps -aq --filter name=dkp-c64a)$(docker images -q --filter 'reference=dkp-c64a:*')" ]; then
  echo "Đã có thứ mang tên dkp-c64a từ lần trước. Hãy chạy: bash cleanup.sh --yes"
  echo "Something named dkp-c64a is left from an earlier try. Run: bash cleanup.sh --yes"
  exit 1
fi
# Thư mục batch của lần trước được đổi tên, không bị xoá / An older batch folder is renamed, not deleted
[ ! -e batch ] || mv batch "batch-cu-$(date +%H%M%S)"
# 2. Việc in ra quyền của chính nó / A job that prints its own rights
mkdir -p batch
cat > batch/Dockerfile <<'DOCKER'
FROM alpine:3.20
CMD ["grep", "-E", "^(Uid|CapEff|NoNewPrivs|Seccomp):", "/proc/self/status"]
DOCKER
docker build --label dkp.lab=c64a -q -t dkp-c64a:old batch
docker run --rm dkp-c64a:old
