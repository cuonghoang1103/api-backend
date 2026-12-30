#!/usr/bin/env bash
source "$(dirname "$0")/../_chay.sh"
im 'bash setup.sh'
khoi loi
chay "docker compose ps -a --format '{{.Service}}: {{.State}} ({{.ExitCode}})'"
chay 'docker compose logs --no-log-prefix app'
im 'bash cleanup.sh --yes'
hoc
