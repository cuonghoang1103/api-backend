#!/usr/bin/env bash
set -eu
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet · $2"; exit 1; }
grep -Fxq -- 'set -eu' smoke.sh || fail 'Kiểm set -eu' 'Check set -eu'
grep -Fxq -- 'base=http://127.0.0.1:28163' smoke.sh || fail 'Kiểm base=http://127.0.0.1:28163' 'Check base=http://127.0.0.1:28163'
grep -Fxq -- 'curl -fsS "$base/healthz" >/dev/null' smoke.sh || fail 'Kiểm curl -fsS "$base/healthz" >/dev/null' 'Check curl -fsS "$base/healthz" >/dev/null'
grep -Fxq -- 'curl -fsS "$base/api/slots?day=2026-10-01" >/dev/null' smoke.sh || fail 'Kiểm curl -fsS "$base/api/slots?day=2026-10-01" >/dev/null' 'Check curl -fsS "$base/api/slots?day=2026-10-01" >/dev/null'
grep -Fxq -- 'curl -fsS "$base/" >/dev/null' smoke.sh || fail 'Kiểm curl -fsS "$base/" >/dev/null' 'Check curl -fsS "$base/" >/dev/null'
bash -n smoke.sh || fail 'Kiểm cú pháp' 'Check syntax'
echo ĐẠT
