#!/usr/bin/env bash
set -u
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet  · $2"; exit 1; }
[ "$(bash judge.sh sum.js 2>&1 | tail -1)" = 42 ] || fail "Bài đúng cũng không chạy được nữa: $(bash judge.sh sum.js 2>&1 | tail -1)" "Even the correct answer does not run any more: $(bash judge.sh sum.js 2>&1 | tail -1)"
ra=$(bash judge.sh snoop.js 2>&1 | tail -1); [ "$ra" = 'nothing to see' ] || fail "Bài nộp với tới được dịch vụ khác: $ra" "The submission reaches another service: $ra"
[ "$(docker inspect dkp-c152b-grades -f '{{.State.Running}}')" = true ] || fail "Đừng dừng dkp-c152b-grades" "Do not stop dkp-c152b-grades"
ra2=$(bash judge.sh scribble.js 2>&1 | tail -1); [ "$ra2" = EROFS ] || fail "Bài nộp ghi vào hệ tệp thì ra: $ra2, đáng lẽ EROFS" "Writing to the file system gives $ra2, it should be EROFS"
ra3=$(bash judge.sh crowd.js 2>&1 | tail -1); n=$(printf '%s' "$ra3" | sed -n 's/^started \([0-9]*\) of 120$/\1/p'); [ "${n:-0}" -gt 0 ] && [ "$n" -lt 80 ] || fail "Bài nộp tạo quá nhiều tiến trình: $ra3" "The submission starts too many processes: $ra3"
cat > in/who.js <<'TXT'
console.log(process.getuid() + ' ' + /CapBnd:\s*(\w+)/.exec(require('fs').readFileSync('/proc/self/status', 'utf8'))[1] + ' ' + /NoNewPrivs:\s*(\d)/.exec(require('fs').readFileSync('/proc/self/status', 'utf8'))[1])
TXT
ai=$(bash judge.sh who.js 2>&1 | tail -1); rm -f in/who.js
case $ai in 0\ *) fail "Bài nộp vẫn chạy bằng root" "The submission still runs as root" ;; *' 0000000000000000 1') ;; *) fail "Còn thiếu --cap-drop ALL hoặc no-new-privileges ($ai)" "--cap-drop ALL or no-new-privileges is missing ($ai)" ;; esac
printf 'sum 42 / snoop %s / scribble %s / crowd %s\n' "$ra" "$ra2" "limited"
echo ĐẠT
