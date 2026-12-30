#!/usr/bin/env bash
set -eu
# 1. Ảnh bài này cần, và tên chưa ai dùng / The images this lab needs, and free names
anh=node:22-alpine
docker image inspect "$anh" >/dev/null 2>&1 || {
  echo "Chưa dựng được: máy bạn thiếu ảnh $anh, hoặc Docker chưa bật. Hãy chạy: docker pull $anh"
  echo "Cannot start: the image $anh is missing, or Docker is not running. Run: docker pull $anh"
  exit 1
}
if [ -n "$(docker ps -aq --filter name=dkp-c114b)$(docker network ls -q --filter name=dkp-c114b)" ]; then
  echo "Đã có thứ mang tên dkp-c114b từ lần trước. Hãy chạy: bash cleanup.sh --yes"
  echo "Something named dkp-c114b is left from an earlier try. Run: bash cleanup.sh --yes"
  exit 1
fi
# 2. Máy chủ hoá đơn, nhận SIGTERM là thoát ngay / The invoice server exits as soon as SIGTERM arrives
cat > server.js <<'TXT'
const server = require('http').createServer((req, res) => {
  console.log('start ' + req.url)
  setTimeout(() => res.end('invoice 17\n'), 2000)   // hoá đơn mất 2 giây / an invoice takes 2 seconds
})
server.listen(3000)
process.on('SIGTERM', () => process.exit(0))
TXT
cat > compose.yaml <<'YAML'
name: dkp-c114b

services:
  api:
    image: node:22-alpine
    labels: [dkp.lab=c114b]
    command: node /server.js
    stop_grace_period: 1s
    ports: ["127.0.0.1:28116:3000"]
    volumes: ["./server.js:/server.js:ro"]

networks:
  default:
    labels: [dkp.lab=c114b]
YAML
cat > probe.sh <<'TXT'
#!/usr/bin/env bash
# Gọi một hoá đơn, rồi dừng api khi hoá đơn đang làm dở / Ask for an invoice, then stop the api half way
docker compose up -d --force-recreate 2>/dev/null
for i in {1..20}; do docker compose exec -T api nc -z 127.0.0.1 3000 && break; sleep 0.5; done
curl -s http://127.0.0.1:28116/invoice > answer.txt &
for i in {1..20}; do docker compose logs api | grep -q 'start /invoice' && break; sleep 0.1; done
docker compose stop api 2>/dev/null
wait
echo "answer: $(cat answer.txt)"
echo "exit code of the api: $(docker inspect dkp-c114b-api-1 -f '{{.State.ExitCode}}')"
TXT
bash probe.sh
