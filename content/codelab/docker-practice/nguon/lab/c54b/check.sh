#!/usr/bin/env bash
set -u
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet  · $2"; exit 1; }
co() { [ "$(docker image inspect "$1" --format '{{index .Config.Labels "dkp.lab"}}' 2>/dev/null)" = c54b ] || fail "Chưa có ảnh $1 mang nhãn dkp.lab=c54b" "There is no image $1 with the label dkp.lab=c54b yet"; }
co dkp-c54b:ok
dau() { find cache-svc -type f -exec cksum {} + | sort | cksum; }
cp svc/app.txt .app.cu; trap 'mv .app.cu svc/app.txt' EXIT
truoc=$(dau); echo "review $RANDOM" > svc/app.txt
BRANCH=fix-typo bash ci.sh > .ci.log 2>&1 || { cat .ci.log; rm -f .ci.log; fail "BRANCH=fix-typo bash ci.sh bị lỗi" "BRANCH=fix-typo bash ci.sh fails"; }
grep -q 'importing cache manifest from local' .ci.log || { rm -f .ci.log; fail "Nhánh fix-typo chưa đọc cache-svc, thiếu --cache-from" "The branch fix-typo does not read cache-svc, --cache-from is missing"; }
[ "$(dau)" = "$truoc" ] || { rm -f .ci.log; fail "Nhánh fix-typo vừa ghi vào cache-svc" "The branch fix-typo just wrote into cache-svc"; }
echo "main $RANDOM" > svc/app.txt
BRANCH=main bash ci.sh > .ci.log 2>&1 || { cat .ci.log; rm -f .ci.log; fail "BRANCH=main bash ci.sh bị lỗi" "BRANCH=main bash ci.sh fails"; }
rm -f .ci.log
[ "$(dau)" != "$truoc" ] || fail "Nhánh main không ghi gì vào cache-svc" "The branch main writes nothing into cache-svc"
echo "BRANCH=fix-typo -> reads cache-svc, writes nothing"
echo "BRANCH=main     -> reads cache-svc, writes it again"
echo ĐẠT
