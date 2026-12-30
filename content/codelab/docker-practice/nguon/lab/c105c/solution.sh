#!/usr/bin/env bash
set -eu
cat > gate.sh <<'TXT'
#!/usr/bin/env bash
set -eu
goc=http://127.0.0.1:28107/api
[ "$(curl -s "$goc/health")" = v2 ]
[ "$(curl -s "$goc/tickets")" = 1 ]
[ "$(curl -s -o /dev/null -w '%{http_code}' "$goc/report")" = 401 ]
TXT
bash gate.sh && exit 1 || echo 'v1: the gate refuses'
bash release.sh v2
bash gate.sh && echo 'v2: the gate passes'
