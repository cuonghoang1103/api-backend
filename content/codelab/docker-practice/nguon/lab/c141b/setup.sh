#!/usr/bin/env bash
set -eu
for anh in node:22-alpine; do
  docker image inspect "$anh" >/dev/null 2>&1 || {
    echo "Thiếu ảnh hoặc Docker chưa bật / Missing image or Docker is down"
    echo "docker pull $anh"
    exit 1
  }
done
echo 'console.log(process.argv.slice(2).join("/"))' > args.js
cat > tool.sh <<'END_FILE'
tool() {
  docker run --pull=never --label dkp.lab=c141b --name dkp-c141b --network=none --rm -v "$PWD":/w -w /w node:22-alpine node $*
}
END_FILE
