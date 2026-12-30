#!/usr/bin/env bash
source "$(dirname "$0")/../_chay.sh"
im 'bash setup.sh || exit 1'
khoi doc
chay 'docker exec dkp-c164a-db psql -U postgres -d clinic -c "SELECT * FROM bookings ORDER BY id"'
im 'bash cleanup.sh --yes || exit 1'
hoc
