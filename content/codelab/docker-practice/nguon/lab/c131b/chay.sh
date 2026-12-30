#!/usr/bin/env bash
source "$(dirname "$0")/../_chay.sh"
im 'bash setup.sh'
khoi loi
im 'sleep 1'
chay 'bash open.sh'
chay "docker compose ps -a --format 'table {{.Service}}\t{{.Status}}'"
im 'bash cleanup.sh --yes'
hoc
