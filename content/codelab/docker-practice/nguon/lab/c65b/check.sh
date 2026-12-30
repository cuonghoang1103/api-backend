#!/usr/bin/env bash
set -u
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet  · $2"; exit 1; }
co() { [ "$(docker image inspect "$1" --format '{{index .Config.Labels "dkp.lab"}}' 2>/dev/null)" = c65b ] || fail "Chưa có ảnh $1 mang nhãn dkp.lab=c65b" "There is no image $1 with the label dkp.lab=c65b yet"; }
co dkp-c65b:ok
chay() { docker run --rm -i dkp-c65b:ok >/dev/null 2>&1; echo $?; }
hai=$(chay < scan/monday.txt) sau=$(chay < scan/friday.txt)
[ "$hai" = 0 ] || fail "monday.txt không có gì vá được ở mức HIGH, CRITICAL nên phải thoát 0, đang thoát $hai" "monday.txt has nothing at HIGH or CRITICAL that can be fixed, expected exit 0, got $hai"
[ "$sau" = 1 ] || fail "friday.txt có CRITICAL đã có bản vá nên phải thoát 1, đang thoát $sau" "friday.txt has a CRITICAL with a fix, expected exit 1, got $sau"
bay=$(echo "LOW fixed HIGH-tools" | chay)
[ "$bay" = 0 ] || fail "Gói tên HIGH-tools ở mức LOW không được chặn. Hãy so cột đầu, đừng tìm chữ trong cả dòng" "A LOW package named HIGH-tools must pass. Compare the first column, do not search the whole line"
trong=$(printf '' | chay)
[ "$trong" = 2 ] || fail "Đầu vào trống phải thoát 2, vì có thể máy quét đã hỏng, đang thoát $trong" "Empty input must exit 2, the scanner may have failed, got $trong"
echo "monday.txt  -> $hai"
echo "friday.txt  -> $sau"
echo "empty input -> $trong"
docker run --rm -i dkp-c65b:ok < scan/friday.txt
[ $? = 1 ] || fail "Lượt chạy lại không ra cùng kết quả" "The second run gives another result"
echo ĐẠT
