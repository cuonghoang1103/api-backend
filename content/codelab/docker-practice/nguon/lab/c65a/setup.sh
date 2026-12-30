#!/usr/bin/env bash
set -eu
# 1. Ảnh bài này cần, và tên chưa ai dùng / The image this lab needs, and free names
anh=alpine:3.20
docker image inspect "$anh" >/dev/null 2>&1 || {
  echo "Chưa dựng được: máy bạn thiếu ảnh $anh, hoặc Docker chưa bật. Hãy chạy: docker pull $anh"
  echo "Cannot start: the image $anh is missing, or Docker is not running. Run: docker pull $anh"
  exit 1
}
if [ -n "$(docker ps -aq --filter name=dkp-c65a)$(docker images -q --filter 'reference=dkp-c65a:*')" ]; then
  echo "Đã có thứ mang tên dkp-c65a từ lần trước. Hãy chạy: bash cleanup.sh --yes"
  echo "Something named dkp-c65a is left from an earlier try. Run: bash cleanup.sh --yes"
  exit 1
fi
# Thư mục parts của lần trước được đổi tên, không bị xoá / An older parts folder is renamed, not deleted
[ ! -e parts ] || mv parts "parts-cu-$(date +%H%M%S)"
# 2. Ba ảnh, mỗi ảnh có danh sách gói ở /app/packages.txt / Three images, each with its own package list
mkdir -p parts
cat > parts/Dockerfile <<'DOCKER'
FROM alpine:3.20
COPY packages.txt /app/packages.txt
CMD ["cat", "/app/packages.txt"]
DOCKER
for bo in api:tiny@1.2.0,tiny-old@0.9.1,left@3.0.0 web:left@3.0.0,right@2.1.4 job:tiny@1.1.7,zip@5.2.0; do
  ten=${bo%%:*}
  tr , '\n' <<< "${bo#*:}" | tr @ ' ' > parts/packages.txt
  docker build --label dkp.lab=c65a -q -t dkp-c65a:$ten parts
done
cat > find.sh <<'TXT'
#!/usr/bin/env bash
# bash find.sh <package>   in tag và phiên bản của mỗi ảnh có gói đó / print tag and version per image
echo "TODO"
TXT
