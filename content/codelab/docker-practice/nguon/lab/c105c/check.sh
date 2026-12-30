#!/usr/bin/env bash
set -eu
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet · $2"; exit 1; }
[ -f gate.sh ] || fail "Thiếu gate.sh" "Missing gate.sh"
bash gate.sh || fail "Chốt chưa qua" "Gate failed"
base=http://127.0.0.1:28107/api
[ "$(curl -fsS "$base/health")" = v2 ] || fail "Sai bản, dữ liệu hoặc mã HTTP" "Wrong version, data or status"
[ "$(curl -fsS "$base/count")" = 1 ] || fail "Sai bản, dữ liệu hoặc mã HTTP" "Wrong version, data or status"
[ "$(curl -sS -o /dev/null -w '%{http_code}' "$base/report")" = 401 ] || fail "Sai bản, dữ liệu hoặc mã HTTP" "Wrong version, data or status"
docker inspect dkp-c105c-worker-1 -f '{{.Config.Image}}' | grep -x dkp-c105c:v2 || fail "Worker còn bản cũ" "Old worker"
docker compose --project-name dkp-c105c exec -T db psql -U postgres -d stock -Atc "SELECT column_name FROM information_schema.columns WHERE table_name='tickets'" | grep -x note || fail "Thiếu cột note" "Missing note column"
echo ĐẠT
