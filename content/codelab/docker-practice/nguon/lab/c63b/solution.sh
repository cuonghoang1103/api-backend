#!/usr/bin/env bash
set -eu
docker build --progress=plain --label dkp.lab=c63b -t dkp-c63b:ok ctx
docker images dkp-c63b:ok
cat > gate.sh <<'EOF'
set -eu
size=$(docker image inspect dkp-c63b:ok --format '{{.Size}}')
[ "$size" -le "$1" ]
EOF
size=$(docker image inspect dkp-c63b:ok --format '{{.Size}}')
echo "$size"
bash gate.sh "$size"
if bash gate.sh "$((size-1))"; then exit 1; fi
