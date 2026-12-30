#!/usr/bin/env bash
set -u
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet  · $2"; exit 1; }
[ "$(docker container inspect dkp-c102b-queue-1 --format '{{.State.Running}}' 2>/dev/null)" = true ] || fail "queue chưa chạy" "queue is not running"
hoi() { docker compose exec -T queue redis-cli "$@"; }
[ "$(hoi config get appendonly | tail -1)" = yes ] || fail "AOF chưa bật" "AOF is not on yet"
[ "$(hoi config get maxmemory | tail -1)" = 33554432 ] || fail "Trần dữ liệu phải giữ 32 MiB" "The data limit must stay at 32 MiB"
[ "$(hoi config get maxmemory-policy | tail -1)" = noeviction ] || fail "Khi đầy Redis vẫn được phép xoá phiếu cũ" "Redis may still drop old tickets when it is full"
[ "$(hoi lrange jobs 0 -1)" = ticket-17 ] || fail "Hàng đợi jobs phải có đúng một phiếu ticket-17" "The list jobs must hold exactly one ticket, ticket-17"
docker compose logs queue 2>&1 | grep -q 'DB loaded from append only file' || fail "Container này chưa từng nạp lại từ nhật ký. Hãy down rồi up để thử" "This container never loaded the log. Run down and up to test it"
hoi lrange jobs 0 -1
echo ĐẠT
