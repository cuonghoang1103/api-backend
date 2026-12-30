#!/usr/bin/env bash
set -u
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet  · $2"; exit 1; }
co() { [ "$(docker image inspect "$1" --format '{{index .Config.Labels "dkp.lab"}}' 2>/dev/null)" = c64a ] || fail "Chưa có ảnh $1 mang nhãn dkp.lab=c64a" "There is no image $1 with the label dkp.lab=c64a yet"; }
co dkp-c64a:ok
[ "$(docker image inspect dkp-c64a:ok --format '{{.Config.User}}')" = 10001:10001 ] || fail "Ảnh phải tự khai người dùng 10001:10001 bằng USER" "The image itself must declare the user 10001:10001 with USER"
log=$(docker logs dkp-c64a-job 2>/dev/null) || fail "Không thấy container dkp-c64a-job" "The container dkp-c64a-job is missing"
lay() { awk -v k="$1:" '$1 == k {print $2}' <<< "$log"; }
[ "$(lay Uid)" = 10001 ] || fail "Tiến trình đang chạy bằng UID $(lay Uid)" "The process runs with UID $(lay Uid)"
[ "$(lay CapEff)" = 0000000000000000 ] || fail "CapEff đang là $(lay CapEff), phải toàn số 0" "CapEff is $(lay CapEff), it must be all zeros"
[ "$(lay NoNewPrivs)" = 1 ] || fail "NoNewPrivs đang là $(lay NoNewPrivs), phải là 1" "NoNewPrivs is $(lay NoNewPrivs), it must be 1"
docker container inspect dkp-c64a-job --format '{{.HostConfig.CapDrop}}' | grep -q ALL || fail "Lệnh docker run thiếu --cap-drop=ALL" "docker run has no --cap-drop=ALL"
echo "$log"
echo ĐẠT
