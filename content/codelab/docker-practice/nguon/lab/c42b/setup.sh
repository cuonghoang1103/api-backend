#!/usr/bin/env bash
set -eu
# 1. Ảnh bài này cần, và tên chưa ai dùng / The image this lab needs, and free names
anh=alpine:3.20
docker image inspect "$anh" >/dev/null 2>&1 || {
  echo "Chưa dựng được: máy bạn thiếu ảnh $anh, hoặc Docker chưa bật. Hãy chạy: docker pull $anh"
  echo "Cannot start: the image $anh is missing, or Docker is not running. Run: docker pull $anh"
  exit 1
}
if [ -n "$(docker ps -aq --filter name=dkp-c42b)$(docker images -q --filter 'reference=dkp-c42b:*')" ]; then
  echo "Đã có thứ mang tên dkp-c42b từ lần trước. Hãy chạy: bash cleanup.sh --yes"
  echo "Something named dkp-c42b is left from an earlier try. Run: bash cleanup.sh --yes"
  exit 1
fi
# Thư mục orders của lần trước được đổi tên, không bị xoá / An older orders folder is renamed, not deleted
[ ! -e orders ] || mv orders "orders-cu-$(date +%H%M%S)"
# 2. Bản dựng báo xong dù tệp đơn hàng chưa có trong ảnh / The build succeeds although the orders are missing
mkdir -p orders
printf 'pho 2\nbun 1\ncom 5\n' > orders/orders.txt
cat > orders/Dockerfile <<'DOCKER'
FROM alpine:3.20
RUN <<EOF
sort /in/orders.txt > /orders.txt
echo "import finished" > /receipt.txt
EOF
CMD ["head", "/orders.txt", "/receipt.txt"]
DOCKER
docker build --label dkp.lab=c42b -q -t dkp-c42b:old orders
docker run --rm dkp-c42b:old
