#!/usr/bin/env bash
set -eu
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet · $2"; exit 1; }
[ "$(cat src/price.txt)" = 42 ] || fail 'Sửa giá trên máy' 'Edit the host file'
[ "$(docker exec dkp-c132a-price cat /app/price.txt)" = 42 ] || fail 'Kiểm bind mount' 'Check the mount'
for i in {1..5}; do
  if [ "$(docker logs dkp-c132a-price | tail -1)" = 42 ]; then break; fi
  sleep 1
done
[ "$(docker logs dkp-c132a-price | tail -1)" = 42 ] || fail 'Bật lại để đọc giá' 'Restart to read the price'
echo ĐẠT
