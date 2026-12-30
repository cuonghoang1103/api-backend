#!/usr/bin/env bash
set -u
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet  · $2"; exit 1; }
page() { curl -s http://127.0.0.1:28132; }
gan=$(docker inspect dkp-c132a-api-1 -f '{{range .Mounts}}{{.Type}} {{.Destination}} {{end}}')
case $gan in *'volume /app/node_modules'*) ;; *) fail "/app/node_modules chưa có chỗ riêng" "/app/node_modules has no place of its own yet" ;; esac
case $gan in *'bind /app '*) ;; *) fail "Thư mục pool phải còn gắn vào /app" "The folder pool must still be mounted at /app" ;; esac
[ ! -e pool/node_modules/tidy ] || fail "tidy nằm cả trên máy bạn, thư viện phải ở trong container" "tidy is on your machine too, libraries belong in the container"
[ "$(page)" = '** Swim ticket: 45 **' ] || fail "Trang đang trả: $(page)" "The page says: $(page)"
# Sửa thử một chữ rồi trả lại, xem trang có tự đổi không / Change one word for a moment, does the page follow?
truoc=$(docker inspect dkp-c132a-api-1 -f '{{.State.StartedAt}}')
cu=$(cat pool/src/price.js)
echo "module.exports = 'Test'" > pool/src/price.js
for i in {1..20}; do [ "$(page)" = '** Test **' ] && break; sleep 0.5; done
thay=$(page)
printf '%s\n' "$cu" > pool/src/price.js
for i in {1..20}; do [ "$(page)" = '** Swim ticket: 45 **' ] && break; sleep 0.5; done
[ "$thay" = '** Test **' ] || fail "Lưu tệp mà trang không đổi theo" "A saved file does not reach the page"
[ "$(docker inspect dkp-c132a-api-1 -f '{{.State.StartedAt}}')" = "$truoc" ] || fail "Container đã bị khởi động lại" "The container was restarted"
echo "saved file seen by the page, container not restarted: $(page)"
echo ĐẠT
