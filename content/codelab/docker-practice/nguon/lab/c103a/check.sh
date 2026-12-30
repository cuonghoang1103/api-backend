#!/usr/bin/env bash
set -u
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet  · $2"; exit 1; }
[ -n "$(docker ps -aq --filter name=dkp-c103a-)" ] || fail "Chưa có dịch vụ nào. Sửa xong thì chạy docker compose up -d" "There is no service yet. Edit the file, then run docker compose up -d"
lenh() { docker container inspect "dkp-c103a-$1-1" --format '{{join .Config.Cmd " "}}' 2>/dev/null; }
[ "$(lenh migrate)" = 'node migrate.js' ] || fail "migrate đang chạy: $(lenh migrate)" "migrate runs: $(lenh migrate)"
[ "$(lenh worker)" = 'node worker.js' ] || fail "worker đang chạy: $(lenh worker)" "worker runs: $(lenh worker)"
[ "$(lenh api)" = 'node api.js' ] || fail "api đang chạy: $(lenh api)" "The api runs: $(lenh api)"
[ "$(docker container inspect dkp-c103a-migrate-1 --format '{{.State.Status}} {{.State.ExitCode}}')" = 'exited 0' ] || fail "migrate chưa xong với mã 0" "migrate has not finished with code 0"
for ten in api worker; do
  [ "$(docker container inspect "dkp-c103a-$ten-1" --format '{{.State.Running}}')" = true ] || fail "$ten chưa chạy" "$ten is not running"
done
[ "$(docker compose config | grep -c 'condition: service_completed_successfully')" = 2 ] || fail "api và worker đều phải chờ migrate xong" "Both the api and the worker must wait until migrate has finished"
docker compose ps -a --format 'table {{.Service}}\t{{.Status}}'
echo ĐẠT
