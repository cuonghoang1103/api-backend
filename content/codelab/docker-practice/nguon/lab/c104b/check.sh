#!/usr/bin/env bash
set -eu
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet · $2"; exit 1; }
docker compose --project-name dkp-c104b exec -T web printenv HOSTNAME | grep -x 0.0.0.0 || fail "Sai HOSTNAME" "Wrong HOSTNAME"
docker compose --project-name dkp-c104b exec -T web wget -qO- http://127.0.0.1:3000 | grep -x web || fail "Lỗi loopback" "Loopback failed"
docker compose --project-name dkp-c104b exec -T reader wget -qO- http://web:3000 | grep -x web || fail "Reader chưa gọi được" "Reader cannot connect"
echo ĐẠT
