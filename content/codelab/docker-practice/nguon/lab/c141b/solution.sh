#!/usr/bin/env bash
set -eu
cat > tools.sh <<'TXT'
# source tools.sh, rồi gõ / then type: node22 card.js "An Nhien" "Bao Long"
node22() {
  docker run --rm -i --name dkp-c141b-node --label dkp.lab=c141b -v "$PWD:/w:ro" -w /w node:22-alpine node "$@"
}
TXT
source ./tools.sh
node22 card.js "An Nhien" "Bao Long"
printf '12\n30\n' | node22 sum.js
