#!/usr/bin/env bash
set -eu
cat > app.js <<'TXT'
const net = require('net'), http = require('http')
const host = process.env.CACHE_HOST || 'cache'

const ask = line => new Promise((ok, no) => {
  const s = net.connect(6379, host, () => s.write(line + '\r\n'))
  s.once('data', d => { s.end(); ok(String(d).trim()) }).once('error', no)
})

async function main() {
  for (let n = 1; ; n++) {
    try { await ask('PING'); break } catch (e) {
      console.log('try ' + n + ': ' + e.code)
      if (n === 10) throw e
      await new Promise(r => setTimeout(r, 1000))
    }
  }
  console.log('cache answered')
  http.createServer(async (req, res) => res.end('visit ' + (await ask('INCR visits')).slice(1) + '\n')).listen(8000)
}
main().catch(e => { console.log('no cache: ' + e.code); process.exit(1) })
TXT
docker compose down
docker compose up -d
sleep 7
docker compose logs --no-log-prefix app
