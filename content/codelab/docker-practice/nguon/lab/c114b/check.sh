#!/usr/bin/env bash
set -u
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet  · $2"; exit 1; }
ra=$(bash probe.sh)
grep -q 'invoice 17' <<< "$ra" || fail "Dừng giữa chừng thì khách mất hoá đơn. probe.sh in ra: $(head -1 <<< "$ra")" "The visitor loses the invoice during a stop. probe.sh prints: $(head -1 <<< "$ra")"
grep -q 'exit code of the api: 0$' <<< "$ra" || fail "api chưa tự thoát êm: $(tail -1 <<< "$ra")" "The api did not end by itself: $(tail -1 <<< "$ra")"
echo "$ra"
echo ĐẠT
