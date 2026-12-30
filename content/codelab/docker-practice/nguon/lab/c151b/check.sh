#!/usr/bin/env bash
set -u
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet  · $2"; exit 1; }
hoi() { docker run --rm --name dkp-c151b-look --label dkp.lab=c151b dkp-c151b:shop; }
dung_anh() { bash build.sh "$1" "$2" > build.log 2>&1 || fail "Dựng bị lỗi, đọc build.log" "The build fails, read build.log"; }
dung_anh basic.txt 1101; [ "$(hoi)" = 'price list for account: basic' ] || fail "Ngày 1101 với mã basic mà ra: $(hoi)" "Date 1101 with the basic token gives: $(hoi)"
dung_anh partner.txt 1102; [ "$(hoi)" = 'price list for account: partner' ] || fail "Đổi mã và ngày rồi mà vẫn ra: $(hoi)" "After a new token and a new date it still says: $(hoi)"
dung_anh partner.txt 1102; grep -q '^#[0-9]* CACHED' build.log || fail "Cùng ngày thì phải dùng lại cache" "With the same date the cache should be used"
! docker history --no-trunc dkp-c151b:shop | grep -q partner-demo || fail "Mã truy cập nằm trong lịch sử ảnh" "The token is in the history of the image"
printf 'FROM alpine:3.20 as x\n' > shop/thu.txt; { grep -m1 '^# *check=' shop/Dockerfile || echo '# no check line'; cat shop/thu.txt; } > shop/Dockerfile.thu
if docker build --check -f shop/Dockerfile.thu shop >/dev/null 2>&1; then c=; else c=co; fi; rm -f shop/thu.txt shop/Dockerfile.thu
head -1 shop/Dockerfile | grep -Eq '^# *check=.*error=true' && [ -n "$c" ] || fail "Dòng đầu Dockerfile chưa biến cảnh báo thành lỗi" "The first line of the Dockerfile does not turn warnings into errors"
rm -f build.log
hoi
echo ĐẠT
