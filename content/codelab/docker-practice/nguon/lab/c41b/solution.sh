#!/usr/bin/env bash
set -eu
cat > ctx/.dockerignore <<'EOF'
*
!public
EOF
docker build --progress=plain --label dkp.lab=c41b -t dkp-c41b:ok ctx
docker run --rm --pull=never --name dkp-c41b-run --label dkp.lab=c41b dkp-c41b:ok
