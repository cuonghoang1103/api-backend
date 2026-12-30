#!/usr/bin/env bash
set -u
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet  · $2"; exit 1; }
co() { [ "$(docker image inspect "$1" --format '{{index .Config.Labels "dkp.lab"}}' 2>/dev/null)" = c41b ] || fail "Chưa có ảnh $1 mang nhãn dkp.lab=c41b" "There is no image $1 with the label dkp.lab=c41b yet"; }
# Dựng thử trên một bản sao, để không đụng tới thư mục của bạn / Test builds use a copy of your folder
dung() { docker build --progress=plain --label dkp.lab=c41b -t dkp-c41b:thu "$@" 2>&1; }
don() { rm -rf .thu; docker image rm dkp-c41b:thu >/dev/null 2>&1; }
trap don EXIT
rm -rf .thu; cp -r site .thu
co dkp-c41b:ok
grep -qx 'COPY . /srv' site/Dockerfile || fail "Giữ nguyên dòng COPY . /srv, chỉ thêm .dockerignore" "Keep the line COPY . /srv, only add .dockerignore"
ra=$(docker run --rm dkp-c41b:ok | sort)
[ "$ra" = "$(printf '/srv/public/hours.txt\n/srv/public/index.html')" ] || { echo "$ra"; fail "Ảnh dkp-c41b:ok phải có đúng hai tệp trong public/" "The image dkp-c41b:ok must hold exactly the two files of public/"; }
# Sau này thêm tệp mới thì sao / What about files that appear later?
echo "Tet: closed" > .thu/public/tet.txt
echo "internal" > .thu/meeting.txt
dung .thu > .thu/log || fail "Bản dựng thử bị lỗi, xem lại .dockerignore" "The test build fails, look at .dockerignore"
sau=$(docker run --rm dkp-c41b:thu | sort)
! grep -q meeting <<< "$sau" || fail "Tệp lạ meeting.txt ở gốc vẫn lọt vào ảnh. Hãy loại hết rồi mới nhận lại public" "A new file meeting.txt still gets in. Exclude everything first, then let public back in"
grep -q tet.txt <<< "$sau" || fail "Tệp mới public/tet.txt chưa vào ảnh" "The new file public/tet.txt does not reach the image"
echo "$sau"
echo ĐẠT
