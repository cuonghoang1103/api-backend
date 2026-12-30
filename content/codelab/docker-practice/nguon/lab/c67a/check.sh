#!/usr/bin/env bash
set -u
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet  · $2"; exit 1; }
co() { [ "$(docker image inspect "$1" --format '{{index .Config.Labels "dkp.lab"}}' 2>/dev/null)" = c67a ] || fail "Chưa có ảnh $1 mang nhãn dkp.lab=c67a" "There is no image $1 with the label dkp.lab=c67a yet"; }
# Dựng thử trên một bản sao, để không đụng tới thư mục của bạn / Test builds use a copy of your folder
dung() { docker build --progress=plain --label dkp.lab=c67a -t dkp-c67a:thu "$@" 2>&1; }
don() { rm -rf .thu; docker image rm dkp-c67a:thu >/dev/null 2>&1; }
trap don EXIT
rm -rf .thu; cp -r tariff .thu
co dkp-c67a:test; co dkp-c67a:prod
[ "$(docker run --rm --read-only --cap-drop=ALL dkp-c67a:prod)" = "$(cat tariff/expected.txt)" ] || fail "Bản prod chạy với --read-only --cap-drop=ALL chưa in đúng bảng cước" "The prod image with --read-only --cap-drop=ALL does not print the tariff"
[ "$(docker image inspect dkp-c67a:prod --format '{{.Config.User}}')" = 10001:10001 ] || fail "Bản prod phải khai USER 10001:10001" "The prod image must declare USER 10001:10001"
[ "$(docker run --rm dkp-c67a:prod stat -c %u:%g /tariff.txt)" = 10001:10001 ] || fail "/tariff.txt phải thuộc 10001:10001" "/tariff.txt must belong to 10001:10001"
[ -z "$(docker run --rm dkp-c67a:prod find / -name fixtures.bin -not -path '/proc/*' 2>/dev/null)" ] || fail "Bản prod vẫn chứa fixtures.bin" "The prod image still holds fixtures.bin"
nang=$(docker history dkp-c67a:prod --human=false --format '{{.Size}}' | awk '$1 > 1000000' | wc -l | tr -d ' ')
[ "$nang" = 1 ] || fail "Bản prod còn $nang tầng trên 1 MB, chỉ Alpine được lớn như vậy" "The prod image has $nang layers above 1 MB, only Alpine may be that big"
[ -n "$(docker run --rm dkp-c67a:test ls /src/expected.txt 2>/dev/null)" ] || fail "Bản test phải có /src/expected.txt" "The test image must hold /src/expected.txt"
echo "zone D 10" >> .thu/raw.txt
if dung .thu > .thu/log; then fail "Bảng cước sai mà bản mặc định vẫn dựng xong" "A wrong tariff still passes the default build"; fi
docker images --filter label=dkp.lab=c67a --format '{{.Tag}}  {{.Size}}' | grep -v thu
docker run --rm --read-only --cap-drop=ALL dkp-c67a:prod
echo "wrong tariff -> build stops"
echo ĐẠT
