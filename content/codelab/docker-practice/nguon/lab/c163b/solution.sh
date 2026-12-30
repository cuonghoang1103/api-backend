#!/usr/bin/env bash
set -eu
cat > smoke.sh <<'END_FILE'
#!/usr/bin/env bash
set -eu
base=http://127.0.0.1:28163
curl -fsS "$base/healthz" >/dev/null
curl -fsS "$base/api/slots?day=2026-10-01" >/dev/null
curl -fsS "$base/" >/dev/null
END_FILE
