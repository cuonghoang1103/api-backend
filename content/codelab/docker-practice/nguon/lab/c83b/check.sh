#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")"
fail() { echo "CHƯA ĐẠT · $1"; exit 1; }

docker exec dkp-c83b-gate getent hosts dkp-c83b-job >/dev/null || fail 'Gate chưa thấy job / Gate cannot see job'
docker exec dkp-c83b-job getent hosts dkp-c83b-store >/dev/null || fail 'Job chưa thấy store / Job cannot see store'
[ "$(docker inspect dkp-c83b-store -f '{{len .NetworkSettings.Networks}}')" = 1 ] && ! docker exec dkp-c83b-gate getent hosts dkp-c83b-store >/dev/null || fail 'Kiểm tra cách ly / Check isolation'
[ "$(docker inspect dkp-c83b-gate -f '{{len .NetworkSettings.Networks}}')" = 1 ] && [ "$(docker inspect dkp-c83b-job -f '{{len .NetworkSettings.Networks}}')" = 2 ] || fail 'Kiểm tra hai tầng / Check network membership'
[ "$(docker inspect dkp-c83b-gate -f '{{index .Config.Labels "dkp.lab"}}')" = c83b ] || fail 'Kiểm tra nhãn gate / Check gate label'
[ "$(docker inspect dkp-c83b-store -f '{{index .Config.Labels "dkp.lab"}}')" = c83b ] || fail 'Kiểm tra nhãn store / Check store label'
[ "$(docker inspect dkp-c83b-job -f '{{index .Config.Labels "dkp.lab"}}')" = c83b ] || fail 'Kiểm tra nhãn job / Check job label'
echo ĐẠT
