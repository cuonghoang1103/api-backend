#!/usr/bin/env bash
set -u
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet  · $2"; exit 1; }
web=http://127.0.0.1:28125
ma() { curl -s -o /dev/null -w '%{http_code}' "$1"; }
[ "$(curl -s "$web/health")" = v2 ] || fail "Người dùng đang nhận bản: $(curl -s "$web/health" | head -1)" "Users get the release: $(curl -s "$web/health" | head -1)"
[ "$(ma "$web/report")" = 401 ] || fail "/report đang trả mã $(ma "$web/report")" "/report answers $(ma "$web/report")"
[ -f gate.sh ] || fail "Chưa có gate.sh" "There is no gate.sh yet"
bash gate.sh "$web" >/dev/null 2>&1 || fail "gate.sh từ chối bản đang chạy tốt" "gate.sh refuses the good release"
# Bật tạm bản cũ để thử chốt / Start the old release for a moment to test the gate
docker run --rm -d --name dkp-c125a-old --label dkp.lab=c125a -p 127.0.0.1:28127:3000 dkp-c125a:v1 >/dev/null
for i in {1..20}; do curl -fsS http://127.0.0.1:28127/health >/dev/null 2>&1 && break; sleep 0.5; done
bash gate.sh http://127.0.0.1:28127 >/dev/null 2>&1; chot=$?
docker rm -f dkp-c125a-old >/dev/null
[ "$chot" != 0 ] || fail "gate.sh cho cả bản v1 đi qua" "gate.sh also lets v1 pass"
[ -s incident.txt ] || fail "Chưa có incident.txt" "There is no incident.txt yet"
echo "release $(curl -s "$web/health"), /report answers $(ma "$web/report"), gate.sh stops v1 with exit code $chot"
echo ĐẠT
