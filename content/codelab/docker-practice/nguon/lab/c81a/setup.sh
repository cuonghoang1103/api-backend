#!/usr/bin/env bash
set -eu
# 1. Ảnh bài này cần, và tên chưa ai dùng / The image this lab needs, and free names
anh=alpine:3.20
docker image inspect "$anh" >/dev/null 2>&1 || {
  echo "Chưa dựng được: máy bạn thiếu ảnh $anh, hoặc Docker chưa bật. Hãy chạy: docker pull $anh"
  echo "Cannot start: the image $anh is missing, or Docker is not running. Run: docker pull $anh"
  exit 1
}
if [ -n "$(docker ps -aq --filter name=dkp-c81a)$(docker volume ls -q --filter name=dkp-c81a)$(docker network ls -q --filter name=dkp-c81a)" ]; then
  echo "Đã có thứ mang tên dkp-c81a từ lần trước. Hãy chạy: bash cleanup.sh --yes"
  echo "Something named dkp-c81a is left from an earlier try. Run: bash cleanup.sh --yes"
  exit 1
fi
# 2. Hai mạng, mỗi mạng một container / Two networks with one container each
docker network create --label dkp.lab=c81a dkp-c81a-front
docker network create --label dkp.lab=c81a dkp-c81a-back
docker run -d --name dkp-c81a-db --label dkp.lab=c81a --network dkp-c81a-back alpine:3.20 nc -lk -p 5432 -e echo ready
docker run -d --name dkp-c81a-app --label dkp.lab=c81a --network dkp-c81a-front alpine:3.20 sleep 1d
# 3. Ghi lại mã của app, để check.sh biết nó không bị tạo lại / Remember the ID of the app
docker container inspect dkp-c81a-app --format '{{.Id}}' > app.id
