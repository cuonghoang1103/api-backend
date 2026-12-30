#!/usr/bin/env bash
set -eu
cat > deploy.sh <<'TXT'
#!/usr/bin/env bash
# bash deploy.sh <tag>. deployed.txt giữ tag tốt gần nhất / deployed.txt holds the last good tag
set -u
old=$(cat deployed.txt)
if TAG=$1 docker compose up -d --wait; then
  echo "$1" > deployed.txt
  exit 0
fi
echo "$1 is not healthy, going back to $old"
TAG=$old docker compose up -d --wait
exit 1
TXT
bash deploy.sh bad || echo "exit code $?"
curl -s http://127.0.0.1:28114
cat deployed.txt
