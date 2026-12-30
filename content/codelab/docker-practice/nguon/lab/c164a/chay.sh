#!/usr/bin/env bash
source "$(dirname "$0")/../_chay.sh"
im 'bash setup.sh'
khoi gio
chay "docker exec dkp-c164a-db psql -U postgres library -c \"select id, book, taken_at, taken_at::date as day_utc, (taken_at at time zone 'Asia/Ho_Chi_Minh')::date as day_vn from loans order by id\""
chay 'docker exec dkp-c164a-db psql -U postgres library -Atc "show timezone"'
khoi rong
chay 'ls -l backup | awk "NR>1 {print \$5, \$9}"'
im 'docker stop dkp-c164a-db'
chay 'bash backup.sh; echo "exit code: $?"'
chay 'ls -l backup | awk "NR>1 {print \$5, \$9}"'
im 'bash cleanup.sh --yes'
hoc
