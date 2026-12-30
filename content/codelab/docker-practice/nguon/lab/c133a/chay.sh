#!/usr/bin/env bash
source "$(dirname "$0")/../_chay.sh"
im 'bash setup.sh || exit 1'
khoi doc
chay 'docker exec dkp-c133a-db psql -U postgres -d clinic -c "CREATE TEMP TABLE codes(n int UNIQUE); INSERT INTO codes VALUES (7),(7);"'
im 'bash cleanup.sh --yes || exit 1'
hoc
