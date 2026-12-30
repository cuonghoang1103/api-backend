#!/usr/bin/env bash
set -u
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet  · $2"; exit 1; }
ma() { curl -s -o /dev/null -m 3 -w '%{http_code}' "http://127.0.0.1:28154$1"; }
docker compose down -t 1 >/dev/null 2>&1; docker compose up -d >/dev/null 2>&1; sleep 4
live=$(docker compose exec -T probe printenv LIVENESS); ready=$(docker compose exec -T probe printenv READINESS)
[ "$(ma "$live")$(ma "$ready")" = 200200 ] || fail "Khi mọi thứ đều chạy, $live trả $(ma "$live"), $ready trả $(ma "$ready")" "With everything running, $live gives $(ma "$live") and $ready gives $(ma "$ready")"
docker compose stop -t 1 cache >/dev/null 2>&1; sleep 6
[ "$(ma "$live")" = 200 ] || fail "Redis dừng mà $live cũng trả $(ma "$live"), tức là xin được khởi động lại" "Redis is down and $live gives $(ma "$live") too, that asks for a restart"
[ "$(ma "$ready")" = 503 ] || fail "Redis dừng mà $ready vẫn trả $(ma "$ready")" "Redis is down and $ready still gives $(ma "$ready")"
docker compose start cache >/dev/null 2>&1; sleep 4
log=$(docker compose logs --no-log-prefix probe | grep -v '^$')
case $log in *RESTART*) fail "probe vẫn đòi khởi động lại container" "probe still asks for a restart" ;; esac
[ "$(printf '%s\n' "$log" | tail -3)" = "$(printf 'ready: gets visitors\nnot ready: gets no visitors\nready: gets visitors')" ] || fail "Log của probe: $log" "The log of probe: $log"
printf '%s\n' "$log" | tail -3
echo ĐẠT
