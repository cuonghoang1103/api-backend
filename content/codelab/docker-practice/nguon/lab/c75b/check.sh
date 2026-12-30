#!/usr/bin/env bash
set -u
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet  · $2"; exit 1; }
xem() { docker container inspect "$1" --format "$2" 2>/dev/null; }
nhan=$(docker volume inspect dkp-c75b-test -f '{{index .Labels "dkp.lab"}}' 2>/dev/null) || fail "Chưa có volume dkp-c75b-test" "The volume dkp-c75b-test does not exist yet"
[ "$nhan" = c75b ] || fail "dkp-c75b-test thiếu nhãn dkp.lab=c75b" "dkp-c75b-test has no label dkp.lab=c75b"
for ten in live test; do
  that=$(docker run --rm --name dkp-c75b-check --label dkp.lab=c75b -v "dkp-c75b-$ten:/d:ro" alpine:3.20 sh -c 'cd /d && find . -type f -exec sha256sum {} + | sort -k2')
  [ -f "$ten.sum" ] || fail "Chưa có tệp $ten.sum" "The file $ten.sum is missing"
  [ "$that" = "$(cat "$ten.sum")" ] || fail "$ten.sum không khớp với volume dkp-c75b-$ten (đủ ba tệp chưa?)" "$ten.sum does not match the volume dkp-c75b-$ten (are all three files in it?)"
done
cmp live.sum test.sum || fail "Hai volume khác nhau" "The two volumes differ"
wc -l < test.sum | tr -d ' '
echo ĐẠT
