#!/usr/bin/env bash
set -eu
# 1. Ảnh bài này cần, và tên chưa ai dùng / The image this lab needs, and free names
anh=alpine:3.20
docker image inspect "$anh" >/dev/null 2>&1 || {
  echo "Chưa dựng được: máy bạn thiếu ảnh $anh, hoặc Docker chưa bật. Hãy chạy: docker pull $anh"
  echo "Cannot start: the image $anh is missing, or Docker is not running. Run: docker pull $anh"
  exit 1
}
if [ -n "$(docker ps -aq --filter name=dkp-c72b)$(docker volume ls -q --filter name=dkp-c72b)$(docker network ls -q --filter name=dkp-c72b)" ]; then
  echo "Đã có thứ mang tên dkp-c72b từ lần trước. Hãy chạy: bash cleanup.sh --yes"
  echo "Something named dkp-c72b is left from an earlier try. Run: bash cleanup.sh --yes"
  exit 1
fi
# 2. Bên ghi danh sách hàng / The side that writes the cargo list
docker volume create --label dkp.lab=c72b dkp-c72b-cargo
docker run -d --name dkp-c72b-writer --label dkp.lab=c72b -v dkp-c72b-cargo:/out alpine:3.20 sleep 1d
docker exec dkp-c72b-writer sh -c 'echo box1 > /out/list'
