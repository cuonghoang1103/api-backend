#!/usr/bin/env bash
set -u
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet  · $2"; exit 1; }
thu() { bash find.sh "$1" 2>/dev/null | sort; }
trap 'rm -rf .thu; docker image rm dkp-c65a:moi >/dev/null 2>&1' EXIT
[ "$(thu tiny)" = "$(printf 'api 1.2.0\njob 1.1.7')" ] || { thu tiny; fail "find.sh tiny phải in đúng hai dòng: api 1.2.0 và job 1.1.7" "find.sh tiny must print exactly two lines: api 1.2.0 and job 1.1.7"; }
[ "$(thu left)" = "$(printf 'api 3.0.0\nweb 3.0.0')" ] || { thu left; fail "find.sh left phải in api 3.0.0 và web 3.0.0" "find.sh left must print api 3.0.0 and web 3.0.0"; }
[ -z "$(thu nothing)" ] || fail "Gói không có ở đâu thì không in gì cả" "For an unknown package print nothing"
# Ảnh mới ra đời sau script / An image that appears after the script was written
rm -rf .thu; mkdir .thu; cp parts/Dockerfile .thu/; echo "tiny 2.0.0" > .thu/packages.txt
docker build -q --label dkp.lab=c65a -t dkp-c65a:moi .thu >/dev/null || fail "Không dựng được ảnh thử" "The test image does not build"
grep -qx 'moi 2.0.0' <<< "$(thu tiny)" || fail "Có thêm ảnh dkp-c65a:moi mà find.sh không thấy. Đừng ghi cứng tên ảnh" "find.sh misses the new image dkp-c65a:moi. Do not list the images by hand"
echo "tiny:"; thu tiny
echo ĐẠT
