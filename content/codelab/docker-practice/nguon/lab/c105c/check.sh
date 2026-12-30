#!/usr/bin/env bash
set -u
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet  · $2"; exit 1; }
goc=http://127.0.0.1:28107/api
[ -f gate.sh ] || fail "Chưa có gate.sh" "There is no gate.sh yet"
for ten in api worker; do
  dang=$(docker container inspect "dkp-c105c-$ten-1" --format '{{.Config.Image}}' 2>/dev/null)
  [ "$dang" = dkp-c105c:v2 ] || fail "$ten đang chạy ảnh: $dang" "$ten runs the image: $dang"
done
[ "$(curl -s "$goc/tickets")" = 1 ] || fail "Sổ phải còn đúng một phiếu, đang là: $(curl -s "$goc/tickets")" "The book must still hold exactly one ticket, it says: $(curl -s "$goc/tickets")"
docker compose exec -T db psql -U postgres -d shop -Atc "SELECT 1 FROM information_schema.columns WHERE table_name = 'tickets' AND column_name = 'note'" | grep -qx 1 || fail "Bảng tickets chưa có cột note" "The table tickets has no column note yet"
bash gate.sh >/dev/null 2>&1 || fail "gate.sh không cho bản v2 qua" "gate.sh does not let v2 pass"
# Cho gate.sh gặp lại bản cũ xem nó có chặn không / Show gate.sh the old version, it must refuse
TAG=v1 docker compose up -d --no-deps --wait api >/dev/null 2>&1; docker compose exec -T nginx nginx -s reload 2>/dev/null; sleep 2
bash gate.sh >/dev/null 2>&1 && chan=khong || chan=co
TAG=v2 docker compose up -d --no-deps --wait api >/dev/null 2>&1; docker compose exec -T nginx nginx -s reload 2>/dev/null; sleep 2
[ "$chan" = co ] || fail "gate.sh cho cả bản v1 qua" "gate.sh lets v1 pass as well"
printf 'v1  gate.sh refuses\nv2  gate.sh passes\ntickets  %s\n' "$(curl -s "$goc/tickets")"
echo ĐẠT
