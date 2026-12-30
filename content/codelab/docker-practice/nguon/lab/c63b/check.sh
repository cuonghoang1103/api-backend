#!/usr/bin/env bash
set -u
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet  · $2"; exit 1; }
doi() { bash gate.sh "$@" >/dev/null 2>&1; echo $?; }
nhe=$(docker image inspect dkp-c63b:light --format '{{.Size}}') || fail "Không thấy ảnh dkp-c63b:light, hãy chạy lại setup.sh" "No image dkp-c63b:light, run setup.sh again"
nang=$(docker image inspect dkp-c63b:heavy --format '{{.Size}}')
giua=$(( (nhe + nang) / 2 ))
a=$(doi dkp-c63b:light "$giua") b=$(doi dkp-c63b:heavy "$giua") c=$(doi dkp-c63b:heavy "$nang") d=$(doi dkp-c63b:heavy "$((nang - 1))") e=$(doi dkp-c63b:missing "$giua")
[ "$a" = 0 ] || fail "Ảnh nhẹ, ngưỡng $giua: phải thoát 0, đang thoát $a" "Light image, limit $giua: expected exit 0, got $a"
[ "$b" = 1 ] || fail "Ảnh nặng, ngưỡng $giua: phải thoát 1, đang thoát $b" "Heavy image, limit $giua: expected exit 1, got $b"
[ "$c" = 0 ] || fail "Đúng bằng ngưỡng thì phải thoát 0, đang thoát $c" "Exactly at the limit: expected exit 0, got $c"
[ "$d" = 1 ] || fail "Vượt ngưỡng một byte thì phải thoát 1, đang thoát $d" "One byte above the limit: expected exit 1, got $d"
[ "$e" = 2 ] || fail "Ảnh không tồn tại thì phải thoát 2, đang thoát $e" "An image that does not exist: expected exit 2, got $e"
echo "light, limit in the middle  -> $a"
echo "heavy, limit in the middle  -> $b"
echo "heavy, limit = its size     -> $c"
echo "heavy, limit one byte less  -> $d"
echo "missing image               -> $e"
echo ĐẠT
