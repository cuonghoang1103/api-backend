#!/usr/bin/env bash
set -eu
# 1. Ảnh bài này cần, và tên chưa ai dùng / The image this lab needs, and free names
anh=nginx:1.27-alpine
docker image inspect "$anh" >/dev/null 2>&1 || {
  echo "Chưa dựng được: máy bạn thiếu ảnh $anh, hoặc Docker chưa bật. Hãy chạy: docker pull $anh"
  echo "Cannot start: the image $anh is missing, or Docker is not running. Run: docker pull $anh"
  exit 1
}
if [ -n "$(docker ps -aq --filter name=dkp-c74a)$(docker volume ls -q --filter name=dkp-c74a)$(docker network ls -q --filter name=dkp-c74a)" ]; then
  echo "Đã có thứ mang tên dkp-c74a từ lần trước. Hãy chạy: bash cleanup.sh --yes"
  echo "Something named dkp-c74a is left from an earlier try. Run: bash cleanup.sh --yes"
  exit 1
fi
# 2. nginx với gốc chỉ đọc. Nó sẽ dừng, đó là chủ ý / nginx with a read-only root. It stops, on purpose
docker run -d --name dkp-c74a-try --label dkp.lab=c74a --read-only nginx:1.27-alpine
docker wait dkp-c74a-try
