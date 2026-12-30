#!/usr/bin/env bash
set -eu
cat > worker/start.sh <<'TXT'
#!/bin/sh
set -eu
[ -s /etc/job.conf ] || { echo "/etc/job.conf is empty" >&2; exit 1; }
echo "starting" >&2
exec "$@"
TXT
docker build --label dkp.lab=c43b -t dkp-c43b:ok worker
docker run --rm dkp-c43b:ok
docker run --rm dkp-c43b:ok printf '<%s>' "two pages" one; echo
