#!/usr/bin/env bash
set -eu
cat > ctx/start <<'EOF'
#!/bin/sh
set -e
test -s /ready
echo checking >&2
exec "$@"
EOF
docker build --progress=plain --label dkp.lab=c43b -t dkp-c43b:ok ctx
docker run --rm --pull=never --name dkp-c43b-run --label dkp.lab=c43b dkp-c43b:ok printf "<%s>" "two pages"
