#!/usr/bin/env bash
source "$(dirname "$0")/../_chay.sh"
im 'bash setup.sh || exit 1'
khoi loi
chay 'docker exec dkp-c142b-db pg_dump --version'
chay 'docker exec dkp-c142b-db psql -U postgres -d clinic -tAc "show server_version"'
im 'bash cleanup.sh --yes || exit 1'
hoc
