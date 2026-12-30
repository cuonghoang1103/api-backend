#!/usr/bin/env bash
set -eu
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet · $2"; exit 1; }
[ "$(curl -fsS http://127.0.0.1:28105/api/health)" = v1 ] || fail "Kiểm đường /api/health" "Check /api/health"
[ "$(curl -fsS http://127.0.0.1:28105/api/count)" = 1 ] || fail "Cần đúng một phiếu" "Need exactly one ticket"
[ "$(docker compose --project-name dkp-c105a config | grep -c 'condition: service_completed_successfully')" = 2 ] || fail "Thiếu chốt migration" "Missing migration gates"
[ "$(docker compose --project-name dkp-c105a config | grep -c 'condition: service_healthy')" = 4 ] || fail "Thiếu chốt sức khoẻ" "Missing health gates"
for pair in db:back cache:back worker:back migrate:back nginx:front api:back,front; do
  docker inspect dkp-c105a-"${pair%:*}"-1 -f '{{range $k,$v := .NetworkSettings.Networks}}{{print $k " "}}{{end}}' | grep -qx "$(echo "${pair#*:}" | sed 's/^/dkp-c105a-/;s/,/ dkp-c105a-/g') " || fail "Sai mạng" "Wrong network"
done
echo ĐẠT
