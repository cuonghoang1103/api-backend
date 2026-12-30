#!/usr/bin/env bash
set -u
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet  · $2"; exit 1; }
web=http://127.0.0.1:28115
[ "$(docker container inspect dkp-c115b-web --format '{{.State.Running}}' 2>/dev/null)" = true ] || fail "Trang web dkp-c115b-web chưa chạy" "The site dkp-c115b-web is not running"
# Mỗi lượt đều bắt đầu với một nhịp cũ còn sót lại / Every try starts with an old pulse lying around
thu() { echo old > pulse.txt; bash monitor.sh "$1" "$2" >/dev/null 2>&1; ma=$?; nhip=$(cat pulse.txt 2>/dev/null || echo none); }
thu good.dump "$web/"
[ "$ma $nhip" = '0 ok' ] || fail "Mọi thứ đều tốt mà mã là $ma, nhịp là $nhip" "All is well, but the code is $ma and the pulse is $nhip"
printf 'good backup, good page   exit %s, pulse %s\n' "$ma" "$nhip"
thu empty.dump "$web/"
[ "$ma" != 0 ] && [ "$nhip" = none ] || fail "Bản sao rỗng mà mã là $ma, nhịp là $nhip" "The backup is empty, but the code is $ma and the pulse is $nhip"
printf 'empty backup             exit %s, pulse %s\n' "$ma" "$nhip"
thu good.dump "$web/no-page"
[ "$ma" != 0 ] && [ "$nhip" = none ] || fail "Trang trả 404 mà mã là $ma, nhịp là $nhip" "The page answers 404, but the code is $ma and the pulse is $nhip"
printf 'page answers 404         exit %s, pulse %s\n' "$ma" "$nhip"
echo ĐẠT
