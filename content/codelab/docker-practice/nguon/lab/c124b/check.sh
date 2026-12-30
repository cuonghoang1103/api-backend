#!/usr/bin/env bash
set -u
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet  · $2"; exit 1; }
docker image inspect dkp-c124b:final >/dev/null 2>&1 || fail "Chưa có ảnh dkp-c124b:final" "There is no image dkp-c124b:final yet"
chay() { docker run --rm --name dkp-c124b-try --label dkp.lab=c124b dkp-c124b:final "$@"; }
[ "$(chay cat /rates.csv)" = parcel,8 ] || fail "Bảng cước trong ảnh là: $(chay cat /rates.csv)" "The table in the image says: $(chay cat /rates.csv)"
chay ls /input | grep -q draft.csv && fail "Bản nháp draft.csv đã lọt vào ảnh" "The draft draft.csv got into the image"
[ -f rates/draft.csv ] || fail "draft.csv phải còn nguyên trong thư mục của bạn" "draft.csv must stay in your folder"
echo "CSV files in the image: $(chay sh -c 'ls /rates.csv /input/*.csv' | tr '\n' ' ')"
echo ĐẠT
