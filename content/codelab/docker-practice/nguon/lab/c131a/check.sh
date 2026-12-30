#!/usr/bin/env bash
set -eu
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet · $2"; exit 1; }

docker run --pull=never --label dkp.lab=c131a --name dkp-c131a --rm --network=none -i node:22-alpine node -e '
const d=JSON.parse(require("node:fs").readFileSync(0,"utf8"))
const assert=require("node:assert/strict")
assert.equal(d.image,"node:22-bookworm-slim","Giữ ảnh Debian / Keep Debian")
assert.deepEqual(d.forwardPorts,[3000],"Giữ cổng 3000 / Keep port 3000")
assert.equal(d.postCreateCommand,"node -v","Kiểm lệnh tạo / Check creation hook")
assert.ok(d.customizations?.vscode?.extensions?.includes("dbaeumer.vscode-eslint"),"Thiếu ESLint / Missing ESLint")
' < .devcontainer/devcontainer.json || fail 'Kiểm JSON và các trường trên' 'Check JSON and the fields above'
echo ĐẠT
