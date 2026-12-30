#!/usr/bin/env bash
set -eu
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet · $2"; exit 1; }
docker inspect dkp-c125c-ledger-1 -f '{{range .Mounts}}{{.Name}} {{.Destination}}{{end}}' | grep -x 'dkp-c125c-data /book' || fail "Sai volume" "Wrong volume"
grep -x 'shift 8: 14 orders' handover.txt || fail "Bản sao đã đổi" "Backup changed"
bash gate.sh || fail "Chốt chưa qua" "Gate failed"
docker compose --project-name dkp-c125c exec -T ledger cat /book/day | cmp - handover.txt || fail "Sai nội dung" "Wrong contents"
echo ĐẠT
