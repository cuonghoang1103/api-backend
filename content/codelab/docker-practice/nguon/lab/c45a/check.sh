#!/usr/bin/env bash
set -u
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet  · $2"; exit 1; }
co() { [ "$(docker image inspect "$1" --format '{{index .Config.Labels "dkp.lab"}}' 2>/dev/null)" = c45a ] || fail "Chưa có ảnh $1 mang nhãn dkp.lab=c45a" "There is no image $1 with the label dkp.lab=c45a yet"; }
# Dựng thử trên một bản sao, để không đụng tới thư mục của bạn / Test builds use a copy of your folder
dung() { docker build --progress=plain --label dkp.lab=c45a -t dkp-c45a:thu "$@" 2>&1; }
don() { rm -rf .thu; docker image rm dkp-c45a:thu >/dev/null 2>&1; }
trap don EXIT
rm -rf .thu; cp -r cafe .thu
co dkp-c45a:ok
goc=$(docker run --rm dkp-c45a:ok ls -A /usr/share/nginx/html | paste -sd ' ' -)
[ "$goc" = "50x.html index.html" ] || fail "Trong /usr/share/nginx/html chỉ nên có 50x.html và index.html, đang có: $goc" "/usr/share/nginx/html must hold only 50x.html and index.html, now: $goc"
docker run --rm dkp-c45a:ok cat /usr/share/nginx/html/index.html | grep -q '<p>latte 45000</p>' || fail "index.html chưa phải trang thực đơn do build.sh tạo ra" "index.html is not the menu page made by build.sh"
echo "tea 25000" >> .thu/menu.txt
dung .thu > .thu/log || fail "Bản dựng thử bị lỗi" "The test build fails"
docker run --rm dkp-c45a:thu cat /usr/share/nginx/html/index.html | grep -q 'tea 25000' || fail "Thêm món mới mà trang không đổi. build.sh phải chạy trong lúc dựng ảnh" "A new item does not reach the page. build.sh must run during the build"
[ "$(docker image inspect dkp-c45a:ok --format '{{json .Config.Cmd}}')" = "$(docker image inspect nginx:1.27-alpine --format '{{json .Config.Cmd}}')" ] || fail "Ảnh cuối phải dựa trên nginx:1.27-alpine và giữ lệnh khởi động của nó" "The final image must be based on nginx:1.27-alpine and keep its start command"
echo "old: $(docker run --rm dkp-c45a:old ls -A /usr/share/nginx/html | paste -sd ' ' -)"
echo "ok:  $goc"
echo ĐẠT
