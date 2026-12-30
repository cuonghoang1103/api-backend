#!/usr/bin/env bash
set -eu
cat > app.js <<'TXT'
const net = require('net'), http = require('http')
const cacheUp = () => new Promise(ok => {
  const s = net.connect(6379, 'cache', () => { s.end(); ok(true) }).on('error', () => ok(false))
  s.setTimeout(500, () => { s.destroy(); ok(false) })
})

http.createServer(async (req, res) => {
  if (req.url === '/livez') return res.end('alive\n')
  if (req.url === '/readyz') {
    const up = await cacheUp()
    return res.writeHead(up ? 200 : 503).end(up ? 'ok\n' : 'cache is down\n')
  }
  res.writeHead(req.url === '/' ? 200 : 404).end(req.url === '/' ? 'book a table\n' : 'not found\n')
}).listen(8000)
TXT
awk '{ sub("LIVENESS: /healthz", "LIVENESS: /livez"); sub("READINESS: /healthz", "READINESS: /readyz"); print }' compose.yaml > moi.yaml && cat moi.yaml > compose.yaml && rm moi.yaml
docker compose up -d --force-recreate
