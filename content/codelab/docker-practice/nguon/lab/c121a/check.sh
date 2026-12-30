#!/usr/bin/env bash
set -u
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet  · $2"; exit 1; }
xem() { docker container inspect "$1" --format "$2" 2>/dev/null; }
[ "$(xem dkp-c121a-tally '{{.State.Status}}')" = created ] || fail "Container hỏng dkp-c121a-tally phải được giữ lại để đối chiếu" "Keep the failed container dkp-c121a-tally for comparison"
[ -n "$(xem dkp-c121a-fixed '{{.Id}}')" ] || fail "Chưa có container dkp-c121a-fixed" "There is no container dkp-c121a-fixed yet"
[ "$(xem dkp-c121a-fixed '{{index .Config.Labels "dkp.lab"}}')" = c121a ] || fail "dkp-c121a-fixed thiếu nhãn dkp.lab=c121a" "dkp-c121a-fixed has no label dkp.lab=c121a"
ma=$(xem dkp-c121a-fixed '{{.State.Status}} {{.State.ExitCode}}')
[ "$ma" = 'exited 0' ] || fail "dkp-c121a-fixed đang là: $ma" "dkp-c121a-fixed shows: $ma"
docker logs dkp-c121a-fixed 2>/dev/null | grep -Eq '^ *[0-9]+ /etc/hostname$' || fail "Lượt mới chưa đếm tệp /etc/hostname" "The new run did not count the file /etc/hostname"
docker ps -a --filter label=dkp.lab=c121a --format 'table {{.Names}}\t{{.Status}}'
echo ĐẠT
