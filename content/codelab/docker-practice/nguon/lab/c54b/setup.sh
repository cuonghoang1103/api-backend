#!/usr/bin/env bash
set -eu
# 1. Ảnh bài này cần, và tên chưa ai dùng / The image this lab needs, and free names
anh=alpine:3.20
docker image inspect "$anh" >/dev/null 2>&1 || {
  echo "Chưa dựng được: máy bạn thiếu ảnh $anh, hoặc Docker chưa bật. Hãy chạy: docker pull $anh"
  echo "Cannot start: the image $anh is missing, or Docker is not running. Run: docker pull $anh"
  exit 1
}
if [ -n "$(docker ps -aq --filter name=dkp-c54b)$(docker images -q --filter 'reference=dkp-c54b:*')" ]; then
  echo "Đã có thứ mang tên dkp-c54b từ lần trước. Hãy chạy: bash cleanup.sh --yes"
  echo "Something named dkp-c54b is left from an earlier try. Run: bash cleanup.sh --yes"
  exit 1
fi
# Thư mục svc của lần trước được đổi tên, không bị xoá / An older svc folder is renamed, not deleted
[ ! -e svc ] || mv svc "svc-cu-$(date +%H%M%S)"
# 2. Script CI: nhánh nào cũng ghi cache / The CI script writes the cache on every branch
mkdir -p svc
echo "v1" > svc/app.txt
cat > svc/Dockerfile <<'DOCKER'
FROM alpine:3.20
COPY app.txt /app.txt
RUN sort /app.txt > /ready.txt
CMD ["cat", "/ready.txt"]
DOCKER
[ ! -e cache-svc ] || mv cache-svc "cache-svc-cu-$(date +%H%M%S)"
cat > ci.sh <<'TXT'
#!/usr/bin/env bash
# BRANCH=main bash ci.sh
set -eu
echo "branch: $BRANCH"
docker build --label dkp.lab=c54b -t dkp-c54b:ok \
  --cache-to type=local,dest=cache-svc,mode=max svc
TXT
BRANCH=main bash ci.sh
