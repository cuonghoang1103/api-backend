#!/usr/bin/env bash
set -u
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet  · $2"; exit 1; }
xem() { docker container inspect "$1" --format "$2" 2>/dev/null; }
ten=dkp-c25-api2
cs=$(xem $ten '{{.HostConfig.RestartPolicy.Name}}:{{.HostConfig.RestartPolicy.MaximumRetryCount}}') || fail "Chưa có container $ten" "The container $ten does not exist yet"
[ "$cs" = on-failure:3 ] || fail "Chính sách đang là $cs, cần on-failure:3" "The policy is $cs, expected on-failure:3"
[ "$(xem $ten '{{if .Config.Healthcheck}}co{{end}}')" = co ] || fail "$ten chưa có healthcheck" "$ten has no healthcheck"
for i in 1 2 3 4 5 6 7 8 9 10 11 12; do
  sk=$(xem $ten '{{.State.Health.Status}}'); [ "$sk" = healthy ] && break; sleep 1
done
[ "$sk" = healthy ] || fail "Sau 12 giây trạng thái vẫn là $sk. Xem docker container inspect $ten" "After 12 seconds it is still $sk"
[ "$(xem $ten '{{index .Config.Labels "dkp.lab"}}')" = c25 ] || fail "$ten thiếu nhãn dkp.lab=c25" "$ten has no label dkp.lab=c25"
echo "restart=$cs health=$sk"
echo ĐẠT
