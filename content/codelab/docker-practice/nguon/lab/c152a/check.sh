#!/usr/bin/env bash
set -u
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet  · $2"; exit 1; }
muon='name uid seccomp caps
shop 0 on default
mail 1000 on none
tool 0 off default
cron 0 on none'
[ "$(tr -s ' ' < audit.txt | sed 's/ *$//' | sort)" = "$(printf '%s\n' "$muon" | sort)" ] || fail "audit.txt chưa khớp với những gì tiến trình 1 của bốn container đang có lúc mới dựng" "audit.txt does not match what process 1 of the four containers had at the start"
for ten in shop mail tool cron; do
  [ "$(docker inspect "dkp-c152a-$ten" -f '{{.State.Running}}' 2>/dev/null)" = true ] || fail "dkp-c152a-$ten không chạy" "dkp-c152a-$ten is not running"
  s=$(docker exec "dkp-c152a-$ten" awk '/^Seccomp:/ {print $2}' /proc/1/status)
  [ "$s" = 2 ] || fail "dkp-c152a-$ten vẫn chưa có bộ lọc seccomp" "dkp-c152a-$ten still has no seccomp filter"
done
! docker exec dkp-c152a-tool unshare -U id >/dev/null 2>&1 || fail "tool vẫn gọi được unshare" "tool can still call unshare"
cat audit.txt
echo ĐẠT
