#!/usr/bin/env bash
set -u
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet  · $2"; exit 1; }
xem() { docker container inspect "$1" --format "$2" 2>/dev/null; }
toi="$(id -u):$(id -g)"
ai=$(xem dkp-c73b-job '{{.Config.User}}') || fail "Không thấy container dkp-c73b-job" "The container dkp-c73b-job is missing"
[ "$ai" = "$toi" ] || fail "Container đang chạy bằng: $ai (của bạn là $toi)" "The container runs as: $ai (you are $toi)"
for tep in june.txt july.txt; do
  [ -f "out/$tep" ] || fail "Thiếu out/$tep" "out/$tep is missing"
  [ -O "out/$tep" ] || fail "out/$tep chưa thuộc về bạn" "out/$tep does not belong to you yet"
done
grep -x July out/july.txt || fail "out/july.txt chưa có chữ July" "out/july.txt does not say July yet"
grep -x checked out/june.txt || fail "Bạn chưa thêm được dòng checked vào out/june.txt" "The line checked is not in out/june.txt yet"
[ "$(xem dkp-c73b-job '{{index .Config.Labels "dkp.lab"}}')" = c73b ] || fail "dkp-c73b-job thiếu nhãn dkp.lab=c73b" "dkp-c73b-job has no label dkp.lab=c73b"
echo ĐẠT
