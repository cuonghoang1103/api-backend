#!/usr/bin/env bash
set -u
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet  · $2"; exit 1; }
web=http://127.0.0.1:28126
[ "$(curl -s "$web/api/story")" = 'the river is falling' ] || fail "/api/story đang trả mã $(curl -s -o /dev/null -w '%{http_code}' "$web/api/story")" "/api/story answers $(curl -s -o /dev/null -w '%{http_code}' "$web/api/story")"
[ "$(curl -s "$web/api/none")" = 'no such story' ] || fail "Đường khác dưới /api/ chưa tới được api" "Other paths under /api/ do not reach the api"
curl -s "$web/" | grep -q 'Welcome to nginx' || fail "Trang chủ đã hỏng" "The home page is broken"
[ -f gate.sh ] || fail "Chưa có gate.sh" "There is no gate.sh yet"
bash gate.sh "$web" >/dev/null 2>&1 || fail "gate.sh báo hỏng khi trang đang tốt" "gate.sh fails while the site is fine"
bash gate.sh "$web/nowhere" >/dev/null 2>&1; chot=$?
[ "$chot" != 0 ] || fail "gate.sh vẫn đạt với địa chỉ chỉ toàn 404" "gate.sh passes for an address that only answers 404"
[ -s incident.txt ] || fail "Chưa có incident.txt" "There is no incident.txt yet"
echo "/api/story: $(curl -s "$web/api/story")"
echo "gate.sh on a wrong address: exit code $chot"
echo ĐẠT
