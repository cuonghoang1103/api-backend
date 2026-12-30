#!/usr/bin/env bash
set -eu
# 1. Ảnh bài này cần, và tên chưa ai dùng / The image this lab needs, and free names
anh=nginx:1.27-alpine
docker image inspect "$anh" >/dev/null 2>&1 || {
  echo "Chưa dựng được: máy bạn thiếu ảnh $anh, hoặc Docker chưa bật. Hãy chạy: docker pull $anh"
  echo "Cannot start: the image $anh is missing, or Docker is not running. Run: docker pull $anh"
  exit 1
}
if [ -n "$(docker ps -aq --filter name=dkp-c71b)$(docker volume ls -q --filter name=dkp-c71b)$(docker network ls -q --filter name=dkp-c71b)" ]; then
  echo "Đã có thứ mang tên dkp-c71b từ lần trước. Hãy chạy: bash cleanup.sh --yes"
  echo "Something named dkp-c71b is left from an earlier try. Run: bash cleanup.sh --yes"
  exit 1
fi
# 2. Một volume rỗng cho trang mới / An empty volume for the new site
docker volume create --label dkp.lab=c71b dkp-c71b-site
