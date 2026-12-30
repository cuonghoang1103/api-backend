#!/usr/bin/env bash
set -eu
cat > tool.sh <<'END_FILE'
tool() {
  docker run --pull=never --label dkp.lab=c141b --name dkp-c141b --network=none --rm -v "$PWD":/w -w /w node:22-alpine node "$@"
}
END_FILE
