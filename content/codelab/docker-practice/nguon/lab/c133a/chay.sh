#!/usr/bin/env bash
source "$(dirname "$0")/../_chay.sh"
hoc
khoi doc
im 'docker compose up -d --wait'
chay "docker compose exec -T db psql -U postgres -d courts -v VERBOSITY=verbose -c \"INSERT INTO booking VALUES (1, '18:00')\""
khoi lai
chay "docker compose exec -T db psql -U postgres -d courts -c \"INSERT INTO booking VALUES (2, '19:30')\""
chay 'docker compose restart db'
im 'docker compose up -d --wait'
chay "docker compose exec -T db psql -U postgres -d courts -tAc 'SELECT court, starts FROM booking'"
