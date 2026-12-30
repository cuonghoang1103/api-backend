#!/usr/bin/env bash
set -eu
cat > monitor.sh <<'TXT'
#!/usr/bin/env bash
# bash monitor.sh <backup> <url>   ghi pulse.txt khi mọi thứ ổn / writes pulse.txt when all is well
set -eu
rm -f pulse.txt
test -s "$1"
curl -fsS --max-time 5 "$2" > /dev/null
echo ok > pulse.txt
TXT
bash monitor.sh good.dump http://127.0.0.1:28115/ && cat pulse.txt
bash monitor.sh empty.dump http://127.0.0.1:28115/ || echo "empty backup: exit code $?"
bash monitor.sh good.dump http://127.0.0.1:28115/no-page || echo "404: exit code $?"
