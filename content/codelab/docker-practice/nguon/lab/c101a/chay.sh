#!/usr/bin/env bash
source "$(dirname "$0")/../_chay.sh"
im 'bash setup.sh'
khoi door
chay "docker compose ps --format 'table {{.Service}}\t{{.Ports}}'"
khoi route
chay "docker compose exec api sh -c 'ip route | grep -c default'"
chay "docker compose exec db sh -c 'ip route | grep -c default'"
im 'bash cleanup.sh --yes'
hoc
