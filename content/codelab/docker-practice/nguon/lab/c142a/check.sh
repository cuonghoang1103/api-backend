#!/usr/bin/env bash
set -u
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet  · $2"; exit 1; }
r() { docker exec dkp-c142a-redis redis-cli "$@"; }
for x in 'linh 5930' 'minh 7714' 'thao 2046'; do
  set -- $x
  [ "$(r GET "code:$1")" = "$2" ] || fail "Mã của $1 đã mất hoặc đổi, ba người này đang chờ đăng nhập" "The code of $1 is gone or changed, these three are waiting to log in"
  t=$(r TTL "code:$1"); [ "$t" -gt 0 ] && [ "$t" -le 600 ] || fail "Mã của $1 vẫn sống mãi, TTL $t" "The code of $1 still lives forever, TTL $t"
done
bash send-code.sh check 1111 >/dev/null; t1=$(r TTL code:check)
sleep 2
bash send-code.sh check 2222 >/dev/null; t2=$(r TTL code:check)
r DEL code:check >/dev/null
[ "$t1" -gt 50 ] && [ "$t1" -le 60 ] || fail "Mã mới gửi phải sống 60 giây, TTL đang là $t1" "A new code must live for 60 seconds, its TTL is $t1"
[ "$t2" -gt 58 ] && [ "$t2" -le 60 ] || fail "Gửi lại mã thì phải đếm lại từ 60, TTL đang là $t2" "A code that is sent again must start at 60 again, its TTL is $t2"
echo "three waiting codes kept, all of them expire, a new code starts at $t2 seconds"
echo ĐẠT
