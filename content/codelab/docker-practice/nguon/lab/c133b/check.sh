#!/usr/bin/env bash
set -u
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet  · $2"; exit 1; }
con() { docker ps -aq --filter name=dkp-c133b; }
[ -z "$(con)" ] || fail "Còn container cũ, chạy bash cleanup.sh --yes rồi thử lại" "An old container is left, run bash cleanup.sh --yes and try again"
bash suite.sh a seats.sql > a.log 2>&1 & p1=$!
bash suite.sh b seats.sql > b.log 2>&1 & p2=$!
wait "$p1"; m1=$?; wait "$p2"; m2=$?
[ "$m1$m2" = 00 ] || fail "Hai bộ chạy cùng lúc thì có bộ hỏng: $(cat a.log b.log | grep -m1 -i error)" "Two suites at the same time: one fails"
grep -q 'a uses 127.0.0.1:' a.log && grep -q 'b uses 127.0.0.1:' b.log || fail "Mỗi bộ phải in cổng của mình như cũ" "Each suite must print its port as before"
[ "$(head -1 a.log | cut -d: -f2)" != "$(head -1 b.log | cut -d: -f2)" ] || fail "Hai bộ dùng chung một cổng" "Both suites use the same port"
bash suite.sh c broken.sql >/dev/null 2>&1; hong=$?
[ "$hong" != 0 ] || fail "broken.sql phải làm bộ thử thoát với mã khác 0" "broken.sql must end with an exit code other than 0"
[ -z "$(con)" ] || fail "Bộ thử hỏng để lại container" "A failed suite leaves its container behind"
echo "a and b ran at the same time, c failed with exit code $hong, no container is left"
echo ĐẠT
