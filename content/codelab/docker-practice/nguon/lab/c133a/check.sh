#!/usr/bin/env bash
set -u
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet  · $2"; exit 1; }
bash test.sh >/dev/null || fail "bash test.sh vẫn đỏ" "bash test.sh is still red"
bash test.sh >/dev/null || fail "Lượt thử thứ hai lại đỏ" "The second run is red again"
# Bỏ luật ra một lát, bài thử phải đỏ ngay / Without the rule the test must turn red at once
cp seed/01.sql luat.sql
sed '/UNIQUE/d; s/starts text NOT NULL,/starts text NOT NULL/' luat.sql > seed/01.sql
bash test.sh >/dev/null; khongluat=$?
cat luat.sql > seed/01.sql; rm luat.sql
[ "$khongluat" = 1 ] || fail "Bỏ UNIQUE khỏi tệp mẫu mà bài thử không đỏ, dữ liệu cũ vẫn còn đâu đó" "Without UNIQUE in the seed the test must turn red. Old data is still kept somewhere"
bash test.sh
echo "without UNIQUE the same test is red"
echo ĐẠT
