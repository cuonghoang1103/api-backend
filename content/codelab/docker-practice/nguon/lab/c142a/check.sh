#!/usr/bin/env bash
set -eu
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet · $2"; exit 1; }
[ "$(docker exec dkp-c142a-cache redis-cli get plan)" = evening ] || fail 'Đổi giá trị plan' 'Set plan to evening'
ttl=$(docker exec dkp-c142a-cache redis-cli ttl plan)
docker run --pull=never --label dkp.lab=c142a --name dkp-c142a-test --network=none --rm node:22-alpine node -e '
const seconds=Number(process.argv[1])
if (!Number.isInteger(seconds) || seconds < 1 || seconds > 3600) process.exit(1)
console.log(Math.ceil(seconds/60), "phút còn lại / minutes left")
' "$ttl" || fail "Kiểm hạn dùng bằng Node" "Check TTL with Node"
echo ĐẠT
