#!/usr/bin/env bash
set -eu
# 1. Ảnh bài này cần, và tên chưa ai dùng / The images this lab needs, and free names
anh=alpine:3.20
docker image inspect "$anh" >/dev/null 2>&1 || {
  echo "Chưa dựng được: máy bạn thiếu ảnh $anh, hoặc Docker chưa bật. Hãy chạy: docker pull $anh"
  echo "Cannot start: the image $anh is missing, or Docker is not running. Run: docker pull $anh"
  exit 1
}
if [ -n "$(docker ps -aq --filter name=dkp-c125c)$(docker volume ls -q --filter name=dkp-c125c)$(docker network ls -q --filter name=dkp-c125c)" ]; then
  echo "Đã có thứ mang tên dkp-c125c từ lần trước. Hãy chạy: bash cleanup.sh --yes"
  echo "Something named dkp-c125c is left from an earlier try. Run: bash cleanup.sh --yes"
  exit 1
fi
# 2. Sổ giao ca nằm ở /book/day trong container / The handover book is /book/day in the container
cat > handover.txt <<'TXT'
shift 7: 11 orders, printer out of paper
shift 8: 14 orders
TXT
cat > ledger.sh <<'TXT'
mkdir -p /book
touch /book/day
echo "the book has $(wc -l < /book/day) lines"
exec sleep 1d
TXT
cat > compose.yaml <<'YAML'
name: dkp-c125c

services:
  ledger:
    image: alpine:3.20
    labels: [dkp.lab=c125c]
    command: sh /ledger.sh
    init: true
    volumes:
      - ./ledger.sh:/ledger.sh:ro
      - data:/books

volumes:
  data:
    labels: [dkp.lab=c125c]

networks:
  default:
    labels: [dkp.lab=c125c]
YAML
docker compose up -d
sleep 1
docker compose exec -T ledger sh -c 'cat > /book/day' < handover.txt
# Ca trước đổi máy in rồi tạo lại container / The last shift changed the printer and created the container again
docker compose up -d --force-recreate
