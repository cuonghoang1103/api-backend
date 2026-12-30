#!/usr/bin/env bash
set -u
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet  · $2"; exit 1; }
xem() { docker container inspect "$1" --format "$2" 2>/dev/null; }
docker compose config -q || fail "compose.yaml chưa hợp lệ, đọc dòng lỗi ở trên" "compose.yaml is not valid, read the line above"
for ten in web helper; do
  [ "$(xem dkp-c91a-$ten-1 '{{.State.Status}}')" = running ] || fail "Dịch vụ $ten chưa chạy" "The service $ten is not running"
  [ "$(xem dkp-c91a-$ten-1 '{{index .Config.Labels "dkp.lab"}}')" = c91a ] || fail "Dịch vụ $ten thiếu labels: [dkp.lab=c91a]" "The service $ten has no labels: [dkp.lab=c91a]"
done
[ "$(docker port dkp-c91a-web-1)" = '80/tcp -> 127.0.0.1:28311' ] || fail "Cổng của web chưa đúng: $(docker port dkp-c91a-web-1)" "The port of web is not right: $(docker port dkp-c91a-web-1)"
gan=$(xem dkp-c91a-web-1 '{{range .Mounts}}{{.Name}} {{.Destination}}{{end}}')
[ "$gan" = 'dkp-c91a_menu /menu' ] || fail "Phép gắn của web đang là: $gan" "The mount of web is: $gan"
docker exec dkp-c91a-helper-1 sh -c 'wget -qO- "$SHOP_URL"' 2>/dev/null | grep '<title>' || fail "helper chưa đọc được trang qua SHOP_URL" "helper cannot read the page through SHOP_URL yet"
echo ĐẠT
