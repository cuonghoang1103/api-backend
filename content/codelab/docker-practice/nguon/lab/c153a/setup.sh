#!/usr/bin/env bash
set -eu
# 1. Ảnh bài này cần, và tên chưa ai dùng / The images this lab needs, and free names
for anh in nginx:1.27-alpine node:22-alpine; do
  docker image inspect "$anh" >/dev/null 2>&1 || {
    echo "Chưa dựng được: máy bạn thiếu ảnh $anh, hoặc Docker chưa bật. Hãy chạy: docker pull $anh"
    echo "Cannot start: the image $anh is missing, or Docker is not running. Run: docker pull $anh"
    exit 1
  }
done
if [ -n "$(docker ps -aq --filter name=dkp-c153a)$(docker network ls -q --filter name=dkp-c153a)$(docker volume ls -q --filter name=dkp-c153a)$(docker images -q --filter 'reference=dkp-c153a:*')" ]; then
  echo "Đã có thứ mang tên dkp-c153a từ lần trước. Hãy chạy: bash cleanup.sh --yes"
  echo "Something named dkp-c153a is left from an earlier try. Run: bash cleanup.sh --yes"
  exit 1
fi
# 2. Hai bản của trang bán vé, một nginx chia khách / Two copies of a ticket page, one nginx sharing out the visitors
cat > app.js <<'TXT'
// Đọc số bản phát hành lúc bật, cần hai giây khởi động / Reads its release at the start, needs two seconds to get ready
const release = require('fs').readFileSync('/release/current', 'utf8').trim()
if (release === 'broken') { console.log('cannot start'); process.exit(1) }
setTimeout(() => require('http').createServer((req, res) => res.end('release ' + release + '\n')).listen(8000), 2000)
TXT
mkdir -p release
echo 1 > release/current
cat > nginx.conf <<'TXT'
resolver 127.0.0.11 valid=1s;
upstream web {
    zone web 64k;
    server web1:8000 resolve max_fails=0;
    server web2:8000 resolve max_fails=0;
}
server {
    listen 80;
    location / { proxy_pass http://web; proxy_connect_timeout 1s; }
}
TXT
cat > compose.yaml <<'YAML'
name: dkp-c153a

x-web: &web
  image: node:22-alpine
  labels: [dkp.lab=c153a]
  init: true
  command: ["node", "/app.js"]
  volumes: ["./app.js:/app.js:ro", "./release:/release:ro"]

services:
  proxy:
    image: nginx:1.27-alpine
    labels: [dkp.lab=c153a]
    ports: ["127.0.0.1:28153:80"]
    volumes: ["./nginx.conf:/etc/nginx/conf.d/default.conf:ro"]
    depends_on: [web1, web2]
  web1: *web
  web2: *web

networks:
  default:
    labels: [dkp.lab=c153a]
YAML
cat > roll.sh <<'TXT'
# bash roll.sh <bản phát hành / release>
echo "$1" > release/current
docker compose restart web1 web2
TXT
cat > watch.sh <<'TXT'
# Gọi trang mười lần mỗi giây trong lúc roll.sh chạy / Calls the page ten times a second while roll.sh runs
rm -f done.txt; touch codes.txt; : > codes.txt
( until [ -f done.txt ]; do curl -s -o /dev/null -m 3 -w '%{http_code}\n' http://127.0.0.1:28153/ >> codes.txt || true; sleep 0.1; done ) &
bash roll.sh "$1" > roll.log 2>&1; ma=$?
sleep 3; touch done.txt; wait
echo "answered: $(grep -c '^200$' codes.txt)  failed: $(grep -vc '^200$' codes.txt)"
rm -f done.txt codes.txt
exit $ma
TXT
docker compose up -d
sleep 4
