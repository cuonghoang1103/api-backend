#!/usr/bin/env bash
set -eu
cat > server.js <<'TXT'
const server = require('http').createServer((req, res) => {
  console.log('start ' + req.url)
  setTimeout(() => res.end('invoice 17\n'), 2000)   // hoá đơn mất 2 giây / an invoice takes 2 seconds
})
server.listen(3000)
process.on('SIGTERM', () => server.close())
TXT
cat > compose.yaml <<'YAML'
name: dkp-c114b

services:
  api:
    image: node:22-alpine
    labels: [dkp.lab=c114b]
    command: node /server.js
    stop_grace_period: 5s
    ports: ["127.0.0.1:28116:3000"]
    volumes: ["./server.js:/server.js:ro"]

networks:
  default:
    labels: [dkp.lab=c114b]
YAML
bash probe.sh
