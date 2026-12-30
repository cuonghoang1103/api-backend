#!/usr/bin/env bash
set -eu
# 1. Ảnh bài này cần, và tên chưa ai dùng / The image this lab needs, and free names
anh=nginx:1.27-alpine
docker image inspect "$anh" >/dev/null 2>&1 || {
  echo "Chưa dựng được: máy bạn thiếu ảnh $anh, hoặc Docker chưa bật. Hãy chạy: docker pull $anh"
  echo "Cannot start: the image $anh is missing, or Docker is not running. Run: docker pull $anh"
  exit 1
}
if [ -n "$(docker ps -aq --filter name=dkp-c47a)$(docker images -q --filter 'reference=dkp-c47a:*')" ]; then
  echo "Đã có thứ mang tên dkp-c47a từ lần trước. Hãy chạy: bash cleanup.sh --yes"
  echo "Something named dkp-c47a is left from an earlier try. Run: bash cleanup.sh --yes"
  exit 1
fi
# Thư mục notice của lần trước được đổi tên, không bị xoá / An older notice folder is renamed, not deleted
[ ! -e notice ] || mv notice "notice-cu-$(date +%H%M%S)"
# 2. Trang thông báo, cạnh đó là bản nháp / The notice page, with a draft beside it
mkdir -p notice/public notice/drafts
echo "<h1>Version 3 is out</h1>" > notice/public/index.html
echo "price list, not approved" > notice/drafts/price.html
cat > notice/Dockerfile <<'DOCKER'
FROM nginx:1.27-alpine
COPY . /usr/share/nginx/html
DOCKER
