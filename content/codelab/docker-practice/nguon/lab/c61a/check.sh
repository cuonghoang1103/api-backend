#!/usr/bin/env bash
set -u
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet  · $2"; exit 1; }
co() { [ "$(docker image inspect "$1" --format '{{index .Config.Labels "dkp.lab"}}' 2>/dev/null)" = c61a ] || fail "Chưa có ảnh $1 mang nhãn dkp.lab=c61a" "There is no image $1 with the label dkp.lab=c61a yet"; }
# Dựng thử trên một bản sao, để không đụng tới thư mục của bạn / Test builds use a copy of your folder
dung() { docker build --progress=plain --label dkp.lab=c61a -t dkp-c61a:thu "$@" 2>&1; }
don() { rm -rf .thu; docker image rm dkp-c61a:thu >/dev/null 2>&1; }
trap don EXIT
rm -rf .thu; cp -r race .thu
co dkp-c61a:ok
ra=$(docker run --rm dkp-c61a:ok | paste -sd ' ' -)
[ "$ra" = "2 9 10" ] || fail "Ảnh phải in 2 9 10, đang in: $ra" "The image must print 2 9 10, it prints: $ra"
[ "$(cat race/expected.txt | paste -sd ' ' -)" = "2 9 10" ] || fail "Đừng sửa expected.txt cho khớp" "Do not change expected.txt to make it fit"
# Cố ý làm kết quả sai: lượt dựng mặc định phải dừng lại / A wrong result must stop the default build
echo 7 >> .thu/numbers.txt
if dung .thu > .thu/log; then fail "Kết quả sai mà lượt dựng mặc định vẫn xong. Stage cuối chưa phụ thuộc vào test" "A wrong result still builds. The last stage does not depend on test"; fi
grep -q 'cmp /out.txt' .thu/log || { tail -3 .thu/log; fail "Bản dựng thử hỏng ở chỗ khác, không phải ở bước cmp" "The test build fails somewhere else, not at cmp"; }
[ -z "$(docker run --rm dkp-c61a:ok ls / | grep expected)" ] || fail "expected.txt nằm trong ảnh cuối, tệp đó chỉ dùng để kiểm" "expected.txt is in the final image, it is only for the test"
echo "$ra"
echo "wrong result -> default build stops at cmp"
echo ĐẠT
