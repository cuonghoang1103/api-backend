#!/usr/bin/env bash
set -eu
docker exec -i dkp-c133a-db psql -U postgres -d clinic --set ON_ERROR_STOP=1 < case.sql
docker exec dkp-c133a-db psql -U postgres -d clinic -c 'SELECT * FROM seats ORDER BY seat'
