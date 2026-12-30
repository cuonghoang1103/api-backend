#!/usr/bin/env bash
set -u
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet  · $2"; exit 1; }
nhan() { docker volume inspect "$1" --format '{{.Labels.team}}' 2>/dev/null; }
[ "$(nhan dkp-c115a-one)" = finance ] || fail "Volume của phòng tài chính không còn" "The volume of the finance team is gone"
[ "$(docker run --rm --name dkp-c115a-look --label dkp.lab=c115a -v dkp-c115a-one:/v:ro alpine:3.20 cat /v/ledger.csv)" = 'invoices 2026' ] || fail "Sổ ledger.csv đã đổi" "ledger.csv has changed"
[ -z "$(nhan dkp-c115a-two)" ] || fail "Volume nháp của nhóm lab vẫn còn" "The scratch volume of the lab team is still there"
docker volume ls --filter label=dkp.lab=c115a --format '{{.Name}}  team={{.Label "team"}}'
echo ĐẠT
