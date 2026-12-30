#!/usr/bin/env bash
set -eu
# 1. Ảnh bài này cần, và tên chưa ai dùng / The images this lab needs, and free names
for anh in node:22-alpine; do
  docker image inspect "$anh" >/dev/null 2>&1 || {
    echo "Chưa dựng được: máy bạn thiếu ảnh $anh, hoặc Docker chưa bật. Hãy chạy: docker pull $anh"
    echo "Cannot start: the image $anh is missing, or Docker is not running. Run: docker pull $anh"
    exit 1
  }
done
if [ -n "$(docker ps -aq --filter name=dkp-c144b)$(docker network ls -q --filter name=dkp-c144b)$(docker volume ls -q --filter name=dkp-c144b)$(docker images -q --filter 'reference=dkp-c144b:*')" ]; then
  echo "Đã có thứ mang tên dkp-c144b từ lần trước. Hãy chạy: bash cleanup.sh --yes"
  echo "Something named dkp-c144b is left from an earlier try. Run: bash cleanup.sh --yes"
  exit 1
fi
# 2. Máy chủ mô hình giả: tải mô hình ở lần đầu, rồi trả lời theo kiểu API của OpenAI
#    A pretend model server: loads its model the first time, then answers in the style of the OpenAI API
cat > model.js <<'TXT'
const fs = require('fs'), http = require('http')
const name = process.env.MODEL || 'mini-1b', file = '/models/' + name + '.gguf'
if (fs.existsSync(file)) console.log('found ' + name + ' on disk')
else {
  console.log('downloading ' + name + ', 1.3 GB, this takes a while')
  Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 3000)   // 3 giây thay cho cả buổi tối / 3 seconds stand in for an evening
  fs.mkdirSync('/models', { recursive: true }); fs.writeFileSync(file, 'weights of ' + name)
}
http.createServer((req, res) => {
  let body = ''
  req.on('data', d => body += d).on('end', () => {
    if (req.url !== '/v1/chat/completions') return res.writeHead(404).end('no such path: ' + req.url + '\n')
    const want = JSON.parse(body).model
    if (want !== name) return res.writeHead(404).end(JSON.stringify({ error: 'model ' + want + ' is not here, only ' + name }))
    res.end(JSON.stringify({ choices: [{ message: { content: 'Hello from ' + name } }] }))
  })
}).listen(11434, () => console.log('ready'))
TXT

# 3. Ứng dụng hỏi mô hình, địa chỉ và tên mô hình viết chết trong mã / The app asks the model, address and name are written into the code
cat > app.js <<'TXT'
const url = 'http://localhost:11434/v1'
const model = 'mini-1b'
fetch(url + '/chat/completions', { method: 'POST', body: JSON.stringify({ model }) })
  .then(async r => { if (!r.ok) throw new Error(r.status + ' ' + await r.text()); return r.json() })
  .then(d => console.log(d.choices[0].message.content))
  .catch(e => { console.log('no answer from ' + url + ': ' + (e.cause?.code || e.message)); process.exit(1) })
TXT
cat > compose.yaml <<'YAML'
name: dkp-c144b

services:
  app:
    image: node:22-alpine
    labels: [dkp.lab=c144b]
    profiles: [ask]
    command: ["node", "/app.js"]
    volumes: ["./app.js:/app.js:ro"]

  mini:
    image: node:22-alpine
    labels: [dkp.lab=c144b]
    init: true
    environment: {MODEL: mini-1b}
    command: ["node", "/model.js"]
    volumes: ["./model.js:/model.js:ro"]

  large:
    image: node:22-alpine
    labels: [dkp.lab=c144b]
    init: true
    environment: {MODEL: large-8b}
    command: ["node", "/model.js"]
    volumes: ["./model.js:/model.js:ro"]

networks:
  default:
    labels: [dkp.lab=c144b]
YAML
docker compose up -d
sleep 4
docker compose run --rm -T app || true
