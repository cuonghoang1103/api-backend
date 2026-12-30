#!/usr/bin/env bash
set -u
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet  · $2"; exit 1; }
co() { [ "$(docker image inspect "$1" --format '{{index .Config.Labels "dkp.lab"}}' 2>/dev/null)" = c45b ] || fail "Chưa có ảnh $1 mang nhãn dkp.lab=c45b" "There is no image $1 with the label dkp.lab=c45b yet"; }
co dkp-c45b:ok
trap 'docker rm -f dkp-c45b-thu >/dev/null 2>&1' EXIT
docker run -d --name dkp-c45b-thu --label dkp.lab=c45b dkp-c45b:ok >/dev/null || fail "Không bật được container từ dkp-c45b:ok" "No container starts from dkp-c45b:ok"
goi() { docker exec dkp-c45b-thu curl -s -o /dev/null -w '%{http_code} %{content_type}' "http://127.0.0.1$1"; }
for lan in 1 2 3 4 5; do [ "$(goi /index.html)" = "000 " ] || break; sleep 1; done
don=$(goi /orders) css=$(goi /theme.css)
[ "$don" = "200 text/html" ] || fail "/orders đang trả: $don. Phải là 200 text/html" "/orders answers: $don. It must be 200 text/html"
[ "$css" = "200 text/css" ] || fail "/theme.css đang trả: $css. Phải là 200 text/css" "/theme.css answers: $css. It must be 200 text/css"
docker exec dkp-c45b-thu curl -s http://127.0.0.1/orders | grep -q '<h1>Shop</h1>' || fail "/orders chưa trả nội dung index.html" "/orders does not return index.html yet"
echo "/orders    -> $don"
echo "/theme.css -> $css"
echo ĐẠT
