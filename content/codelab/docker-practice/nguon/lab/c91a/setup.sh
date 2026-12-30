#!/usr/bin/env bash
set -eu
# 1. Ảnh bài này cần, và tên chưa ai dùng / The image this lab needs, and free names
for anh in nginx:1.27-alpine alpine:3.20; do
  docker image inspect "$anh" >/dev/null 2>&1 || {
    echo "Chưa dựng được: máy bạn thiếu ảnh $anh, hoặc Docker chưa bật. Hãy chạy: docker pull $anh"
    echo "Cannot start: the image $anh is missing, or Docker is not running. Run: docker pull $anh"
    exit 1
  }
done
if [ -n "$(docker ps -aq --filter name=dkp-c91a)$(docker volume ls -q --filter name=dkp-c91a)$(docker network ls -q --filter name=dkp-c91a)" ]; then
  echo "Đã có thứ mang tên dkp-c91a từ lần trước. Hãy chạy: bash cleanup.sh --yes"
  echo "Something named dkp-c91a is left from an earlier try. Run: bash cleanup.sh --yes"
  exit 1
fi
# 2. Các lệnh cả nhóm vẫn gõ tay / The commands the team types by hand
cat > by-hand.txt <<'TXT'
docker network create shop
docker volume create menu
docker run -d --name web --network shop -p 127.0.0.1:28311:80 -v menu:/menu nginx:1.27-alpine
docker run -d --name helper --network shop -e SHOP_URL=http://web alpine:3.20 sleep 1d
TXT
# 3. Tệp Compose còn trống phần services / A compose file without its services
cat > compose.yaml <<'YAML'
name: dkp-c91a

services:

volumes:
  menu:
    labels: [dkp.lab=c91a]

networks:
  default:
    labels: [dkp.lab=c91a]
YAML
