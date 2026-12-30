#!/usr/bin/env bash
set -u
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet  · $2"; exit 1; }
xem() { docker container inspect "$1" --format "$2" 2>/dev/null; }
[ -s status.txt ] || fail "Chưa có status.txt, hoặc tệp rỗng" "status.txt is missing or empty"
grep -x 'waiting=7' status.txt || fail "status.txt phải có dòng waiting=7" "status.txt must hold the line waiting=7"
ma=$(xem dkp-c84a-queue '{{.Id}}') || fail "Không thấy container dkp-c84a-queue" "The container dkp-c84a-queue is missing"
kieu=$(xem dkp-c84a-helper '{{.HostConfig.NetworkMode}}') || fail "Không thấy container dkp-c84a-helper" "The container dkp-c84a-helper is missing"
[ "$kieu" = "container:$ma" ] || fail "dkp-c84a-helper chưa dùng chung mạng với dkp-c84a-queue, đang là: $kieu" "dkp-c84a-helper does not share the network of dkp-c84a-queue, it uses: $kieu"
docker exec dkp-c84a-helper netstat -lnt | grep -o '127.0.0.1:9000' || fail "Từ dkp-c84a-helper chưa thấy cổng 9000. Nó có đang chạy không?" "dkp-c84a-helper does not see port 9000. Is it running?"
[ "$(xem dkp-c84a-helper '{{index .Config.Labels "dkp.lab"}}')" = c84a ] || fail "dkp-c84a-helper thiếu nhãn dkp.lab=c84a" "dkp-c84a-helper has no label dkp.lab=c84a"
echo ĐẠT
