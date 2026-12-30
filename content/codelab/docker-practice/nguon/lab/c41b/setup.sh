#!/usr/bin/env bash
set -eu
# 1. Ảnh bài này cần, và tên chưa ai dùng / The image this lab needs, and free names
anh=alpine:3.20
docker image inspect "$anh" >/dev/null 2>&1 || {
  echo "Chưa dựng được: máy bạn thiếu ảnh $anh, hoặc Docker chưa bật. Hãy chạy: docker pull $anh"
  echo "Cannot start: the image $anh is missing, or Docker is not running. Run: docker pull $anh"
  exit 1
}
if [ -n "$(docker ps -aq --filter name=dkp-c41b)$(docker images -q --filter 'reference=dkp-c41b:*')" ]; then
  echo "Đã có thứ mang tên dkp-c41b từ lần trước. Hãy chạy: bash cleanup.sh --yes"
  echo "Something named dkp-c41b is left from an earlier try. Run: bash cleanup.sh --yes"
  exit 1
fi
# Thư mục site của lần trước được đổi tên, không bị xoá / An older site folder is renamed, not deleted
[ ! -e site ] || mv site "site-cu-$(date +%H%M%S)"
# 2. Trang web, kèm những thứ không được đi cùng / The site, and things that must stay out
mkdir -p site/public site/drafts
echo "<h1>Open</h1>" > site/public/index.html
echo "8:00-21:00" > site/public/hours.txt
echo "latte 39000 from Monday" > site/drafts/new-price.txt
echo "API_KEY=demo-only" > site/.env
echo "debug line 1" > site/debug.log
cat > site/Dockerfile <<'DOCKER'
FROM alpine:3.20
COPY . /srv
CMD ["find", "/srv", "-type", "f"]
DOCKER
