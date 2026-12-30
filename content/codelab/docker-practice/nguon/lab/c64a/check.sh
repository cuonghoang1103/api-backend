#!/usr/bin/env bash
set -u
set -o pipefail
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet · $2"; exit 1; }
for anh in dkp-c64a:ok; do
  nhan=$(docker image inspect "$anh" --format '{{index .Config.Labels "dkp.lab"}}' 2>/dev/null) || fail "Chưa có ảnh $anh" "Missing image $anh"
  [ "$nhan" = c64a ] || fail "Sai nhãn $anh" "Wrong label on $anh"
done
[ "$(head -2 status.txt)" = '10001
10001' ] || fail "Sai UID hoặc GID" "Check UID and GID"
grep -Eq '^CapEff:[[:space:]]+0+$' status.txt || fail "Còn quyền hiệu lực" "Check capabilities"
grep -Eq '^NoNewPrivs:[[:space:]]+1$' status.txt || fail "Chưa chặn tăng quyền" "Check no-new-privileges"
grep -Eq '^Seccomp:[[:space:]]+2$' status.txt || fail "Cần bộ lọc seccomp" "Need seccomp filtering"
echo ĐẠT
