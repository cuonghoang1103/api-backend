#!/usr/bin/env bash
set -eu
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet · $2"; exit 1; }
url=http://127.0.0.1:28115
bash monitor.sh backup.dump "$url/" || fail "Lượt tốt bị lỗi" "Good run failed"
grep -x ok pulse.txt || fail "Thiếu nhịp" "No pulse"
if bash monitor.sh empty.dump "$url/"; then fail "Tệp rỗng vẫn qua" "Empty file accepted"; fi
[ ! -e pulse.txt ] || fail "Còn nhịp cũ" "Old pulse remains"
if bash monitor.sh backup.dump "$url/missing"; then fail "404 vẫn qua" "404 accepted"; fi
[ ! -e pulse.txt ] || fail "Còn nhịp sau 404" "Pulse after 404"
bash monitor.sh backup.dump "$url/"
echo ĐẠT
