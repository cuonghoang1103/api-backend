#!/usr/bin/env bash
set -eu
# 1. Ảnh bài này cần, và tên chưa ai dùng / The image this lab needs, and free names
anh=alpine:3.20
docker image inspect "$anh" >/dev/null 2>&1 || {
  echo "Chưa dựng được: máy bạn thiếu ảnh $anh, hoặc Docker chưa bật. Hãy chạy: docker pull $anh"
  echo "Cannot start: the image $anh is missing, or Docker is not running. Run: docker pull $anh"
  exit 1
}
if [ -n "$(docker ps -aq --filter name=dkp-c75b)$(docker volume ls -q --filter name=dkp-c75b)$(docker network ls -q --filter name=dkp-c75b)" ]; then
  echo "Đã có thứ mang tên dkp-c75b từ lần trước. Hãy chạy: bash cleanup.sh --yes"
  echo "Something named dkp-c75b is left from an earlier try. Run: bash cleanup.sh --yes"
  exit 1
fi
# 2. Volume đang dùng và bản sao tối qua / The volume in use and last night's backup
docker volume create --label dkp.lab=c75b dkp-c75b-live
docker run --rm --name dkp-c75b-fill --label dkp.lab=c75b -v dkp-c75b-live:/d -v "$PWD:/out" alpine:3.20 sh -c 'echo red > /d/a.txt; echo blue > /d/b.txt; echo 7 > /d/.version; tar -C /d -czf /out/stock.tgz .'
