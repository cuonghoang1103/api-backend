#!/usr/bin/env bash
set -eu
# 1. Ảnh bài này cần, và tên chưa ai dùng / The images this lab needs, and free names
anh=node:22-alpine
docker image inspect "$anh" >/dev/null 2>&1 || {
  echo "Chưa dựng được: máy bạn thiếu ảnh $anh, hoặc Docker chưa bật. Hãy chạy: docker pull $anh"
  echo "Cannot start: the image $anh is missing, or Docker is not running. Run: docker pull $anh"
  exit 1
}
if [ -n "$(docker ps -aq --filter name=dkp-c124a)$(docker images -q --filter 'reference=dkp-c124a:*')" ]; then
  echo "Đã có thứ mang tên dkp-c124a từ lần trước. Hãy chạy: bash cleanup.sh --yes"
  echo "Something named dkp-c124a is left from an earlier try. Run: bash cleanup.sh --yes"
  exit 1
fi
# 2. Bản dựng báo cáo chạy được trên máy bạn, hỏng trong ảnh Linux / The report builds on your laptop, not in the Linux image
mkdir -p report
cat > report/build.js <<'TXT'
const sum = require('./Totals.js')
require('fs').writeFileSync('report.txt', 'sum ' + sum([20, 22]) + '\n')
TXT
cat > report/totals.js <<'TXT'
module.exports = (list) => list.reduce((a, b) => a + b, 0)
TXT
cat > report/Dockerfile <<'DOCKER'
FROM node:22-alpine AS src
WORKDIR /app
COPY build.js totals.js ./

FROM src AS build
RUN node build.js

FROM node:22-alpine
COPY --from=build /app/report.txt /report.txt
USER node
CMD ["cat", "/report.txt"]
DOCKER
docker build --label dkp.lab=c124a --progress=plain -t dkp-c124a:final report > failed.txt 2>&1 || echo "The build failed, its log is in failed.txt"
