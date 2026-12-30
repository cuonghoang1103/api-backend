#!/usr/bin/env bash
set -u
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet  · $2"; exit 1; }
xem() { docker container inspect "$1" --format "$2" 2>/dev/null; }
chay=$(xem dkp-c74a-web '{{.State.Running}} {{.HostConfig.ReadonlyRootfs}}') || fail "Không thấy container dkp-c74a-web" "The container dkp-c74a-web is missing"
[ "$chay" = 'true true' ] || fail "Cần container đang chạy và gốc chỉ đọc. Xem docker logs dkp-c74a-web" "It must run with a read-only root. Look at docker logs dkp-c74a-web"
for cho in /var/cache/nginx /run; do
  xem dkp-c74a-web "{{index .HostConfig.Tmpfs \"$cho\"}}" | grep -q 'size=' || fail "$cho chưa phải tmpfs có giới hạn size" "$cho is not a tmpfs with a size limit"
done
docker exec dkp-c74a-web wget -qO- http://127.0.0.1/ | grep '<title>' || fail "nginx chưa trả lời" "nginx does not answer yet"
docker exec dkp-c74a-web touch /etc/nginx/x 2>&1 | grep 'Read-only' || fail "/etc/nginx vẫn ghi được" "/etc/nginx can still be written"
[ "$(xem dkp-c74a-web '{{index .Config.Labels "dkp.lab"}}')" = c74a ] || fail "dkp-c74a-web thiếu nhãn dkp.lab=c74a" "dkp-c74a-web has no label dkp.lab=c74a"
echo ĐẠT
