#!/usr/bin/env bash
set -eu
cat > monitor.sh <<'END_FILE'
set -eu
rm -f pulse.txt
test -s "$1"
curl -fsS --max-time 3 "$2" >/dev/null
echo ok > pulse.txt
END_FILE
bash monitor.sh backup.dump http://127.0.0.1:28115/
