#!/usr/bin/env bash
set -u
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet  · $2"; exit 1; }
[ -z "$(docker compose config --format json | grep -E '"(depends_on|restart)"')" ] || fail "Bài này không dùng depends_on hay restart, để ứng dụng tự lo" "No depends_on and no restart here, the app has to cope by itself"
docker compose down >/dev/null 2>&1; docker compose up -d >/dev/null 2>&1
ra=; for i in 1 2 3 4 5 6 7 8 9 10 11 12 13 14 15; do ra=$(curl -s -m 2 http://127.0.0.1:28163/) && break; sleep 1; done
[ "$ra" = 'visit 1' ] || fail "Ứng dụng không trả lời, log cuối: $(docker compose logs --no-log-prefix app | tail -1)" "The app does not answer, last log line: $(docker compose logs --no-log-prefix app | tail -1)"
bat=$(date +%s)
docker compose run --rm --no-deps -T -e CACHE_HOST=127.0.0.1 app > run.log 2>&1 && fail "Không có Redis nào mà ứng dụng vẫn thoát mã 0" "There is no Redis at all, and the app still ends with code 0"
het=$(( $(date +%s) - bat )); cuoi=$(grep 'no cache' run.log | tail -1); rm -f run.log
[ "$het" -ge 5 ] && [ "$het" -le 40 ] || fail "Khi không có Redis, ứng dụng bỏ cuộc sau $het giây, đáng lẽ khoảng mười" "Without Redis the app gives up after $het seconds, it should be about ten"
echo "with a slow cache: $ra"
echo "without a cache:   $cuoi"
echo ĐẠT
