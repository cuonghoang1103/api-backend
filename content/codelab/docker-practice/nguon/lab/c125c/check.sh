#!/usr/bin/env bash
set -u
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet  · $2"; exit 1; }
[ "$(cksum < handover.txt)" = '2577073193 60' ] || fail "handover.txt phải giữ nguyên, đó là bản sao duy nhất" "handover.txt must not change, it is the only copy"
[ "$(docker compose exec -T ledger cat /book/day 2>/dev/null)" = "$(cat handover.txt)" ] || fail "Sổ /book/day chưa giống handover.txt" "The book /book/day does not match handover.txt"
[ -f gate.sh ] || fail "Chưa có gate.sh" "There is no gate.sh yet"
bash gate.sh >/dev/null 2>&1 || fail "gate.sh báo hỏng khi sổ đang đúng" "gate.sh fails while the book is right"
# Tạo lại container một lần nữa, sổ phải còn / Create the container once more, the book must stay
docker compose up -d --force-recreate 2>/dev/null
[ "$(docker compose exec -T ledger cat /book/day 2>/dev/null)" = "$(cat handover.txt)" ] || fail "Tạo lại container là mất sổ" "The book is lost when the container is created again"
[ -s incident.txt ] || fail "Chưa có incident.txt" "There is no incident.txt yet"
echo "after a new container, /book/day says:"
docker compose exec -T ledger cat /book/day
echo ĐẠT
