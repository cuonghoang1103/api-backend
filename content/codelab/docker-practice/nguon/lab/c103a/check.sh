#!/usr/bin/env bash
set -eu
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet · $2"; exit 1; }
for service in api worker migrate; do
  [ "$(docker inspect dkp-c103a-"$service"-1 -f '{{.Image}}')" = "$(docker image inspect dkp-c103a:one -f '{{.Id}}')" ] || fail "Ảnh không trùng" "Images differ"
done
for role in api worker; do
  docker inspect dkp-c103a-"$role"-1 -f '{{.State.Running}} {{join .Config.Cmd " "}}' | grep -x "true node $role.js" || fail "Sai lệnh hoặc chưa chạy" "Wrong command or stopped"
done
docker inspect dkp-c103a-migrate-1 -f '{{.State.Status}} {{.State.ExitCode}} {{join .Config.Cmd " "}}' | grep -x 'exited 0 node migrate.js' || fail "Migration chưa xong" "Migration incomplete"
[ "$(docker compose --project-name dkp-c103a config | grep -c 'condition: service_completed_successfully')" = 2 ] || fail "Thiếu hai chốt" "Need both gates"
echo ĐẠT
