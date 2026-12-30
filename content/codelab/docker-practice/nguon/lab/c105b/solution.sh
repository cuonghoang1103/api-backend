#!/usr/bin/env bash
set -eu
cat > web.js <<'TXT'
// Cùng một tệp cho hai dịch vụ web và api / The same file for the services web and api
require('http').createServer(async (req, res) => {
  if (req.url === '/api/info') return res.end([req.headers.host, req.headers['x-forwarded-proto'], req.headers['x-forwarded-for']].join(' | ') + '\n')
  if (req.url === '/_next/static/teas.4f1c.js') return res.end('teas\n')
  if (req.url !== '/') { res.statusCode = 404; return res.end('no path ' + req.url + '\n') }
  const info = await fetch('http://api:3000/api/info')           // máy chủ gọi / called by the server
  res.end('<a href="/api/info">api answered ' + info.status + '</a>\n')   // trình duyệt gọi / called by the browser
}).listen(3000)
TXT
cat > conf/site.conf <<'TXT'
server {
  listen 80;
  location /api/ {
    proxy_pass http://api:3000;
    proxy_set_header Host $host;
    proxy_set_header X-Forwarded-Proto $scheme;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
  }
  location /_next/static/ {
    proxy_pass http://web:3000;
    add_header Cache-Control "public, max-age=31536000, immutable";
  }
  location / { proxy_pass http://web:3000; }
}
TXT
docker compose up -d --force-recreate web api
docker compose exec -T nginx nginx -t
docker compose exec -T nginx nginx -s reload
sleep 2
curl -s http://127.0.0.1:28106/
curl -sI http://127.0.0.1:28106/_next/static/teas.4f1c.js | grep -i cache-control
