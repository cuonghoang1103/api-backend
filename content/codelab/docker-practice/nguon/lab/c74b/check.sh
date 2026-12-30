#!/usr/bin/env bash
set -u
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet  · $2"; exit 1; }
xem() { docker container inspect "$1" --format "$2" 2>/dev/null; }
xem dkp-c74b-app '{{.Name}}' >/dev/null || fail "Không thấy container dkp-c74b-app" "The container dkp-c74b-app is missing"
docker exec dkp-c74b-app test -f /keys/token || fail "Ứng dụng chưa thấy /keys/token" "The app does not see /keys/token yet"
docker exec dkp-c74b-app cat /keys/token | cmp - sample.key || fail "Nội dung /keys/token khác sample.key" "/keys/token differs from sample.key"
quyen=$(docker exec dkp-c74b-app stat -c %a /keys/token)
[ "$quyen" = 600 ] || fail "Quyền của /keys/token đang là $quyen, cần 600" "The mode of /keys/token is $quyen, 600 is wanted"
docker diff dkp-c74b-app | grep /keys/token && fail "Khoá nằm cả ở tầng ghi. Chạy cleanup.sh --yes rồi làm lại, đừng dùng docker cp" "The key is in the writable layer too. Run cleanup.sh --yes and start again, without docker cp"
echo "/keys/token $quyen"
echo ĐẠT
