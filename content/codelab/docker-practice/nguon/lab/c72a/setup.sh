#!/usr/bin/env bash
set -eu
# 1. Ảnh bài này cần, và tên chưa ai dùng / The image this lab needs, and free names
anh=alpine:3.20
docker image inspect "$anh" >/dev/null 2>&1 || {
  echo "Chưa dựng được: máy bạn thiếu ảnh $anh, hoặc Docker chưa bật. Hãy chạy: docker pull $anh"
  echo "Cannot start: the image $anh is missing, or Docker is not running. Run: docker pull $anh"
  exit 1
}
if [ -n "$(docker ps -aq --filter name=dkp-c72a)$(docker volume ls -q --filter name=dkp-c72a)$(docker network ls -q --filter name=dkp-c72a)" ]; then
  echo "Đã có thứ mang tên dkp-c72a từ lần trước. Hãy chạy: bash cleanup.sh --yes"
  echo "Something named dkp-c72a is left from an earlier try. Run: bash cleanup.sh --yes"
  exit 1
fi
# 2. Hai volume có sẵn, của hai nhóm / Two volumes that exist already, of two teams
docker volume create --label dkp.lab=c72a --label team=books dkp-c72a-invoices
docker volume create --label dkp.lab=c72a --label team=maps dkp-c72a-tiles
