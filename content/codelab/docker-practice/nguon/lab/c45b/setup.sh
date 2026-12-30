#!/usr/bin/env bash
set -eu
# 1. Ảnh bài này cần, và tên chưa ai dùng / The image this lab needs, and free names
anh=nginx:1.27-alpine
docker image inspect "$anh" >/dev/null 2>&1 || {
  echo "Chưa dựng được: máy bạn thiếu ảnh $anh, hoặc Docker chưa bật. Hãy chạy: docker pull $anh"
  echo "Cannot start: the image $anh is missing, or Docker is not running. Run: docker pull $anh"
  exit 1
}
if [ -n "$(docker ps -aq --filter name=dkp-c45b)$(docker images -q --filter 'reference=dkp-c45b:*')" ]; then
  echo "Đã có thứ mang tên dkp-c45b từ lần trước. Hãy chạy: bash cleanup.sh --yes"
  echo "Something named dkp-c45b is left from an earlier try. Run: bash cleanup.sh --yes"
  exit 1
fi
# Thư mục shop của lần trước được đổi tên, không bị xoá / An older shop folder is renamed, not deleted
[ ! -e shop ] || mv shop "shop-cu-$(date +%H%M%S)"
# 2. Trang một tệp, nginx chỉ trả tệp có thật / One page, nginx answers only for real files
mkdir -p shop/site
echo "<h1>Shop</h1>" > shop/site/index.html
echo "h1 { color: teal; }" > shop/site/theme.css
cat > shop/site.conf <<'TXT'
server {
  listen 80;
  root /usr/share/nginx/html;
  location / {
    try_files $uri =404;
  }
}
TXT
cat > shop/Dockerfile <<'DOCKER'
FROM nginx:1.27-alpine
COPY site.conf /etc/nginx/conf.d/default.conf
COPY site /usr/share/nginx/html
DOCKER
