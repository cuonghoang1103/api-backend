#!/usr/bin/env bash
set -u
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet  · $2"; exit 1; }
co() { [ "$(docker image inspect "$1" --format '{{index .Config.Labels "dkp.lab"}}' 2>/dev/null)" = c42a ] || fail "Chưa có ảnh $1 mang nhãn dkp.lab=c42a" "There is no image $1 with the label dkp.lab=c42a yet"; }
co dkp-c42a:ok
[ "$(docker image inspect dkp-c42a:ok --format '{{.Config.User}}')" = 1001 ] || fail "Ảnh phải vẫn chạy bằng người dùng 1001" "The image must still run as user 1001"
chu=$(docker run --rm dkp-c42a:ok stat -c %u:%g /data/photos.bin /data/menu.txt | sort -u)
[ "$chu" = 1001:1001 ] || fail "Tệp trong /data phải thuộc 1001:1001, đang là: $chu" "The files in /data must belong to 1001:1001, now: $chu"
nang() { docker history "$1" --human=false --format '{{.Size}} {{.CreatedBy}}' | awk '$1 > 1000000' | wc -l | tr -d ' '; }
[ "$(nang dkp-c42a:ok)" = 2 ] || fail "Ảnh vẫn có $(nang dkp-c42a:ok) tầng trên 1 MB, phải còn 2 (Alpine và COPY)" "The image has $(nang dkp-c42a:ok) layers above 1 MB, 2 are enough (Alpine and COPY)"
docker images --filter label=dkp.lab=c42a --format '{{.Tag}}  {{.Size}}'
echo "owner $chu"
echo ĐẠT
