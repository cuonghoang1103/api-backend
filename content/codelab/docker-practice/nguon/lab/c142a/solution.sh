#!/usr/bin/env bash
set -eu
cat > send-code.sh <<'TXT'
# bash send-code.sh <name> <code>   ghi mã đăng nhập mới / store a new login code
docker exec dkp-c142a-redis redis-cli SET "code:$1" "$2" EX 60
TXT
for ten in linh minh thao; do docker exec dkp-c142a-redis redis-cli EXPIRE "code:$ten" 300; done
