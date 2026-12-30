#!/usr/bin/env bash
set -eu
# 1. Ảnh bài này cần, và tên chưa ai dùng / The image this lab needs, and free names
anh=alpine:3.20
docker image inspect "$anh" >/dev/null 2>&1 || {
  echo "Chưa dựng được: máy bạn thiếu ảnh $anh, hoặc Docker chưa bật. Hãy chạy: docker pull $anh"
  echo "Cannot start: the image $anh is missing, or Docker is not running. Run: docker pull $anh"
  exit 1
}
if [ -n "$(docker ps -aq --filter name=dkp-c91b)$(docker volume ls -q --filter name=dkp-c91b)$(docker network ls -q --filter name=dkp-c91b)" ]; then
  echo "Đã có thứ mang tên dkp-c91b từ lần trước. Hãy chạy: bash cleanup.sh --yes"
  echo "Something named dkp-c91b is left from an earlier try. Run: bash cleanup.sh --yes"
  exit 1
fi
# 2. Hôm qua: thư mục tên dkp-c91b-shop, có một đơn hàng
#    Yesterday: the folder was called dkp-c91b-shop and held one order
mkdir -p dkp-c91b-copy
cat > dkp-c91b-copy/compose.yaml <<'YAML'
services:
  db:
    image: alpine:3.20
    labels: [dkp.lab=c91b]
    command: ["sleep", "1d"]
    volumes:
      - data:/data

volumes:
  data:
    labels: [dkp.lab=c91b]

networks:
  default:
    labels: [dkp.lab=c91b]
YAML
docker compose -p dkp-c91b-shop -f dkp-c91b-copy/compose.yaml up -d
docker exec dkp-c91b-shop-db-1 sh -c 'echo "order 42" > /data/orders.txt'
docker compose -p dkp-c91b-shop -f dkp-c91b-copy/compose.yaml down -t 1
# 3. Hôm nay: thư mục đã đổi tên thành dkp-c91b-copy, rồi chạy lại
#    Today: the folder is called dkp-c91b-copy, and the stack starts again
(cd dkp-c91b-copy && docker compose up -d)
