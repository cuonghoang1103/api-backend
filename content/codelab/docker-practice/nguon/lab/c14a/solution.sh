#!/usr/bin/env bash
set -eu
docker diff dkp-c14a-web > before.txt
docker exec dkp-c14a-web sh -c 'echo "night shift" > /tmp/note.txt'
docker diff dkp-c14a-web > after.txt
diff before.txt after.txt || true
