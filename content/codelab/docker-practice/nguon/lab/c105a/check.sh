#!/usr/bin/env bash
set -u
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet  · $2"; exit 1; }
goc=http://127.0.0.1:28105/api
[ -n "$(docker ps -q --filter name=dkp-c105a-)" ] || fail "Chưa có gì chạy. Sửa xong thì chạy docker compose up -d --wait" "Nothing is running. Edit the files, then run docker compose up -d --wait"
mang() { docker container inspect "dkp-c105a-$1-1" --format '{{range $k, $v := .NetworkSettings.Networks}}{{$k}} {{end}}' 2>/dev/null | sed 's/dkp-c105a_//g; s/ $//'; }
for cap in 'db=back' 'cache=back' 'migrate=back' 'worker=back' 'api=back front' 'nginx=front'; do
  [ "$(mang "${cap%%=*}")" = "${cap#*=}" ] || fail "${cap%%=*} đang ở mạng: $(mang "${cap%%=*}")" "${cap%%=*} is on the network: $(mang "${cap%%=*}")"
done
mau=$(docker compose config)
[ "$(grep -c 'condition: service_completed_successfully' <<< "$mau")" = 2 ] || fail "api và worker phải chờ migrate chạy xong" "The api and the worker must wait until migrate has finished"
[ "$(grep -c 'condition: service_healthy' <<< "$mau")" = 4 ] || fail "Còn chỗ mới chờ khởi động mà chưa chờ khoẻ" "Something still waits for started instead of healthy"
ban=$(curl -s "$goc/health")
[ "$ban" = v1 ] || fail "/api/health đang trả: ${ban:-không có gì}" "/api/health returns: ${ban:-nothing}"
for i in 1 2 3 4 5; do phieu=$(curl -s "$goc/tickets"); [ "$phieu" = 0 ] || break; sleep 1; done
[ "$phieu" = 1 ] || fail "Bộ đếm phải là 1, đang là: $phieu" "The counter must be 1, it is: $phieu"
printf 'GET /api/health   %s\nGET /api/tickets  %s\n' "$ban" "$phieu"
echo ĐẠT
