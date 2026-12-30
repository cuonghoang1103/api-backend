#!/usr/bin/env bash
set -eu
cat > gate.sh <<'END_FILE'
set -eu
base=http://127.0.0.1:28107/api
[ "$(curl -fsS "$base/health")" = v2 ]
[ "$(curl -fsS "$base/count")" = 1 ]
[ "$(curl -sS -o /dev/null -w '%{http_code}' "$base/report")" = 401 ]
END_FILE
if bash gate.sh; then exit 1; fi
bash release.sh
for i in {1..20}; do
  if bash gate.sh; then break; fi
  sleep 1
done
