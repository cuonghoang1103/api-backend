#!/usr/bin/env bash
set -u
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet  · $2"; exit 1; }
xem() { docker container inspect "$1" --format "$2" 2>/dev/null; }
xem dkp-c82b-trial '{{.Name}}' >/dev/null && fail "dkp-c82b-trial vẫn còn" "dkp-c82b-trial is still there"
chay=$(xem dkp-c82b-shop '{{.State.Status}}') || fail "Không thấy container dkp-c82b-shop" "The container dkp-c82b-shop is missing"
[ "$chay" = running ] || fail "dkp-c82b-shop đang ở trạng thái: $chay" "The state of dkp-c82b-shop is: $chay"
[ "$(docker port dkp-c82b-shop)" = '80/tcp -> 127.0.0.1:28221' ] || fail "Cổng của dkp-c82b-shop chưa đúng: $(docker port dkp-c82b-shop)" "The port of dkp-c82b-shop is not right: $(docker port dkp-c82b-shop)"
curl -s -m 5 http://127.0.0.1:28221 | grep '<title>' || fail "Máy bạn chưa mở được trang ở cổng 28221" "Your computer cannot open the page on port 28221 yet"
[ "$(xem dkp-c82b-shop '{{index .Config.Labels "dkp.lab"}}')" = c82b ] || fail "dkp-c82b-shop thiếu nhãn dkp.lab=c82b" "dkp-c82b-shop has no label dkp.lab=c82b"
echo ĐẠT
