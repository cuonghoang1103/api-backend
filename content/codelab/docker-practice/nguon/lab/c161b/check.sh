#!/usr/bin/env bash
set -u
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet  · $2"; exit 1; }
bash run.sh >/dev/null 2>&1 || fail "bash run.sh bị lỗi" "bash run.sh fails"
trong() { docker exec dkp-c161b-api "$@" 2>&1; }
for i in 1 2 3 4 5 6 7 8 9 10; do sleep 1; trong wget -qO- http://127.0.0.1:3000/health >/dev/null && break; done
[ "$(trong id -u)" = 1000 ] || fail "Container vẫn chạy bằng user $(trong id -u)" "The container still runs as user $(trong id -u)"
[ "$(trong wget -qO- --post-data=x http://127.0.0.1:3000/)" = saved ] || fail "Không lưu được ảnh, xem ai là chủ của /app/uploads" "Pictures cannot be saved, look who owns /app/uploads"
! trong sh -c 'echo x >> /app/index.js' >/dev/null || fail "Chương trình sửa được chính mã của nó, chỉ uploads mới cần ghi" "The program can change its own code, only uploads has to be writable"
[ "$(docker inspect dkp-c161b-api -f '{{if .Config.Healthcheck}}co{{end}}')" = co ] || fail "Ảnh chưa có HEALTHCHECK" "The image has no HEALTHCHECK"
for i in $(seq 1 35); do h=$(docker inspect dkp-c161b-api -f '{{.State.Health.Status}}'); [ "$h" = healthy ] && break; sleep 1; done
[ "$h" = healthy ] || fail "Phép kiểm sức khoẻ báo $h" "The health check says $h"
docker stop dkp-c161b-api >/dev/null
ma=$(docker inspect dkp-c161b-api -f '{{.State.ExitCode}}')
[ "$ma" = 0 ] && docker logs dkp-c161b-api 2>&1 | grep -q '^closing$' || fail "docker stop kết thúc với mã $ma, chương trình chưa kịp tự đóng" "docker stop ends with code $ma, the program did not close by itself"
echo "user 1000, picture saved, healthy, closed with code 0"
echo ĐẠT
