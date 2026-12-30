#!/usr/bin/env bash
source "$(dirname "$0")/../_chay.sh"
im 'bash setup.sh'
khoi mu
im 'docker compose stop -t 1 api'
chay 'cat smoke.sh'
chay 'bash smoke.sh; echo "exit code: $?"'
chay 'curl -s -o /dev/null -w "%{http_code}\n" http://127.0.0.1:28166/api/seats'
khoi cong
im 'BIND=127.0.0.1 docker compose up -d; sleep 2'
chay 'docker compose exec -T api wget -qO- http://127.0.0.1:8000/api/seats </dev/null'
chay 'curl -s -o /dev/null -w "%{http_code}\n" http://127.0.0.1:28166/api/seats'
chay "docker compose logs --no-log-prefix proxy | grep -o 'connect() failed.*upstream,' | tail -1"
chay 'docker compose logs --no-log-prefix api | tail -1'
im 'bash cleanup.sh --yes'
hoc
