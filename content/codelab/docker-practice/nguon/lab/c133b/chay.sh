#!/usr/bin/env bash
source "$(dirname "$0")/../_chay.sh"
im 'bash setup.sh'
im 'bash suite.sh a seats.sql & sleep 1.5'
khoi loi
chay 'bash suite.sh b seats.sql'
im 'wait'
chay 'bash suite.sh c broken.sql'
chay "docker ps -a --filter name=dkp-c133b --format 'table {{.Names}}\t{{.Status}}'"
im 'bash cleanup.sh --yes'
hoc
