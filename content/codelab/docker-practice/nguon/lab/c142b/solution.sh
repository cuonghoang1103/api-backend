#!/usr/bin/env bash
set -eu
docker exec dkp-c142b-db pg_dump -U postgres -Fc clinic > roster.dump
docker exec dkp-c142b-db createdb -U postgres proof
docker exec -i dkp-c142b-db pg_restore -U postgres -d proof < roster.dump
