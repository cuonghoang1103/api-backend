#!/usr/bin/env bash
set -eu
# 1. Ảnh bài này cần, và tên chưa ai dùng / The image this lab needs, and free names
anh=alpine:3.20
docker image inspect "$anh" >/dev/null 2>&1 || {
  echo "Chưa dựng được: máy bạn thiếu ảnh $anh, hoặc Docker chưa bật. Hãy chạy: docker pull $anh"
  echo "Cannot start: the image $anh is missing, or Docker is not running. Run: docker pull $anh"
  exit 1
}
if [ -n "$(docker ps -aq --filter name=dkp-c63b)$(docker images -q --filter 'reference=dkp-c63b:*')" ]; then
  echo "Đã có thứ mang tên dkp-c63b từ lần trước. Hãy chạy: bash cleanup.sh --yes"
  echo "Something named dkp-c63b is left from an earlier try. Run: bash cleanup.sh --yes"
  exit 1
fi
# Thư mục box của lần trước được đổi tên, không bị xoá / An older box folder is renamed, not deleted
[ ! -e box ] || mv box "box-cu-$(date +%H%M%S)"
# 2. Hai ảnh để thử cổng chặn, một nhẹ một nặng / Two images for the gate, one light and one heavy
mkdir -p box
head -c 6000000 /dev/urandom > box/video.bin
cat > box/Dockerfile <<'DOCKER'
FROM alpine:3.20 AS light
CMD ["echo", "light"]

FROM light AS heavy
COPY video.bin /video.bin
DOCKER
docker build --label dkp.lab=c63b -q --target light -t dkp-c63b:light box
docker build --label dkp.lab=c63b -q --target heavy -t dkp-c63b:heavy box
cat > gate.sh <<'TXT'
#!/usr/bin/env bash
# bash gate.sh <image> <limit in bytes>
# exit 0: vừa / fits · exit 1: quá lớn / too big · exit 2: không đo được / cannot measure
exit 0
TXT
