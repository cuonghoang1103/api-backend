#!/usr/bin/env bash
set -u
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet  · $2"; exit 1; }
co() { [ "$(docker image inspect "$1" --format '{{index .Config.Labels "dkp.lab"}}' 2>/dev/null)" = c63a ] || fail "Chưa có ảnh $1 mang nhãn dkp.lab=c63a" "There is no image $1 with the label dkp.lab=c63a yet"; }
# Dựng thử trên một bản sao, để không đụng tới thư mục của bạn / Test builds use a copy of your folder
dung() { docker build --progress=plain --label dkp.lab=c63a -t dkp-c63a:thu "$@" 2>&1; }
don() { rm -rf .thu; docker image rm dkp-c63a:thu >/dev/null 2>&1; }
trap don EXIT
rm -rf .thu; cp -r cards .thu
co dkp-c63a:ok
[ "$(docker run --rm dkp-c63a:ok)" = "Happy New Year" ] || fail "Ảnh phải in Happy New Year" "The image must print Happy New Year"
nang=$(docker history dkp-c63a:ok --human=false --format '{{.Size}}' | awk '$1 > 1000000' | wc -l | tr -d ' ')
[ "$nang" = 1 ] || fail "Ảnh vẫn còn $nang tầng trên 1 MB, chỉ tầng của Alpine được lớn như vậy" "The image still has $nang layers above 1 MB, only the one of Alpine may be that big"
dung .thu > .thu/log || fail "Dockerfile hiện tại không dựng được" "The current Dockerfile does not build"
[ "$(docker run --rm dkp-c63a:thu)" = "Happy New Year" ] || fail "Dựng lại từ Dockerfile hiện tại thì không ra tấm thiệp" "A new build of the current Dockerfile does not give the card"
docker images --filter label=dkp.lab=c63a --format '{{.Tag}}  {{.Size}}' | grep -v thu
echo "layers above 1 MB: $nang"
echo ĐẠT
