#!/usr/bin/env bash
set -u
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet  · $2"; exit 1; }
co() { [ "$(docker image inspect "$1" --format '{{index .Config.Labels "dkp.lab"}}' 2>/dev/null)" = c52b ] || fail "Chưa có ảnh $1 mang nhãn dkp.lab=c52b" "There is no image $1 with the label dkp.lab=c52b yet"; }
# Dựng thử trên một bản sao, để không đụng tới thư mục của bạn / Test builds use a copy of your folder
dung() { docker build --progress=plain --label dkp.lab=c52b -t dkp-c52b:thu "$@" 2>&1; }
don() { rm -rf .thu; docker image rm dkp-c52b:thu >/dev/null 2>&1; }
trap don EXIT
rm -rf .thu; cp -r count .thu
co dkp-c52b:ok
dem=$(grep -c 7 count/visits.txt)
ra=$(docker run --rm dkp-c52b:ok)
[ "$ra" = "$dem" ] || fail "Ảnh phải in $dem, đang in: $ra" "The image must print $dem, it prints: $ra"
nang=$(docker history dkp-c52b:ok --human=false --format '{{.Size}}' | awk '$1 > 1000000' | wc -l | tr -d ' ')
[ "$nang" = 1 ] || fail "Ngoài Alpine vẫn còn tầng trên 1 MB, tức là visits.txt đã vào ảnh" "Besides Alpine there is still a layer above 1 MB, so visits.txt is in the image"
echo 777 >> .thu/visits.txt
dung .thu > .thu/log || fail "Bản dựng thử bị lỗi" "The test build fails"
[ "$(docker run --rm dkp-c52b:thu)" = "$((dem + 1))" ] || fail "Thêm một dòng có số 7 mà kết quả không tăng" "One more line with a 7 does not change the result"
docker images --filter label=dkp.lab=c52b --format '{{.Tag}}  {{.Size}}' | grep -v thu
echo "summary: $ra"
echo ĐẠT
