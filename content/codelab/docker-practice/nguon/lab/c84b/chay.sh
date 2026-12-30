#!/usr/bin/env bash
source "$(dirname "$0")/../_chay.sh"
{
mkdir empty
(cd empty && exec python3 -m http.server 28243 --bind 127.0.0.1) >/dev/null 2>&1 &
may=$!
sleep 1
} >&2
khoi loi
chay "curl -s -o /dev/null -w '%{http_code}\n' http://127.0.0.1:28243"
chay "docker run --rm --name dkp-c84b-try --add-host host.docker.internal:host-gateway nginx:1.27-alpine curl -sS -m 3 http://host.docker.internal:28243"
chay "ss -ltn 'sport = :28243'"
kill "$may"
hoc
