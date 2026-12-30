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
if [ -n "$(docker ps -aq --filter name=dkp-c161b)$(docker network ls -q --filter name=dkp-c161b)$(docker volume ls -q --filter name=dkp-c161b)$(docker images -q --filter 'reference=dkp-c161b:*')" ]; then
  echo "Đã có thứ mang tên dkp-c161b từ lần trước. Hãy chạy: bash cleanup.sh --yes"
  echo "Something named dkp-c161b is left from an earlier try. Run: bash cleanup.sh --yes"
  exit 1
fi
# 2. API nhận ảnh chụp xe, chạy được nhưng chưa sẵn sàng cho máy chủ / An API that takes pictures of bicycles, it runs but is not ready for a server
mkdir -p api
cat > api/index.js <<'TXT'
const http = require('http'), fs = require('fs')
const server = http.createServer((req, res) => {
  if (req.url === '/health') return res.end('ok\n')
  if (req.method === 'POST') {
    return fs.writeFile('/app/uploads/' + Date.now() + '.jpg', 'picture', e => res.writeHead(e ? 500 : 201).end((e ? e.code : 'saved') + '\n'))
  }
  res.end('bike pictures\n')
}).listen(3000, () => console.log('listening on 3000'))
process.on('SIGTERM', () => { console.log('closing'); server.close(() => process.exit(0)); server.closeAllConnections() })
TXT
echo '{ "name": "bikes", "version": "1.0.0", "scripts": { "start": "node index.js" } }' > api/package.json
cat > api/Dockerfile <<'DOCKER'
FROM node:22-alpine
WORKDIR /app
COPY . .
RUN mkdir uploads
EXPOSE 3000
CMD ["npm", "start"]
DOCKER
cat > run.sh <<'TXT'
docker rm -f dkp-c161b-api >/dev/null 2>&1
docker build -q --label dkp.lab=c161b -t dkp-c161b:api api && docker run -d --name dkp-c161b-api --label dkp.lab=c161b dkp-c161b:api
TXT
bash run.sh
sleep 2
