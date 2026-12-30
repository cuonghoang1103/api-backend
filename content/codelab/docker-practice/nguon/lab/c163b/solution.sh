#!/usr/bin/env bash
set -eu
cat > smoke.sh <<'TXT'
bad=0
for path in healthz api/seats ""; do
  code=$(curl -s -o /dev/null -m 5 -w '%{http_code}' "http://127.0.0.1:28166/$path")
  echo "/$path $code"
  [ "$code" = 200 ] || bad=1
done
if [ "$bad" = 0 ]; then echo "smoke test passed"; else echo "smoke test FAILED"; fi
exit "$bad"
TXT
bash smoke.sh
