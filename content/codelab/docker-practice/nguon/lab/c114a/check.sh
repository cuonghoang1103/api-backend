#!/usr/bin/env bash
set -u
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet  · $2"; exit 1; }
goc=http://127.0.0.1:28114
[ -f deploy.sh ] || fail "Thiếu deploy.sh" "deploy.sh is missing"
bash deploy.sh good >/dev/null 2>&1 || fail "deploy.sh good phải trả mã 0" "deploy.sh good must return 0"
[ "$(cat deployed.txt)" = good ] || fail "Sau bản tốt, deployed.txt phải ghi good" "After the good release deployed.txt must say good"
bash deploy.sh bad >/dev/null 2>&1; ma=$?
[ "$(cat deployed.txt)" = good ] || fail "deployed.txt đã bị ghi thành $(cat deployed.txt)" "deployed.txt was changed to $(cat deployed.txt)"
ban=$(curl -s "$goc")
[ "$ban" = good ] || fail "Sau khi bản bad hỏng, khách đang nhận: ${ban:-không có gì}" "After bad failed, visitors get: ${ban:-nothing}"
[ "$ma" != 0 ] || fail "deploy.sh bad vẫn trả mã 0, CI sẽ tưởng đã xong" "deploy.sh bad still returns 0, so CI would think it worked"
echo "deploy.sh bad: exit code $ma, visitors get $ban, deployed.txt says $(cat deployed.txt)"
echo ĐẠT
