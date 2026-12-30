#!/usr/bin/env bash
set -eu
for anh in node:22-alpine postgres:17-alpine redis:8-alpine nginx:1.27-alpine; do
  docker image inspect "$anh" >/dev/null 2>&1 || {
    echo "Thiếu ảnh hoặc Docker chưa bật / Missing image or Docker is down"
    echo "docker pull $anh"
    exit 1
  }
done
for type in network volume; do
  [ -z "$(docker "$type" ls -q --filter name=dkp-c105a)" ] || { echo "Tên đã dùng / Name in use"; exit 1; }
done
[ -z "$(docker ps -aq --filter name=dkp-c105a)" ] || { echo "Tên đã dùng / Name in use"; exit 1; }
[ -z "$(docker images -q --filter 'reference=dkp-c105a:*')" ] || { echo "Ảnh đã có / Image exists"; exit 1; }
cat > Dockerfile <<'END_FILE'
FROM node:22-alpine AS src
FROM postgres:17-alpine
COPY --from=src /usr/local/bin/node /usr/local/bin/node
COPY --from=src /usr/lib/libstdc++.so.6* /usr/lib/
COPY --from=src /usr/lib/libgcc_s.so.1 /usr/lib/
WORKDIR /app
COPY app.js ./
ARG RELEASE
ENV RELEASE=$RELEASE
USER postgres
ENTRYPOINT ["node","app.js"]
END_FILE
cat > app.js <<'END_FILE'
const http = require('http')
const net = require('net')
const {execFileSync} = require('child_process')
const role = process.argv[2] || 'api'
const version = process.env.RELEASE
function sql(query) {
  return execFileSync('psql',['-XAt','-v','ON_ERROR_STOP=1','-c',query],{encoding:'utf8',timeout:3000}).trim()
}
function redis(command) {
  return new Promise((resolve,reject)=>{
    const socket = net.connect(6379,'cache',()=>socket.write(command+'\r\n'))
    let data = ''
    socket.setTimeout(2000,()=>socket.destroy(new Error('timeout')))
    socket.on('error',reject)
    socket.on('close',()=>reject(new Error('closed')))
    socket.on('data',part=>{
      data += part
      if (!data.endsWith('\r\n') || data.startsWith('$1') && !data.includes('\r\n1\r\n')) return
      if (data.startsWith('-')) reject(new Error(data))
      else resolve(data.trim())
      socket.end()
    })
  })
}
if (role === 'migrate') {
  sql('CREATE TABLE IF NOT EXISTS tickets(id bigint GENERATED ALWAYS AS IDENTITY)')
  if (version === 'v2') sql('ALTER TABLE tickets ADD COLUMN IF NOT EXISTS note text')
  console.log('schema '+version)
} else if (role === 'worker') {
  async function poll(){
    try {
      if (await redis('RPOP jobs') === '$1\r\n1') sql('INSERT INTO tickets DEFAULT VALUES')
    } catch (error) { console.error(error.message) }
    setTimeout(poll,300)
  }
  poll()
} else {
  http.createServer(async (q,r)=>{
    try {
      if(q.url === '/api/health') {
        sql('SELECT count(*) FROM tickets')
        if(await redis('PING') !== '+PONG') throw Error('cache')
        return r.end(version)
      }
      if(q.url === '/api/count') return r.end(sql('SELECT count(*) FROM tickets'))
      if(q.url === '/api/add') {
        await redis('LPUSH jobs 1')
        return r.end('queued')
      }
      if(q.url === '/api/report' && version === 'v2') r.statusCode=401
      else r.statusCode=404
      r.end()
    } catch(error) { r.statusCode=503; r.end('unavailable') }
  }).listen(3000,'0.0.0.0')
}
END_FILE
mkdir -p conf
cat > conf/site.conf <<'END_FILE'
server {
  listen 80;
  location /api/ { proxy_pass http://api:3000/; }
}
END_FILE
docker build --network=none --pull=false --label dkp.lab=c105a -t dkp-c105a:v1 --build-arg RELEASE=v1 .
cat > compose.yaml <<'END_FILE'
name: dkp-c105a
services:
  db:
    image: postgres:17-alpine
    labels: {dkp.lab: c105a}
    pull_policy: never
    cpus: 0.5
    mem_limit: 128m
    environment:
      POSTGRES_PASSWORD: demo
      POSTGRES_DB: stock
      PGDATA: /var/lib/postgresql/data/main
    volumes: ["data:/var/lib/postgresql/data"]
    healthcheck:
      test: ["CMD", "pg_isready", "-h", "127.0.0.1", "-d", "stock", "-U", "postgres"]
      interval: 1s
      timeout: 2s
      retries: 15
    networks: [back]
  cache:
    image: redis:8-alpine
    labels: {dkp.lab: c105a}
    pull_policy: never
    cpus: 0.5
    mem_limit: 128m
    command: [redis-server, --maxmemory, 32mb, --appendonly, yes, --maxmemory-policy, noeviction]
    volumes: ["queue:/data"]
    networks: [back]
    healthcheck:
      test: ["CMD-SHELL", "redis-cli ping | grep -qx PONG"]
      interval: 1s
      timeout: 2s
      retries: 15
  migrate:
    image: dkp-c105a:v1
    labels: {dkp.lab: c105a}
    pull_policy: never
    cpus: 0.5
    mem_limit: 128m
    init: true
    tmpfs: ["/var/lib/postgresql/data:size=1m"]
    environment: {PGHOST: db, PGUSER: postgres, PGDATABASE: stock, PGPASSWORD: demo, PGCONNECT_TIMEOUT: "2"}
    networks: [back]
    command: [migrate]
    depends_on:
      db: {condition: service_started}
  worker:
    image: dkp-c105a:v1
    labels: {dkp.lab: c105a}
    pull_policy: never
    cpus: 0.5
    mem_limit: 128m
    init: true
    tmpfs: ["/var/lib/postgresql/data:size=1m"]
    environment: {PGHOST: db, PGUSER: postgres, PGDATABASE: stock, PGPASSWORD: demo, PGCONNECT_TIMEOUT: "2"}
    networks: [back]
    command: [worker]
    depends_on:
      migrate: {condition: service_started}
      cache: {condition: service_started}
  api:
    image: dkp-c105a:v1
    labels: {dkp.lab: c105a}
    pull_policy: never
    cpus: 0.5
    mem_limit: 128m
    init: true
    tmpfs: ["/var/lib/postgresql/data:size=1m"]
    environment: {PGHOST: db, PGUSER: postgres, PGDATABASE: stock, PGPASSWORD: demo, PGCONNECT_TIMEOUT: "2"}
    networks: [front]
    depends_on:
      migrate: {condition: service_started}
      cache: {condition: service_started}
    healthcheck:
      test: ["CMD", "node", "-e", "fetch('http://127.0.0.1:3000/api/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"]
      interval: 1s
      timeout: 4s
      retries: 15
  nginx:
    image: nginx:1.27-alpine
    labels: {dkp.lab: c105a}
    pull_policy: never
    cpus: 0.5
    mem_limit: 128m
    ports: ["127.0.0.1:28105:80"]
    volumes: ["./conf:/etc/nginx/conf.d:ro"]
    networks: [front]
    depends_on:
      api: {condition: service_started}
networks:
  front:
    name: dkp-c105a-front
    labels: {dkp.lab: c105a}
  back:
    name: dkp-c105a-back
    labels: {dkp.lab: c105a}
    internal: true
volumes:
  data:
    name: dkp-c105a-data
    labels: {dkp.lab: c105a}
  queue:
    name: dkp-c105a-queue
    labels: {dkp.lab: c105a}
END_FILE
